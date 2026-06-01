# Automation Flow

The project has two safe automation modes.

## Local generation

Use this while developing:

```bash
npm run generate
```

Generated files:

- `articles/<slug>/index.html`
- `data/articles/<slug>.json`
- `data/article-registry.json`
- `data/latest-run.json`
- `articles/index.html`
- `sitemap.xml`
- `llms.txt`

Review the generated HTML in Git, then commit and push.

## GitHub scheduled generation

The workflow `.github/workflows/generate-articles.yml` can run manually or every Monday.

Required repository secrets:

- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `SERPAPI_KEY`

The workflow pushes generated changes to the `content-drafts` branch. It does not push to `main`.

Recommended Cloudflare Pages setup:

- Production branch: `main`
- Build command: leave blank
- Output directory: `/`

This keeps publishing under your control: generated articles appear in `content-drafts`, and the site publishes only after you merge or cherry-pick into `main`.
