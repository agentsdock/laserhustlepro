# Laser Hustle Pro Project Rules

## Project Shape

This is a pure static website for `laserhustlepro.com`.

- Each public page lives in its own directory with an `index.html`.
- Shared styles live in `styles/site.css`.
- Shared browser behavior lives in `scripts/site.js`.
- Generated article data lives in `data/articles/*.json`.
- Generated article HTML lives in `articles/<slug>/index.html`.
- Cloudflare Pages should serve the repository root directly with no build command.

## Content Positioning

Laser Hustle Pro is an independent, source-curated site for beginner laser engraving business research.

The site owner is an editor, not a hands-on laser machine tester unless a page explicitly includes a real test log.

## Editorial Rules

- Do not claim hands-on testing without a real test log.
- Do not impersonate xTool, LightBurn, Glowforge, or any other brand.
- Prefer official product pages, support docs, manuals, release notes, and dated announcements for factual claims.
- Treat Reddit, forums, YouTube, marketplaces, and SERP pages as demand signals, not final authority.
- Put source links on generated articles.
- Add or update `Updated` dates when article content changes materially.
- Keep safety, material compatibility, fumes, laser settings, and machine limitations cautious and source-backed.

## Engineering Rules

- Keep the site static and dependency-light.
- Do not introduce a framework unless explicitly requested.
- Do not modify `.env`, secrets, Cloudflare settings, or deployment settings without explicit confirmation.
- After updating article files, also update matching `data/articles/*.json`, `data/article-registry.json`, `articles/index.html`, `llms.txt`, and `ROADMAP.md` when relevant.
- Run a local static validation after content changes when possible.
