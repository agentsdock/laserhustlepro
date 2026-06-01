import fs from "node:fs/promises";
import path from "node:path";

const args = new Set(process.argv.slice(2));
const mockMode = args.has("--mock");
const forceMode = args.has("--force");
const configPath = "config/content-pipeline.json";
const today = new Date().toISOString().slice(0, 10);

const env = await loadEnv();
const config = JSON.parse(await fs.readFile(configPath, "utf8"));

await ensureSiteAsset();

const run = {
  mode: mockMode ? "mock" : "live",
  startedAt: new Date().toISOString(),
  sources: [],
  features: [],
  keywords: [],
  analyses: [],
  articles: [],
};

console.log(`[pipeline] mode=${run.mode}`);

run.sources = mockMode ? mockSources() : await collectSources(config);
run.features = mockMode ? mockFeatures(config) : await extractFeatures(run.sources, config);
run.keywords = mockMode ? mockKeywords(run.features) : await expandKeywords(run.features, config);
run.keywords = run.keywords.slice(0, config.automation.maxKeywordsPerRun);

for (const keyword of run.keywords) {
  const allintitle = mockMode ? mockAllintitle(keyword.keyword) : await checkAllintitle(keyword.keyword);
  const serpResults = mockMode ? mockSerp(keyword.keyword) : await fetchSerp(keyword.keyword);
  const analysis = mockMode
    ? mockAnalysis(keyword, allintitle, serpResults)
    : await analyzeOpportunity(keyword, allintitle, serpResults, config);
  run.analyses.push({ keyword, allintitle, serpResults, analysis });
}

const candidates = run.analyses
  .filter((item) => item.analysis.opportunityScore >= config.automation.minOpportunityScore)
  .sort((a, b) => b.analysis.opportunityScore - a.analysis.opportunityScore)
  .slice(0, config.automation.maxArticlesPerRun);

if (candidates.length === 0) {
  console.log("[pipeline] no article candidates passed the threshold");
}

const registry = await loadRegistry(config.automation.registryPath);
const existingSlugs = new Set(registry.articles.map((article) => article.slug));

for (const candidate of candidates) {
  const article = mockMode
    ? mockArticle(candidate)
    : await generateArticle(candidate, config, run.sources);
  const normalized = normalizeArticle(article, candidate);
  if (existingSlugs.has(normalized.slug) && !forceMode) {
    console.log(`[pipeline] skip existing article: ${normalized.slug}`);
    continue;
  }
  await writeArticle(normalized, config);
  await writeArticleJson(normalized);
  upsertRegistry(registry, normalized);
  run.articles.push(normalized);
  console.log(`[pipeline] wrote article: articles/${normalized.slug}/index.html`);
}

await saveJson("data/latest-run.json", run);
await saveRegistry(config.automation.registryPath, registry);
await renderArticleIndex(registry, config);
await renderSitemap(registry, config);
await renderLlms(registry, config);

console.log(`[pipeline] done; generated ${run.articles.length} article(s)`);

