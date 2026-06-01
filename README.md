# Laser Hustle Pro

Live site: https://laserhustlepro.com

Pure static site plus an automated content pipeline for `laserhustlepro.com`.

The site follows the same basic shape as `homehydrolab`: static directories with `index.html`, shared CSS in `styles/site.css`, and a tiny script in `scripts/site.js`. Cloudflare Pages can deploy the repository directly with no build step.

## What Gets Automated

The pipeline stops at generated article files. It does not publish by itself.

1. Discover fresh source snippets and SERP results.
2. Extract new product, software, pricing, troubleshooting, and beginner-business opportunities.
3. Generate long-tail keyword candidates.
4. Check `allintitle:"keyword"` and normal Google top results through SerpAPI.
5. Score opportunities.
6. Ask OpenAI for structured article JSON.
7. Render escaped, static HTML to `articles/<slug>/index.html`.
8. Update `articles/index.html`, `sitemap.xml`, `llms.txt`, and `data/article-registry.json`.

## Local Preview

```bash
python3 -m http.server 4173
```

Then visit:

```text
http://localhost:4173
```

## Dry Run Without APIs

```bash
npm run generate:mock
```

This creates sample static HTML articles without calling external services.

## Real Automated Run

Copy the example environment file:

```bash
cp .env.example .env
```

Fill in:

```text
OPENAI_API_KEY=
OPENAI_MODEL=
SERPAPI_KEY=
```

Run:

```bash
npm run generate
```

Review the generated files, then commit and push to GitHub. If Cloudflare Pages is connected to the repository, the push is the publish step.

## GitHub Automation

There is also an optional workflow:

```text
.github/workflows/generate-articles.yml
```

It can run on a schedule or manually from GitHub Actions. It writes generated article files to a `content-drafts` branch, so your Cloudflare Pages production branch can stay on `main`.

Add these GitHub repository secrets:

```text
OPENAI_API_KEY
OPENAI_MODEL
SERPAPI_KEY
```

More detail: `docs/automation.md`.

## Important Files

- `config/content-pipeline.json` - site settings, discovery queries, editorial rules, generation limits.
- `tools/content_pipeline.mjs` - end-to-end automation.
- `tools/make_hero_asset.mjs` - creates the local hero image asset.
- `articles/` - generated static article pages.
- `data/` - source/run/article registry JSON for auditability.
- `styles/site.css` - shared site styling.

## Editorial Rules

- Do not claim hands-on testing unless there is a real test log.
- Do not pretend to be an official brand or manufacturer.
- Use official pages, release notes, manuals, pricing pages, and support docs for factual claims.
- Treat Reddit, forums, YouTube, and marketplaces as demand signals, not final authority.
- Keep machine settings, materials, fumes, and safety advice cautious and source-backed.
