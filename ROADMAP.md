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
- **2026-08-12: Yardforge 设计系统复刻完成**
  - 全站 CSS 改造为 Yardforge 配色方案（冷色调，青蓝强调色）
  - 首页重构：深色 Hero 区、统计数据展示、文章卡片网格、方法论模块、FAQ 手风琴
  - 文章详情页优化：面包屑导航、优化元信息布局
  - JavaScript 动态功能：文章卡片从 JSON 加载、FAQ 交互、Cookie 横幅
  - 响应式布局验证通过（桌面 / 平板 / 移动端）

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
- **2026-08-12: Yardforge 风格复刻验证通过**
  - 本地 HTTP 服务器（:8000）测试首页和文章详情页视觉效果
  - FAQ 手风琴交互测试通过
  - 文章卡片动态加载测试通过（4 篇文章正常显示）
  - 移动端响应式布局（375x667）验证通过
  - 配色、间距、卡片样式与 Yardforge 参考站点一致