async function loadEnv() {
  const values = { ...process.env };
  try {
    const text = await fs.readFile(".env", "utf8");
    for (const line of text.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (!match) continue;
      const [, key, rawValue] = match;
      values[key] = rawValue.replace(/^["']|["']$/g, "");
    }
  } catch {
    // .env is optional.
  }
  return values;
}

async function ensureSiteAsset() {
  try {
    await fs.access("assets/laser-workshop-hero.png");
  } catch {
    console.log("[pipeline] hero asset missing; run npm run make:hero first");
  }
}

async function collectSources(cfg) {
  requireEnv("SERPAPI_KEY");
  const seen = new Set();
  const sources = [];
  for (const query of cfg.discoveryQueries) {
    const response = await serpApi(query, cfg.automation.maxSearchResultsPerQuery);
    for (const result of response.organic_results ?? []) {
      if (!result.link || seen.has(result.link)) continue;
      seen.add(result.link);
      sources.push({
        query,
        title: result.title ?? "",
        url: result.link,
        snippet: result.snippet ?? "",
        sourceType: classifySource(result.link),
        discoveredAt: today,
      });
    }
  }
  return sources;
}

async function extractFeatures(sources, cfg) {
  const user = [
    "Extract fresh product, feature, software, machine, pricing, troubleshooting, and beginner-business opportunities for Laser Hustle Pro.",
    "Use only the source snippets below. Include seed features if they still fit.",
    "Return JSON: {\"features\":[{\"brand\":\"\",\"featureName\":\"\",\"whyItMatters\":\"\",\"sourceUrl\":\"\",\"sourceTitle\":\"\"}]}",
    "",
    "Seed features:",
    JSON.stringify(cfg.seedFeatures, null, 2),
    "",
    "Sources:",
    JSON.stringify(sources.slice(0, 40), null, 2),
  ].join("\n");
  const data = await chatJson({
    system: systemPrompt(cfg),
    user,
  });
  return Array.isArray(data.features) && data.features.length > 0 ? data.features : cfg.seedFeatures;
}

async function expandKeywords(features, cfg) {
  const user = [
    "Generate long-tail SEO keywords for the features below.",
    "Target beginner laser engraving business readers.",
    "Return JSON: {\"keywords\":[{\"rootKeyword\":\"\",\"brand\":\"\",\"featureName\":\"\",\"keyword\":\"\",\"searchIntent\":\"\",\"pageType\":\"\",\"whyPossibleOpportunity\":\"\"}]}",
    "Page types allowed: new_feature_explainer, tutorial, comparison, troubleshooting, pricing, business_guide, template_tool.",
    "",
    JSON.stringify(features, null, 2),
  ].join("\n");
  const data = await chatJson({
    system: systemPrompt(cfg),
    user,
  });
  if (!Array.isArray(data.keywords) || data.keywords.length === 0) {
    return mockKeywords(features);
  }
  return data.keywords.map((item) => ({
    rootKeyword: item.rootKeyword ?? item.featureName ?? item.keyword,
    brand: item.brand ?? "",
    featureName: item.featureName ?? "",
    keyword: item.keyword ?? "",
    searchIntent: item.searchIntent ?? "informational",
    pageType: item.pageType ?? "new_feature_explainer",
    whyPossibleOpportunity: item.whyPossibleOpportunity ?? "",
  })).filter((item) => item.keyword);
}

async function checkAllintitle(keyword) {
  requireEnv("SERPAPI_KEY");
  const query = `allintitle:"${keyword}"`;
  const data = await serpApi(query, 10);
  const total = Number(data.search_information?.total_results ?? data.search_information?.total_results_state ?? 0);
  return {
    query,
    count: Number.isFinite(total) ? total : 0,
    competition: classifyCompetition(Number.isFinite(total) ? total : 0),
  };
}

async function fetchSerp(keyword) {
  requireEnv("SERPAPI_KEY");
  const data = await serpApi(keyword, 10);
  return (data.organic_results ?? []).slice(0, 10).map((result, index) => ({
    position: result.position ?? index + 1,
    title: result.title ?? "",
    url: result.link ?? "",
    domain: domainFromUrl(result.link ?? ""),
    snippet: result.snippet ?? "",
    resultType: classifySource(result.link ?? ""),
  }));
}

async function analyzeOpportunity(keyword, allintitle, serpResults, cfg) {
  const user = [
    "Analyze this SEO opportunity for a new static site named Laser Hustle Pro.",
    "Return JSON only:",
    "{\"serpWeaknessScore\":0,\"opportunityScore\":0,\"priority\":\"P0|P1|P2|P3\",\"contentGap\":\"\",\"recommendedAction\":\"\",\"shouldCreate\":true}",
    "",
    "Keyword object:",
    JSON.stringify(keyword, null, 2),
    "Allintitle:",
    JSON.stringify(allintitle, null, 2),
    "SERP top results:",
    JSON.stringify(serpResults, null, 2),
    "Scoring reminder: freshness 20, allintitle scarcity 15, SERP weakness 25, intent clarity 15, volume exists 10, differentiation 10, commercial value 5.",
  ].join("\n");
  const data = await chatJson({
    system: systemPrompt(cfg),
    user,
  });
  return {
    serpWeaknessScore: clampNumber(data.serpWeaknessScore, 1, 10, 6),
    opportunityScore: clampNumber(data.opportunityScore, 0, 100, 65),
    priority: String(data.priority ?? priorityFromScore(data.opportunityScore ?? 65)),
    contentGap: String(data.contentGap ?? ""),
    recommendedAction: String(data.recommendedAction ?? ""),
    shouldCreate: Boolean(data.shouldCreate ?? true),
  };
}

async function generateArticle(candidate, cfg, sources) {
  const relevantSources = dedupeSources([
    ...sources.filter((source) => source.url && JSON.stringify(candidate).toLowerCase().includes(source.title.toLowerCase().split(" ")[0] ?? "")),
    ...candidate.serpResults.map((result) => ({
      title: result.title,
      url: result.url,
      snippet: result.snippet,
      sourceType: result.resultType,
    })),
  ]).slice(0, 12);

  const user = [
    "Generate a complete article as strict JSON. Do not return Markdown and do not return raw full-page HTML.",
    "The local renderer will turn this JSON into static HTML.",
    "",
    "Return this shape:",
    JSON.stringify(articleSchema(), null, 2),
    "",
    "Editorial rules:",
    cfg.editorialRules.map((rule) => `- ${rule}`).join("\n"),
    "",
    "Keyword candidate:",
    JSON.stringify(candidate.keyword, null, 2),
    "Opportunity analysis:",
    JSON.stringify(candidate.analysis, null, 2),
    "Allintitle:",
    JSON.stringify(candidate.allintitle, null, 2),
    "SERP results:",
    JSON.stringify(candidate.serpResults, null, 2),
    "Allowed sources:",
    JSON.stringify(relevantSources, null, 2),
  ].join("\n");
  return chatJson({
    system: systemPrompt(cfg),
    user,
  });
}

async function serpApi(query, num) {
  const url = new URL("https://serpapi.com/search.json");
  url.searchParams.set("engine", "google");
  url.searchParams.set("q", query);
  url.searchParams.set("api_key", env.SERPAPI_KEY);
  url.searchParams.set("hl", "en");
  url.searchParams.set("gl", "us");
  url.searchParams.set("num", String(num));
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`SerpAPI failed ${response.status}: ${await response.text()}`);
  }
  return response.json();
}

