# Laser Hustle Pro Roadmap

## Current Stage

Static site foundation with AI-assisted article generation.

## Completed

- Project-level `CLAUDE.md` added to define static site and editorial rules.
- Static site shell created with homepage, articles index, methodology, about, contact, privacy, and affiliate disclosure pages.
- Shared CSS and tiny navigation script added.
- Local hero asset generated and referenced from the homepage.
- Automated article pipeline scaffold added in `tools/content_pipeline.mjs`.
- Mock article generation verified previously for two xTool M2 pages.
- GitHub Actions draft workflow added to generate article drafts into `content-drafts`.
- Added two new source-curated static articles:
  - `laser-engraving-pricing-calculator`
  - `ai-prompts-for-laser-engraving-designs`

## In Progress

- No active implementation work.

## Todo

- Add real API keys locally or in GitHub secrets before live article generation.
- Decide final Cloudflare Pages production branch and domain binding outside this repo.
- Add more article clusters for pricing, AI-to-SVG workflows, LightBurn updates, and laser business templates.

## Blockers

- No real `OPENAI_API_KEY` or `SERPAPI_KEY` confirmed in this workspace.
- Cloudflare Pages publishing is intentionally not automated from this session.

## Recent Verification

- 2026-07-18: Parsed `data/article-registry.json` and the two new article JSON files successfully.
- 2026-07-18: Checked 11 static HTML files for local internal `href` and `src` targets; all passed.
- 2026-07-18: Started `npm run serve` and confirmed both new article routes returned `HTTP/1.0 200 OK`.
- 2026-07-18: Rechecked source pages from SBA, Etsy, Library of Congress, and Adobe for the two newly added articles.
