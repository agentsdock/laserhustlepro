import fs from "node:fs/promises";

const defaultRoots = [
  "xTool M2",
  "LightBurn 2.1 Quick Nest",
  "LightBurn EZCad3 support",
  "laser engraving pricing",
  "AI prompts for laser engraving designs",
  "laser engraving side hustle",
];

const roots = process.argv.slice(2).length > 0 ? process.argv.slice(2) : defaultRoots;

const templates = [
  {
    suffix: "",
    intent: "overview",
    pageType: "new_feature_explainer",
    reason: "Exact product or feature term can rank early when supply is thin.",
  },
  {
    suffix: "explained",
    intent: "feature explainer",
    pageType: "new_feature_explainer",
    reason: "Beginner-friendly explainers often beat thin news snippets.",
  },
  {
    suffix: "tutorial",
    intent: "tutorial",
    pageType: "tutorial",
    reason: "Tutorial intent is clear and can use official docs as sources.",
  },
  {
    suffix: "for beginners",
    intent: "beginner guide",
    pageType: "business_guide",
    reason: "Beginner modifier fits the domain and avoids expert positioning.",
  },
  {
    suffix: "not working",
    intent: "troubleshooting",
    pageType: "troubleshooting",
    reason: "Problem queries often have weak SERPs and forum-heavy results.",
  },
  {
    suffix: "settings",
    intent: "settings guide",
    pageType: "tutorial",
    reason: "Settings pages can capture practical long-tail searches.",
  },
  {
    suffix: "review",
    intent: "review research",
    pageType: "comparison",
    reason: "Use only source-curated review summaries unless personally tested.",
  },
  {
    suffix: "vs alternatives",
    intent: "comparison",
    pageType: "comparison",
    reason: "Comparison intent has affiliate potential after factual verification.",
  },
  {
    suffix: "pricing",
    intent: "pricing",
    pageType: "pricing",
    reason: "Pricing pages satisfy high-intent searches if kept current.",
  },
  {
    suffix: "release date",
    intent: "release date",
    pageType: "new_feature_explainer",
    reason: "Fresh release-date queries are time-sensitive and often under-served.",
  },
  {
    suffix: "projects to sell",
    intent: "business ideas",
    pageType: "business_guide",
    reason: "Commercial project queries fit the Laser Hustle Pro positioning.",
  },
  {
    suffix: "template",
    intent: "template",
    pageType: "template_tool",
    reason: "Templates can become lead magnets or paid digital products.",
  },
];

function inferFeature(root) {
  const cleaned = root.trim();
  if (/lightburn/i.test(cleaned)) return "LightBurn software feature";
  if (/xtool/i.test(cleaned)) return "xTool product or feature";
  if (/pricing|charge/i.test(cleaned)) return "laser business pricing";
  if (/prompt|ai|svg|midjourney/i.test(cleaned)) return "AI-to-laser workflow";
  if (/side hustle|business/i.test(cleaned)) return "laser business opportunity";
  return cleaned;
}

function keywordFor(root, suffix) {
  const value = suffix ? `${root} ${suffix}` : root;
  return value.replace(/\s+/g, " ").trim();
}

function csvEscape(value) {
  const text = value == null ? "" : String(value);
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

const rows = [
  [
    "root_keyword",
    "feature_name",
    "keyword",
    "search_intent",
    "recommended_page_type",
    "why_possible_opportunity",
    "status",
  ],
];

for (const root of roots) {
  for (const template of templates) {
    rows.push([
      root,
      inferFeature(root),
      keywordFor(root, template.suffix),
      template.intent,
      template.pageType,
      template.reason,
      "candidate",
    ]);
  }
}

await fs.mkdir("outputs", { recursive: true });
const csv = rows.map((row) => row.map(csvEscape).join(",")).join("\n");
await fs.writeFile("outputs/keyword_candidates.csv", `${csv}\n`, "utf8");

console.log(`Wrote outputs/keyword_candidates.csv with ${rows.length - 1} candidate keywords.`);