async function chatJson({ system, user }) {
  requireEnv("OPENAI_API_KEY");
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (!response.ok) {
    throw new Error(`OpenAI API failed ${response.status}: ${await response.text()}`);
  }
  const data = await response.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("OpenAI response did not include JSON content");
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`Could not parse model JSON: ${error.message}\n${text}`);
  }
}

function systemPrompt(cfg) {
  return [
    "You are an SEO research and content operations assistant for Laser Hustle Pro.",
    "The site owner is a beginner and does not personally test laser machines yet.",
    "Be source-curated, cautious, and useful. Never invent sources, prices, safety details, version numbers, or hands-on test claims.",
    `Site domain: ${cfg.site.domain}`,
  ].join(" ");
}

function articleSchema() {
  return {
    title: "Exact article title",
    metaDescription: "155 character search description",
    slug: "url-slug",
    category: "Software | Machines | Business | AI Workflow | Templates",
    heroKicker: "Short eyebrow",
    summary: "One paragraph summary",
    updatedAt: today,
    sections: [
      {
        id: "section-id",
        heading: "Section heading",
        blocks: [
          { type: "paragraph", text: "Paragraph text" },
          { type: "list", items: ["Item 1", "Item 2"] },
          { type: "callout", title: "Note", text: "Cautious note" },
          { type: "table", headers: ["Column A", "Column B"], rows: [["A", "B"]] },
        ],
      },
    ],
    faq: [{ question: "Question?", answer: "Answer." }],
    sources: [{ title: "Source title", url: "https://example.com" }],
  };
}

function mockSources() {
  return [
    {
      query: "LightBurn release notes new feature laser",
      title: "LightBurn release notes",
      url: "https://lightburnsoftware.com/",
      snippet: "Official LightBurn pages and release notes are used to confirm software versions and feature names.",
      sourceType: "official",
      discoveredAt: today,
    },
    {
      query: "laser engraving pricing calculator",
      title: "Laser engraving pricing discussions",
      url: "https://laserhustlepro.com/",
      snippet: "Pricing pages should explain labor, machine time, material cost, design fees, and margin without pretending there is one universal price.",
      sourceType: "internal_seed",
      discoveredAt: today,
    },
  ];
}

function mockFeatures(cfg) {
  return cfg.seedFeatures;
}

function mockKeywords(features) {
  const templates = [
    ["explained", "feature explainer", "new_feature_explainer"],
    ["tutorial", "tutorial", "tutorial"],
    ["for beginners", "beginner guide", "business_guide"],
    ["not working", "troubleshooting", "troubleshooting"],
    ["pricing", "pricing", "pricing"],
    ["vs alternatives", "comparison", "comparison"],
  ];
  const keywords = [];
  for (const feature of features) {
    for (const [suffix, intent, pageType] of templates) {
      keywords.push({
        rootKeyword: feature.featureName,
        brand: feature.brand,
        featureName: feature.featureName,
        keyword: `${feature.featureName} ${suffix}`.replace(/\s+/g, " ").trim(),
        searchIntent: intent,
        pageType,
        whyPossibleOpportunity: feature.whyItMatters,
      });
    }
  }
  return keywords;
}

function mockAllintitle(keyword) {
  const count = keyword.length % 3 === 0 ? 84 : keyword.length % 5 === 0 ? 420 : 1280;
  return {
    query: `allintitle:"${keyword}"`,
    count,
    competition: classifyCompetition(count),
  };
}

function mockSerp(keyword) {
  return [
    {
      position: 1,
      title: `${keyword} - forum discussion`,
      url: "https://forum.example.com/thread",
      domain: "forum.example.com",
      snippet: "A discussion thread with partial answers and beginner questions.",
      resultType: "forum",
    },
    {
      position: 2,
      title: `${keyword} overview`,
      url: "https://example.com/overview",
      domain: "example.com",
      snippet: "A general overview that does not include a step-by-step beginner workflow.",
      resultType: "organic",
    },
    {
      position: 3,
      title: "Official product support",
      url: "https://lightburnsoftware.com/",
      domain: "lightburnsoftware.com",
      snippet: "Official information that should be cited for version and feature details.",
      resultType: "official",
    },
  ];
}

function mockAnalysis(keyword, allintitle, serpResults) {
  const forumCount = serpResults.filter((result) => ["forum", "reddit", "quora"].includes(result.resultType)).length;
  const serpWeaknessScore = Math.min(10, 6 + forumCount + (allintitle.count < 500 ? 1 : 0));
  const opportunityScore = Math.min(92, 58 + serpWeaknessScore * 3 + (allintitle.count < 500 ? 8 : 0));
  return {
    serpWeaknessScore,
    opportunityScore,
    priority: priorityFromScore(opportunityScore),
    contentGap: "Top results do not combine a beginner explanation, source notes, cautions, and next-step checklist.",
    recommendedAction: "Create a source-curated beginner guide as static HTML.",
    shouldCreate: true,
  };
}

function mockArticle(candidate) {
  const keyword = candidate.keyword.keyword;
  const slug = slugify(keyword);
  const source = /xtool/i.test(keyword)
    ? { title: "xTool official website", url: "https://www.xtool.com/" }
    : /lightburn/i.test(keyword)
      ? { title: "LightBurn official website", url: "https://lightburnsoftware.com/" }
      : { title: "Laser Hustle Pro editorial methodology", url: "https://laserhustlepro.com/methodology/" };
  return {
    title: titleCase(keyword),
    metaDescription: `A beginner-friendly, source-curated guide to ${keyword}, including what to verify, what it means, and what to do next.`,
    slug,
    category: candidate.keyword.pageType === "tutorial" ? "Software" : "Business",
    heroKicker: "Generated research guide",
    summary: `This guide explains ${keyword} for beginners. It is a source-curated draft and does not claim hands-on testing.`,
    updatedAt: today,
    sections: [
      {
        id: "quick-answer",
        heading: "Quick answer",
        blocks: [
          {
            type: "paragraph",
            text: `${titleCase(keyword)} is a topic worth covering because the search intent is specific and the current SERP appears to leave room for a clearer beginner explanation.`,
          },
          {
            type: "callout",
            title: "Editorial note",
            text: "This page is generated from public-source research. It should not be read as hands-on testing or official brand documentation.",
          },
        ],
      },
      {
        id: "what-to-check",
        heading: "What beginners should check first",
        blocks: [
          {
            type: "list",
            items: [
              "Confirm feature names, model names, and version numbers on official sources.",
              "Check whether the advice depends on machine type, material, software version, or region.",
              "Avoid buying decisions based on one article; compare official specs and support pages.",
            ],
          },
        ],
      },
      {
        id: "opportunity",
        heading: "Why this page may have a search opportunity",
        blocks: [
          {
            type: "table",
            headers: ["Signal", "Current note"],
            rows: [
              ["Allintitle", `${candidate.allintitle.count} results (${candidate.allintitle.competition})`],
              ["SERP weakness", `${candidate.analysis.serpWeaknessScore}/10`],
              ["Content gap", candidate.analysis.contentGap],
            ],
          },
        ],
      },
      {
        id: "next-steps",
        heading: "Next steps",
        blocks: [
          {
            type: "paragraph",
            text: "Before publishing this page at scale, replace mock sources with real official pages, release notes, support docs, or dated marketplace evidence.",
          },
        ],
      },
    ],
    faq: [
      {
        question: `Is this ${keyword} article based on hands-on testing?`,
        answer: "No. Unless a page clearly includes a test log, Laser Hustle Pro treats generated pages as research summaries based on public sources.",
      },
      {
        question: "Should beginners verify details elsewhere?",
        answer: "Yes. Machine settings, material compatibility, safety advice, software versions, and prices should be checked with official sources before acting.",
      },
    ],
    sources: [
      source,
      { title: "Laser Hustle Pro editorial methodology", url: "https://laserhustlepro.com/methodology/" },
    ],
  };
}

function normalizeArticle(article, candidate) {
  const title = stringOr(article.title, titleCase(candidate.keyword.keyword));
  const slug = slugify(article.slug || title);
  return {
    title,
    metaDescription: stringOr(article.metaDescription, `Beginner guide to ${title}.`),
    slug,
    category: stringOr(article.category, "Business"),
    heroKicker: stringOr(article.heroKicker, "Generated guide"),
    summary: stringOr(article.summary, ""),
    updatedAt: stringOr(article.updatedAt, today),
    keyword: candidate.keyword.keyword,
    opportunityScore: candidate.analysis.opportunityScore,
    priority: candidate.analysis.priority,
    sections: Array.isArray(article.sections) ? article.sections.map(normalizeSection).filter(Boolean) : [],
    faq: Array.isArray(article.faq) ? article.faq.map(normalizeFaq).filter(Boolean) : [],
    sources: Array.isArray(article.sources) ? article.sources.map(normalizeSource).filter(Boolean) : [],
  };
}

function normalizeSection(section, index) {
  const heading = stringOr(section.heading, "");
  if (!heading) return null;
  return {
    id: slugify(section.id || heading || `section-${index + 1}`),
    heading,
    blocks: Array.isArray(section.blocks) ? section.blocks.map(normalizeBlock).filter(Boolean) : [],
  };
}

function normalizeBlock(block) {
  const type = stringOr(block.type, "paragraph");
  if (type === "list") {
    const items = Array.isArray(block.items) ? block.items.map((item) => stringOr(item, "")).filter(Boolean) : [];
    return items.length ? { type, items } : null;
  }
  if (type === "callout") {
    return { type, title: stringOr(block.title, "Note"), text: stringOr(block.text, "") };
  }
  if (type === "table") {
    const headers = Array.isArray(block.headers) ? block.headers.map((item) => stringOr(item, "")) : [];
    const rows = Array.isArray(block.rows) ? block.rows.map((row) => Array.isArray(row) ? row.map((item) => stringOr(item, "")) : []) : [];
    return headers.length && rows.length ? { type, headers, rows } : null;
  }
  const text = stringOr(block.text, "");
  return text ? { type: "paragraph", text } : null;
}

function normalizeFaq(item) {
  const question = stringOr(item.question, "");
  const answer = stringOr(item.answer, "");
  return question && answer ? { question, answer } : null;
}

function normalizeSource(item) {
  const title = stringOr(item.title, "");
  const url = stringOr(item.url, "");
  return title && url ? { title, url } : null;
}

async function writeArticle(article, cfg) {
  const dir = path.join(cfg.automation.articleOutputDir, article.slug);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, "index.html"), renderArticle(article, cfg), "utf8");
}

async function writeArticleJson(article) {
  await fs.mkdir("data/articles", { recursive: true });
  await saveJson(`data/articles/${article.slug}.json`, article);
}

async function loadRegistry(registryPath) {
  try {
    const data = JSON.parse(await fs.readFile(registryPath, "utf8"));
    return { articles: Array.isArray(data.articles) ? data.articles : [] };
  } catch {
    return { articles: [] };
  }
}

async function saveRegistry(registryPath, registry) {
  registry.articles.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  await saveJson(registryPath, registry);
}

function upsertRegistry(registry, article) {
  const summary = {
    title: article.title,
    slug: article.slug,
    metaDescription: article.metaDescription,
    category: article.category,
    keyword: article.keyword,
    updatedAt: article.updatedAt,
    opportunityScore: article.opportunityScore,
    priority: article.priority,
  };
  const index = registry.articles.findIndex((item) => item.slug === article.slug);
  if (index >= 0) {
    registry.articles[index] = summary;
  } else {
    registry.articles.push(summary);
  }
}

async function renderArticleIndex(registry, cfg) {
  const cards = registry.articles.length
    ? registry.articles.map((article) => `
            <a class="article-card" href="${escapeAttr(article.slug)}/">
              <span class="pill">${escapeHtml(article.category)} | ${escapeHtml(article.priority)} | ${escapeHtml(String(article.opportunityScore))}</span>
              <h2>${escapeHtml(article.title)}</h2>
              <p>${escapeHtml(article.metaDescription)}</p>
              <small>Updated ${escapeHtml(article.updatedAt)} | Target keyword: ${escapeHtml(article.keyword)}</small>
            </a>`).join("\n")
    : `
            <article class="article-card">
              <span class="pill">No generated articles yet</span>
              <h2>Run the pipeline to create the first article.</h2>
              <p>Use <code>npm run generate:mock</code> for a local dry run, or configure API keys and run <code>npm run generate</code>.</p>
            </article>`;

  const html = `${doctype("Articles | Laser Hustle Pro", "Generated and reviewed laser engraving business guides, software explainers, machine updates, pricing ideas, and AI workflow articles.", `${cfg.site.baseUrl}/articles/`, "../")}
  <body>
    ${header("../")}
    <main id="main">
      <section class="article-hero">
        <div class="container">
          <p class="section-kicker">Generated guide library</p>
          <h1>Articles</h1>
          <p>Static HTML articles generated by the local content pipeline. Review generated pages in Git before pushing to Cloudflare Pages.</p>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="article-grid">
${cards}
          </div>
        </div>
      </section>
    </main>
    ${footer("../")}
    <script src="../scripts/site.js" defer></script>
  </body>
</html>
`;
  await fs.writeFile("articles/index.html", html, "utf8");
}

async function renderSitemap(registry, cfg) {
  const fixed = ["", "articles/", "methodology/", "about/", "contact/", "privacy-policy/", "affiliate-disclosure/"];
  const articleUrls = registry.articles.map((article) => `articles/${article.slug}/`);
  const urls = [...fixed, ...articleUrls].map((loc) => `  <url><loc>${cfg.site.baseUrl}/${loc}</loc></url>`).join("\n");
  await fs.writeFile("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, "utf8");
}

async function renderLlms(registry, cfg) {
  const articles = registry.articles.slice(0, 20).map((article) => `- ${cfg.site.baseUrl}/articles/${article.slug}/ - ${article.title}`).join("\n");
  const text = `# ${cfg.site.name}\n\n${cfg.site.tagline}\n\nGenerated pages should be treated as source-curated research summaries unless a page clearly states hands-on testing was completed.\n\nKey pages:\n- ${cfg.site.baseUrl}/\n- ${cfg.site.baseUrl}/articles/\n- ${cfg.site.baseUrl}/methodology/\n\nRecent generated articles:\n${articles || "- None yet."}\n`;
  await fs.writeFile("llms.txt", text, "utf8");
}

function renderArticle(article, cfg) {
  const prefix = "../../";
  const toc = article.sections.map((section) => `          <a href="#${escapeAttr(section.id)}">${escapeHtml(section.heading)}</a>`).join("\n");
  const sections = article.sections.map(renderSection).join("\n");
  const faq = article.faq.length ? `
          <section id="faq">
            <h2>FAQ</h2>
            ${article.faq.map((item) => `<h3>${escapeHtml(item.question)}</h3>\n            <p>${escapeHtml(item.answer)}</p>`).join("\n            ")}
          </section>` : "";
  const sources = article.sources.length ? `
          <section id="sources">
            <h2>Sources</h2>
            <ul class="source-list">
              ${article.sources.map((source) => `<li><a href="${escapeAttr(source.url)}">${escapeHtml(source.title)}</a></li>`).join("\n              ")}
            </ul>
          </section>` : "";

  return `${doctype(`${article.title} | Laser Hustle Pro`, article.metaDescription, `${cfg.site.baseUrl}/articles/${article.slug}/`, prefix)}
  <body>
    ${header(prefix)}
    <main id="main">
      <section class="article-hero">
        <div class="container">
          <p class="section-kicker">${escapeHtml(article.heroKicker)}</p>
          <h1>${escapeHtml(article.title)}</h1>
          <p>${escapeHtml(article.summary)}</p>
          <div class="article-meta">
            <span class="pill">Updated ${escapeHtml(article.updatedAt)}</span>
            <span class="pill">${escapeHtml(article.category)}</span>
            <span class="pill">${escapeHtml(article.priority)} opportunity</span>
          </div>
        </div>
      </section>
      <div class="article-layout">
        <aside class="toc" aria-label="Page contents">
          <strong>On this page</strong>
${toc}
          ${article.faq.length ? '<a href="#faq">FAQ</a>' : ""}
          ${article.sources.length ? '<a href="#sources">Sources</a>' : ""}
        </aside>
        <article class="article-content">
          <p class="lead">${escapeHtml(article.metaDescription)}</p>
          <div class="callout"><strong>Independent research note:</strong> This article is source-curated and does not claim hands-on machine testing unless explicitly stated.</div>
${sections}
${faq}
${sources}
        </article>
      </div>
    </main>
    ${footer(prefix)}
    <script src="../../scripts/site.js" defer></script>
  </body>
</html>
`;
}

function renderSection(section) {
  return `          <section id="${escapeAttr(section.id)}">
            <h2>${escapeHtml(section.heading)}</h2>
${section.blocks.map(renderBlock).join("\n")}
          </section>`;
}

function renderBlock(block) {
  if (block.type === "list") {
    return `            <ul class="content-list">\n${block.items.map((item) => `              <li>${escapeHtml(item)}</li>`).join("\n")}\n            </ul>`;
  }
  if (block.type === "callout") {
    return `            <div class="callout"><strong>${escapeHtml(block.title)}:</strong> ${escapeHtml(block.text)}</div>`;
  }
  if (block.type === "table") {
    const headers = block.headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("");
    const rows = block.rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("\n                ");
    return `            <div class="table-wrap">
              <table>
                <thead><tr>${headers}</tr></thead>
                <tbody>${rows}</tbody>
              </table>
            </div>`;
  }
  return `            <p>${escapeHtml(block.text)}</p>`;
}

function doctype(title, description, canonical, prefix) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeAttr(description)}">
    <link rel="canonical" href="${escapeAttr(canonical)}">
    <link rel="icon" href="${prefix}favicon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="${prefix}styles/site.css">
  </head>`;
}

function header(prefix) {
  return `<a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header" data-header>
      <nav class="nav" aria-label="Primary navigation">
        <a class="brand" href="${prefix}" aria-label="Laser Hustle Pro home"><span class="brand-mark" aria-hidden="true">LHP</span><span>Laser Hustle Pro</span></a>
        <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-links" data-nav-toggle><span class="sr-only">Toggle navigation</span><span></span><span></span><span></span></button>
        <div class="nav-links" id="nav-links" data-nav-links>
          <a href="${prefix}articles/">Articles</a>
          <a href="${prefix}methodology/">Methodology</a>
          <a href="${prefix}about/">About</a>
          <a href="${prefix}contact/">Contact</a>
        </div>
      </nav>
    </header>`;
}

function footer(prefix) {
  return `<footer class="site-footer">
      <div class="container footer-grid">
        <div><a class="brand footer-brand" href="${prefix}"><span class="brand-mark" aria-hidden="true">LHP</span><span>Laser Hustle Pro</span></a><p>Source-curated guides for laser engraving side hustles and beginner business workflows.</p></div>
        <div class="footer-links">
          <a href="${prefix}articles/">Articles</a>
          <a href="${prefix}methodology/">Methodology</a>
          <a href="${prefix}about/">About</a>
          <a href="${prefix}contact/">Contact</a>
          <a href="${prefix}privacy-policy/">Privacy</a>
          <a href="${prefix}affiliate-disclosure/">Affiliate Disclosure</a>
        </div>
      </div>
      <div class="container footer-bottom"><small>&copy; <span data-year></span> Laser Hustle Pro. Independent educational content; verify machine, material, and safety details with official sources.</small></div>
    </footer>`;
}

function classifyCompetition(count) {
  if (count <= 100) return "very_low";
  if (count <= 500) return "low";
  if (count <= 3000) return "medium_low";
  if (count <= 10000) return "medium";
  return "high";
}

function classifySource(url) {
  const value = url.toLowerCase();
  if (value.includes("reddit.com")) return "reddit";
  if (value.includes("quora.com")) return "quora";
  if (value.includes("forum") || value.includes("community")) return "forum";
  if (value.includes("youtube.com")) return "youtube";
  if (value.includes("xtool.com") || value.includes("lightburnsoftware.com") || value.includes("glowforge.com")) return "official";
  if (value.includes("etsy.com") || value.includes("amazon.com")) return "marketplace";
  return "organic";
}

function domainFromUrl(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function priorityFromScore(score) {
  const value = Number(score);
  if (value >= 80) return "P0";
  if (value >= 70) return "P1";
  if (value >= 60) return "P2";
  return "P3";
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 88) || "article";
}

function titleCase(value) {
  return String(value)
    .replace(/[-_]+/g, " ")
    .replace(/\w\S*/g, (word) => {
      if (/^xtool$/i.test(word)) return "xTool";
      if (/^(AI|SVG|UV|CO2|EZCad3)$/i.test(word)) return word.toUpperCase();
      return word.charAt(0).toUpperCase() + word.slice(1);
    });
}

function stringOr(value, fallback) {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.max(min, Math.min(max, number));
}

function dedupeSources(sources) {
  const seen = new Set();
  const result = [];
  for (const source of sources) {
    if (!source.url || seen.has(source.url)) continue;
    seen.add(source.url);
    result.push(source);
  }
  return result;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/`/g, "&#96;");
}

async function saveJson(filePath, value) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function requireEnv(key) {
  if (!env[key]) {
    throw new Error(`Missing ${key}. Add it to .env or run with --mock.`);
  }
}
