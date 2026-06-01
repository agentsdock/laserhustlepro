import fs from "node:fs/promises";
import { SpreadsheetFile, Workbook } from "@oai/artifact-tool";

const outputDir = "/Users/hongc/codebuddy/github/laserhustlepro/outputs";
const outputPath = `${outputDir}/laserhustlepro_ai_content_ops.xlsx`;

const workbook = Workbook.create();

function addSheet(name) {
  return workbook.worksheets.add(name);
}

function setValues(sheet, range, values) {
  sheet.getRange(range).values = values;
}

function setFormulas(sheet, range, formulas) {
  sheet.getRange(range).formulas = formulas;
}

function styleRange(sheet, range, options = {}) {
  const r = sheet.getRange(range);
  if (options.fill) r.format.fill.color = options.fill;
  if (options.fontColor) r.format.font.color = options.fontColor;
  if (options.bold !== undefined) r.format.font.bold = options.bold;
  if (options.fontSize) r.format.font.size = options.fontSize;
  if (options.wrap !== undefined) r.format.wrapText = options.wrap;
  if (options.height) r.format.rowHeight = options.height;
  if (options.width) r.format.columnWidthPx = options.width;
}

function freezeHeader(sheet) {
  try {
    sheet.freezePanes.freezeRows(1);
  } catch {
    // Non-critical for export.
  }
}

function columnWidths(sheet, widths) {
  for (const [col, width] of Object.entries(widths)) {
    sheet.getRange(`${col}:${col}`).format.columnWidthPx = width;
  }
}

function header(sheet, range) {
  styleRange(sheet, range, {
    fill: "#17324D",
    fontColor: "#FFFFFF",
    bold: true,
    wrap: true,
  });
}

const dashboard = addSheet("Dashboard");
const settings = addSheet("Settings");
const weekly = addSheet("Weekly Intake");
const keywords = addSheet("Keywords");
const serp = addSheet("SERP Analysis");
const sources = addSheet("Sources");
const content = addSheet("Content Plan");
const checklist = addSheet("Review Checklist");
const prompts = addSheet("Prompts");

// Dashboard
setValues(dashboard, "A1:H1", [["Laser Hustle Pro - AI Content Ops Dashboard", "", "", "", "", "", "", ""]]);
styleRange(dashboard, "A1:H1", { fill: "#0F1F2E", fontColor: "#FFFFFF", bold: true, fontSize: 18, height: 34 });
setValues(dashboard, "A3:B9", [
  ["Metric", "Current"],
  ["Candidate keywords", ""],
  ["P0/P1 opportunities", ""],
  ["Need SERP analysis", ""],
  ["Drafts ready for review", ""],
  ["Pages published", ""],
  ["Sources needing verification", ""],
]);
header(dashboard, "A3:B3");
setFormulas(dashboard, "B4:B9", [
  ['=COUNTA(Keywords!E2:E200)'],
  ['=COUNTIF(Keywords!R2:R200,"P0")+COUNTIF(Keywords!R2:R200,"P1")'],
  ['=COUNTIF(Keywords!S2:S200,"Needs SERP")'],
  ['=COUNTIF(\'Content Plan\'!F2:F200,"Ready for review")'],
  ['=COUNTIF(\'Content Plan\'!F2:F200,"Published")'],
  ['=COUNTIF(Sources!H2:H200,"Needs check")'],
]);
setValues(dashboard, "D3:H9", [
  ["Weekly operating rhythm", "", "", "", ""],
  ["1", "AI scans source list and release notes", "", "", ""],
  ["2", "AI expands new feature/product terms into long-tail keywords", "", "", ""],
  ["3", "Run allintitle and SERP checks for low-competition terms", "", "", ""],
  ["4", "AI drafts brief using only logged sources", "", "", ""],
  ["5", "You approve: factual claims, no fake hands-on testing, no official impersonation", "", "", ""],
  ["6", "Publish, then update from Search Console queries", "", "", ""],
]);
header(dashboard, "D3:H3");
setValues(dashboard, "A12:B17", [
  ["Content pipeline", "Count"],
  ["Idea", ""],
  ["Brief ready", ""],
  ["Drafting", ""],
  ["Ready for review", ""],
  ["Published", ""],
]);
header(dashboard, "A12:B12");
setFormulas(dashboard, "B13:B17", [
  ['=COUNTIF(\'Content Plan\'!F2:F200,A13)'],
  ['=COUNTIF(\'Content Plan\'!F2:F200,A14)'],
  ['=COUNTIF(\'Content Plan\'!F2:F200,A15)'],
  ['=COUNTIF(\'Content Plan\'!F2:F200,A16)'],
  ['=COUNTIF(\'Content Plan\'!F2:F200,A17)'],
]);
setValues(dashboard, "D12:H18", [
  ["Editorial guardrails", "", "", "", ""],
  ["Never claim hands-on testing unless you personally tested it.", "", "", "", ""],
  ["Use official docs, release notes, manuals, pricing pages, forums, and dated sources.", "", "", "", ""],
  ["Label the site as independent and non-official when covering brands.", "", "", "", ""],
  ["Keep pages updated with an Updated date and source links.", "", "", "", ""],
  ["Prioritize beginner usefulness over generic AI-written filler.", "", "", "", ""],
  ["Avoid medical/safety/legal claims without authoritative source support.", "", "", "", ""],
]);
header(dashboard, "D12:H12");
columnWidths(dashboard, { A: 190, B: 130, D: 70, E: 520 });
styleRange(dashboard, "D4:H18", { wrap: true });

// Settings
setValues(settings, "A1:E1", [["Scoring Weights", "", "", "", ""]]);
header(settings, "A1:E1");
setValues(settings, "A2:B8", [
  ["Freshness / trend", 20],
  ["Allintitle scarcity", 15],
  ["SERP weakness", 25],
  ["Intent clarity", 15],
  ["Search volume exists", 10],
  ["Content differentiation", 10],
  ["Commercial value", 5],
]);
setValues(settings, "D1:F1", [["Allintitle Competition Rules", "", ""]]);
header(settings, "D1:F1");
setValues(settings, "D2:F6", [
  ["0-100", "very_low", "Prioritize SERP analysis"],
  ["101-500", "low", "Prioritize SERP analysis"],
  ["501-3000", "medium_low", "Can analyze"],
  ["3001-10000", "medium", "Use trend/search volume filter"],
  ["10000+", "high", "Usually skip"],
]);
setValues(settings, "A11:D11", [["Status Lists", "", "", ""]]);
header(settings, "A11:D11");
setValues(settings, "A12:D19", [
  ["Keyword status", "Content status", "Page type", "Source type"],
  ["Candidate", "Idea", "new_feature_explainer", "official_page"],
  ["Needs allintitle", "Brief ready", "tutorial", "release_notes"],
  ["Needs SERP", "Drafting", "comparison", "forum"],
  ["Brief ready", "Ready for review", "troubleshooting", "reddit"],
  ["Drafting", "Published", "pricing", "youtube"],
  ["Published", "Needs update", "business_guide", "marketplace"],
  ["Observe", "Paused", "template_tool", "news"],
]);
setValues(settings, "F11:H11", [["Brands / Roots to Monitor", "", ""]]);
header(settings, "F11:H11");
setValues(settings, "F12:H22", [
  ["xTool", "LightBurn", "Glowforge"],
  ["OMTech", "ComMarker", "Gweike"],
  ["Epilog Laser", "Trotec", "Atomstack"],
  ["Monport", "LaserPecker", "Ortur"],
  ["Etsy laser engraving", "AI SVG", "laser pricing"],
  ["laser engraving business", "laser side hustle", "laser projects to sell"],
  ["laser engraving settings", "laser cutting files", "LightBurn camera"],
  ["xTool Creative Space", "UV printing", "color laser crafting"],
  ["CO2 laser", "diode laser", "fiber laser"],
  ["craft fair", "local business gifts", "wedding signs"],
  ["personalized gifts", "wood engraving", "acrylic signs"],
]);
columnWidths(settings, { A: 220, B: 120, D: 120, E: 130, F: 250, G: 250, H: 250 });

// Weekly Intake
setValues(weekly, "A1:F1", [["Week Start", "Source / Channel", "What AI Should Capture", "Output Target", "Status", "Notes"]]);
header(weekly, "A1:F1");
setValues(weekly, "A2:F13", [
  [new Date("2026-06-01"), "xTool news / product pages", "New machines, launch pages, pricing, feature names", "Sources + Keywords", "Open", ""],
  [new Date("2026-06-01"), "LightBurn forum / release notes", "Version releases, feature names, bug reports, tutorials", "Sources + SERP candidates", "Open", ""],
  [new Date("2026-06-01"), "Glowforge blog / support", "New products, support issues, pricing changes", "Sources + Keywords", "Open", ""],
  [new Date("2026-06-01"), "Reddit: r/lasercutting, r/laserengraving", "Beginner questions, errors, buyer confusion", "SERP weakness signals", "Open", ""],
  [new Date("2026-06-01"), "YouTube search", "New review videos, tutorial demand, comment pain points", "Topic angles", "Open", ""],
  [new Date("2026-06-01"), "Etsy search / best sellers", "Products to sell, personalization trends, seasonal demand", "Project keywords", "Open", ""],
  [new Date("2026-06-01"), "Affiliate / brand comparison pages", "Machine positioning, specs, alternatives", "Comparison pages", "Open", ""],
  [new Date("2026-06-08"), "Google Search Console", "Queries for published pages, impressions with low CTR", "Update queue", "Future", ""],
  [new Date("2026-06-08"), "Google Trends", "Rising laser and craft terms", "Trend scores", "Future", ""],
  [new Date("2026-06-08"), "Pinterest / craft trend pages", "Visual project demand and seasonal terms", "Project keywords", "Future", ""],
  [new Date("2026-06-08"), "Amazon / marketplace reviews", "Buyer objections and common complaints", "Buying guides", "Future", ""],
  [new Date("2026-06-08"), "Official manuals", "Setup, settings, limitations, safety requirements", "Tutorial facts", "Future", ""],
]);
freezeHeader(weekly);
columnWidths(weekly, { A: 110, B: 260, C: 360, D: 190, E: 120, F: 280 });
styleRange(weekly, "A2:F100", { wrap: true });

// Keywords
const keywordHeaders = [
  "Discovered At",
  "Root Keyword",
  "Brand/Product",
  "Feature/Event",
  "Keyword",
  "Search Intent",
  "Page Type",
  "Allintitle Query",
  "Allintitle Count",
  "Competition",
  "Freshness Score",
  "SERP Weakness",
  "Intent Score",
  "Volume Score",
  "Differentiation Score",
  "Commercial Score",
  "Opportunity Score",
  "Priority",
  "Status",
  "Recommended Action",
  "Notes / Angle",
];
setValues(keywords, "A1:U1", [keywordHeaders]);
header(keywords, "A1:U1");
const seedKeywords = [
  [new Date("2026-05-29"), "laser engraving business", "", "", "is laser engraving still profitable in 2026", "business viability", "business_guide", "", 0, "", 18, 7, 14, 8, 9, 4, "", "", "Needs allintitle", "Run allintitle, then make cornerstone guide if weak", "Good homepage-adjacent topic for beginners"],
  [new Date("2026-05-29"), "laser engraving pricing", "", "", "laser engraving pricing calculator", "calculator", "template_tool", "", 0, "", 16, 8, 15, 8, 10, 5, "", "", "Needs allintitle", "Build simple calculator + guide", "High utility and monetization"],
  [new Date("2026-05-29"), "laser engraving pricing", "", "", "how much to charge for laser engraving", "pricing guide", "business_guide", "", 0, "", 15, 7, 15, 8, 9, 5, "", "", "Needs allintitle", "Create beginner pricing framework", "Use caveats and examples"],
  [new Date("2026-05-29"), "laser projects to sell", "", "", "best laser engraving products to sell", "project ideas", "business_guide", "", 0, "", 15, 6, 13, 9, 8, 4, "", "", "Needs allintitle", "SERP check before writing", "Can become recurring seasonal series"],
  [new Date("2026-05-29"), "laser side hustle", "", "", "laser engraving side hustle ideas", "business ideas", "business_guide", "", 0, "", 16, 7, 14, 8, 8, 4, "", "", "Needs allintitle", "Use beginner-friendly angle", "Domain match is strong"],
  [new Date("2026-05-29"), "xTool M2", "xTool", "M2 color craft laser", "xTool M2 color craft laser", "new product explainer", "new_feature_explainer", "", 0, "", 20, 8, 14, 6, 9, 4, "", "", "Needs allintitle", "Summarize official specs and beginner use cases", "Independent, non-official page"],
  [new Date("2026-05-29"), "xTool M2", "xTool", "M2 color printing", "xTool M2 color printing explained", "feature explainer", "new_feature_explainer", "", 0, "", 20, 8, 14, 5, 9, 4, "", "", "Needs allintitle", "Use official launch page + specs", "Avoid review claims"],
  [new Date("2026-05-29"), "xTool UV printer", "xTool", "UV printer", "xTool UV printer release date", "release date", "new_feature_explainer", "", 0, "", 20, 7, 13, 5, 8, 4, "", "", "Needs allintitle", "Use dated source summary", "Good freshness play"],
  [new Date("2026-05-29"), "LightBurn 2.1", "LightBurn", "Quick Nest", "LightBurn 2.1 Quick Nest tutorial", "tutorial", "tutorial", "", 0, "", 20, 8, 15, 5, 9, 3, "", "", "Needs allintitle", "Official release notes + beginner tutorial", "No hands-on claim unless tested"],
  [new Date("2026-05-29"), "LightBurn 2.1", "LightBurn", "EZCad3 support", "LightBurn EZCad3 support explained", "feature explainer", "new_feature_explainer", "", 0, "", 19, 7, 14, 4, 8, 3, "", "", "Needs allintitle", "Explain who needs it and limitations", "Niche but likely low competition"],
  [new Date("2026-05-29"), "LightBurn camera", "LightBurn", "camera support", "LightBurn camera support not working", "troubleshooting", "troubleshooting", "", 0, "", 14, 8, 15, 7, 8, 3, "", "", "Needs allintitle", "Check forums for common issues", "Good problem-solving page"],
  [new Date("2026-05-29"), "Glowforge vs xTool", "Glowforge/xTool", "", "Glowforge vs xTool for beginners", "comparison", "comparison", "", 0, "", 13, 6, 14, 8, 8, 5, "", "", "Needs allintitle", "Commercial comparison page", "Disclose affiliate relationships later"],
  [new Date("2026-05-29"), "best laser engraver", "", "Etsy sellers", "best laser engraver for Etsy sellers", "buying guide", "comparison", "", 0, "", 13, 5, 14, 9, 7, 5, "", "", "Needs allintitle", "Use beginner buyer intent", "May be competitive; needs SERP proof"],
  [new Date("2026-05-29"), "AI SVG", "AI tools", "laser files", "AI prompts for laser engraving designs", "prompt examples", "template_tool", "", 0, "", 17, 8, 15, 6, 10, 4, "", "", "Needs allintitle", "Create prompts + examples with caveats", "Bridge AI + laser niche"],
  [new Date("2026-05-29"), "Midjourney laser files", "Midjourney", "", "how to turn Midjourney images into laser files", "workflow tutorial", "tutorial", "", 0, "", 16, 8, 15, 6, 9, 4, "", "", "Needs allintitle", "Research vectorization workflow", "Do not imply machine expertise"],
  [new Date("2026-05-29"), "laser business plan", "", "", "laser engraving business plan template", "template", "template_tool", "", 0, "", 14, 7, 15, 7, 10, 4, "", "", "Needs allintitle", "Make downloadable template later", "Lead magnet candidate"],
  [new Date("2026-05-29"), "laser quote template", "", "", "laser engraving quote template", "template", "template_tool", "", 0, "", 14, 7, 15, 6, 10, 4, "", "", "Needs allintitle", "Create template + examples", "Good email capture"],
  [new Date("2026-05-29"), "laser settings", "", "wood", "laser engraving settings for wood beginners", "settings guide", "tutorial", "", 0, "", 10, 6, 14, 9, 7, 3, "", "", "Needs SERP", "Requires careful source support", "Avoid safety overconfidence"],
  [new Date("2026-05-29"), "laser engraving products", "", "craft fairs", "laser engraving products for craft fairs", "project ideas", "business_guide", "", 0, "", 12, 7, 14, 6, 8, 4, "", "", "Needs allintitle", "Use marketplace and forum evidence", "Seasonal potential"],
  [new Date("2026-05-29"), "personalized gifts laser", "", "", "personalized laser engraved gifts to sell", "product ideas", "business_guide", "", 0, "", 12, 5, 13, 8, 7, 4, "", "", "Needs allintitle", "Could be competitive; verify", "Commercial intent strong"],
];
setValues(keywords, `A2:U${seedKeywords.length + 1}`, seedKeywords);
const formulaRows = [];
const priorityRows = [];
const queryRows = [];
const competitionRows = [];
for (let row = 2; row <= 200; row += 1) {
  queryRows.push([`=IF(E${row}="","","allintitle:"""&E${row}&"""")`]);
  competitionRows.push([`=IF(I${row}="","",IFS(I${row}<=100,"very_low",I${row}<=500,"low",I${row}<=3000,"medium_low",I${row}<=10000,"medium",TRUE,"high"))`]);
  formulaRows.push([`=IF(E${row}="","",ROUND(K${row}+SWITCH(J${row},"very_low",15,"low",12,"medium_low",8,"medium",4,"high",0,0)+(L${row}/10*25)+M${row}+N${row}+O${row}+P${row},0))`]);
  priorityRows.push([`=IF(Q${row}="","",IFS(Q${row}>=80,"P0",Q${row}>=70,"P1",Q${row}>=60,"P2",TRUE,"P3"))`]);
}
setFormulas(keywords, "H2:H200", queryRows);
setFormulas(keywords, "J2:J200", competitionRows);
setFormulas(keywords, "Q2:Q200", formulaRows);
setFormulas(keywords, "R2:R200", priorityRows);
freezeHeader(keywords);
columnWidths(keywords, {
  A: 110,
  B: 190,
  C: 150,
  D: 180,
  E: 330,
  F: 170,
  G: 180,
  H: 360,
  I: 120,
  J: 120,
  K: 120,
  L: 120,
  M: 110,
  N: 110,
  O: 150,
  P: 120,
  Q: 140,
  R: 80,
  S: 130,
  T: 300,
  U: 320,
});
styleRange(keywords, "A2:U200", { wrap: true });

// SERP Analysis
setValues(serp, "A1:L1", [[
  "Checked At",
  "Keyword",
  "Top 10 URLs Logged?",
  "Reddit/Forum/Quora Count",
  "Exact Title Matches",
  "Official/Authority Count",
  "AI Overview Present?",
  "Outdated Results?",
  "Content Gap",
  "SERP Weakness Score",
  "Recommendation",
  "Next Action",
]]);
header(serp, "A1:L1");
setValues(serp, "A2:L8", [
  [new Date("2026-05-29"), "xTool M2 color craft laser", "No", "", "", "", "", "", "Need official specs and early buyer questions", "", "Analyze after allintitle", "Fetch SERP top 10"],
  [new Date("2026-05-29"), "LightBurn 2.1 Quick Nest tutorial", "No", "", "", "", "", "", "Need release note + beginner workflow", "", "Analyze after allintitle", "Fetch SERP top 10"],
  [new Date("2026-05-29"), "laser engraving pricing calculator", "No", "", "", "", "", "", "Need simple calculator and pricing examples", "", "Analyze after allintitle", "Fetch SERP top 10"],
  [new Date("2026-05-29"), "AI prompts for laser engraving designs", "No", "", "", "", "", "", "Need prompt templates and vectorization caveats", "", "Analyze after allintitle", "Fetch SERP top 10"],
  [new Date("2026-05-29"), "LightBurn EZCad3 support explained", "No", "", "", "", "", "", "Need who it matters for and version limits", "", "Analyze after allintitle", "Fetch SERP top 10"],
  [new Date("2026-05-29"), "how much to charge for laser engraving", "No", "", "", "", "", "", "Need real pricing framework without overclaiming", "", "Analyze after allintitle", "Fetch SERP top 10"],
  [new Date("2026-05-29"), "Glowforge vs xTool for beginners", "No", "", "", "", "", "", "Need specs, pricing, and beginner decision criteria", "", "Analyze after allintitle", "Fetch SERP top 10"],
]);
freezeHeader(serp);
columnWidths(serp, { A: 110, B: 330, C: 140, D: 160, E: 130, F: 160, G: 130, H: 130, I: 360, J: 140, K: 200, L: 180 });
styleRange(serp, "A2:L200", { wrap: true });

// Sources
setValues(sources, "A1:I1", [[
  "Checked At",
  "Brand",
  "Source Title",
  "Source URL",
  "Source Type",
  "Published / Updated",
  "Claim Summary",
  "Verification Status",
  "Notes",
]]);
header(sources, "A1:I1");
setValues(sources, "A2:I10", [
  [new Date("2026-05-29"), "xTool", "xTool at CES 2026", "https://www.xtool.com/pages/xtool-at-ces-2026", "official_page", "2026", "Official event/product page for 2026 xTool announcements.", "Needs check", "Use for launch context only; verify details before publishing."],
  [new Date("2026-05-29"), "xTool", "xTool unveils the M2", "https://www.prnewswire.com/news-releases/xtool-unveils-the-m2-redefining-everyday-laser-crafting-with-color-printing-and-premium-tech-at-an-accessible-599-302781146.html", "news", "2026-01-05", "Launch announcement mentioning xTool M2 and color printing angle.", "Needs check", "Cross-check against xTool official product page."],
  [new Date("2026-05-29"), "LightBurn", "LightBurn 2.1 release forum post", "https://forum.lightburnsoftware.com/t/lightburn-2-1-quick-nest-enhanced-camera-support-undo-history-and-more/189743", "release_notes", "2026", "Release post mentioning Quick Nest, camera support, undo history, and related features.", "Needs check", "Good source for feature explainer; avoid unsupported tutorial steps."],
  [new Date("2026-05-29"), "LightBurn", "LightBurn release log", "https://lightburnsoftware.com/pages/latest-release", "release_notes", "Current", "Official release/version page to confirm latest features and version numbers.", "Needs check", "Use before any LightBurn update article goes live."],
  [new Date("2026-05-29"), "Glowforge", "Glowforge support and product pages", "https://support.glowforge.com/", "official_page", "Current", "Official support source for setup, troubleshooting, and limitations.", "Needs check", "Useful for non-official troubleshooting pages."],
  [new Date("2026-05-29"), "Reddit", "r/lasercutting", "https://www.reddit.com/r/lasercutting/", "reddit", "Current", "Beginner questions, purchase confusion, and common problem language.", "Needs check", "Use as pain-point evidence, not authoritative fact source."],
  [new Date("2026-05-29"), "Reddit", "r/laserengraving", "https://www.reddit.com/r/laserengraving/", "reddit", "Current", "Project ideas, machine questions, and troubleshooting language.", "Needs check", "Use to shape FAQs and headings."],
  [new Date("2026-05-29"), "Etsy", "Etsy marketplace search", "https://www.etsy.com/search?q=laser+engraved", "marketplace", "Current", "Marketplace signal for product demand and title patterns.", "Needs check", "Do not overstate sales volume without data."],
  [new Date("2026-05-29"), "YouTube", "YouTube search: laser engraving business", "https://www.youtube.com/results?search_query=laser+engraving+business", "youtube", "Current", "Video topics and beginner questions in comments.", "Needs check", "Use to spot demand; avoid copying creator claims."],
]);
freezeHeader(sources);
columnWidths(sources, { A: 110, B: 120, C: 280, D: 520, E: 140, F: 150, G: 420, H: 140, I: 320 });
styleRange(sources, "A2:I200", { wrap: true });

// Content Plan
setValues(content, "A1:N1", [[
  "Priority",
  "Keyword",
  "Working Title",
  "Slug",
  "Page Type",
  "Status",
  "Primary Source Needed",
  "Angle",
  "Outline Notes",
  "Fact Check Status",
  "Approval",
  "Publish URL",
  "Updated At",
  "Internal Links",
]]);
header(content, "A1:N1");
setValues(content, "A2:N16", [
  ["P0", "is laser engraving still profitable in 2026", "Is Laser Engraving Still Profitable in 2026?", "/business/is-laser-engraving-still-profitable-2026", "business_guide", "Idea", "marketplace + YouTube + competitor SERP", "Beginner reality check without pretending to own a machine", "Demand, margins, startup costs, profitable products, risks, next steps", "Needs check", "Pending", "", "", "/business /projects /templates"],
  ["P0", "laser engraving pricing calculator", "Laser Engraving Pricing Calculator for Beginners", "/tools/laser-engraving-pricing-calculator", "template_tool", "Idea", "pricing examples + formulas", "Useful tool page with explanation", "Inputs: material, time, design fee, machine time, labor, margin", "Needs check", "Pending", "", "", "/business/how-much-to-charge-for-laser-engraving"],
  ["P0", "how much to charge for laser engraving", "How Much to Charge for Laser Engraving", "/business/how-much-to-charge-for-laser-engraving", "business_guide", "Idea", "pricing examples + forum questions", "Make pricing simple for first jobs", "Pricing methods, examples, mistakes, calculator link, FAQ", "Needs check", "Pending", "", "", "/tools/laser-engraving-pricing-calculator"],
  ["P1", "xTool M2 color craft laser", "xTool M2 Color Craft Laser Explained for Beginners", "/machines/xtool-m2-color-craft-laser", "new_feature_explainer", "Idea", "xTool official + launch pages", "Explain what changed and who it is for", "What it is, key features, beginner use cases, limitations, alternatives", "Needs check", "Pending", "", "", "/machines /business"],
  ["P1", "xTool M2 color printing explained", "xTool M2 Color Printing Explained", "/machines/xtool-m2-color-printing", "new_feature_explainer", "Idea", "xTool official pages", "Feature-focused article for fresh demand", "Color printing concept, use cases, buyer caveats, FAQ", "Needs check", "Pending", "", "", "/machines/xtool-m2-color-craft-laser"],
  ["P1", "xTool UV printer release date", "xTool UV Printer Release Date and Use Cases", "/machines/xtool-uv-printer-release-date", "new_feature_explainer", "Idea", "official event pages", "Fresh release/date intent", "Current status, expected use cases, what to watch, FAQ", "Needs check", "Pending", "", "", "/machines"],
  ["P1", "LightBurn 2.1 Quick Nest tutorial", "LightBurn 2.1 Quick Nest Tutorial for Beginners", "/software/lightburn-2-1-quick-nest-tutorial", "tutorial", "Idea", "LightBurn release notes", "Explain new feature without fake testing", "What Quick Nest does, who needs it, setup source links, FAQ", "Needs check", "Pending", "", "", "/software"],
  ["P1", "LightBurn EZCad3 support explained", "LightBurn EZCad3 Support Explained", "/software/lightburn-ezcad3-support", "new_feature_explainer", "Idea", "LightBurn release notes", "Niche low-competition feature term", "What EZCad3 support means, compatible users, caveats, FAQ", "Needs check", "Pending", "", "", "/software/lightburn-2-1-quick-nest-tutorial"],
  ["P1", "AI prompts for laser engraving designs", "AI Prompts for Laser Engraving Designs", "/templates/ai-prompts-for-laser-engraving-designs", "template_tool", "Idea", "AI tool docs + design workflow sources", "Connect AI prompt demand to laser workflows", "Prompt packs, style modifiers, vectorization caveats, FAQ", "Needs check", "Pending", "", "", "/templates /software"],
  ["P1", "how to turn Midjourney images into laser files", "How to Turn Midjourney Images Into Laser Files", "/software/midjourney-images-to-laser-files", "tutorial", "Idea", "vectorization workflow sources", "Beginner workflow explainer", "Image generation, cleanup, vectorizing, test cuts, limitations", "Needs check", "Pending", "", "", "/templates/ai-prompts-for-laser-engraving-designs"],
  ["P2", "Glowforge vs xTool for beginners", "Glowforge vs xTool for Beginners", "/machines/glowforge-vs-xtool-for-beginners", "comparison", "Idea", "official specs + pricing", "Commercial comparison after SERP check", "Who each is for, price, software, materials, beginner decision table", "Needs check", "Pending", "", "", "/machines"],
  ["P2", "best laser engraver for Etsy sellers", "Best Laser Engraver for Etsy Sellers", "/machines/best-laser-engraver-for-etsy-sellers", "comparison", "Idea", "official specs + marketplace needs", "Buyer-intent page, likely competitive", "Use cases, machine criteria, budget tiers, FAQ", "Needs check", "Pending", "", "", "/business /projects"],
  ["P2", "laser engraving business plan template", "Laser Engraving Business Plan Template", "/templates/laser-engraving-business-plan-template", "template_tool", "Idea", "business template logic", "Lead magnet candidate", "Simple plan, costs, niche, offers, channels, pricing, checklist", "Needs check", "Pending", "", "", "/business"],
  ["P2", "laser engraving quote template", "Laser Engraving Quote Template", "/templates/laser-engraving-quote-template", "template_tool", "Idea", "pricing page + quote examples", "Useful downloadable template", "Quote fields, pricing, terms, examples, FAQ", "Needs check", "Pending", "", "", "/business/how-much-to-charge-for-laser-engraving"],
  ["P2", "laser engraving products for craft fairs", "Laser Engraving Products for Craft Fairs", "/projects/laser-engraving-products-for-craft-fairs", "business_guide", "Idea", "marketplace + craft fair research", "Project ideas with selling angle", "Product list, pricing, seasonal ideas, display tips, FAQ", "Needs check", "Pending", "", "", "/projects /business"],
]);
freezeHeader(content);
columnWidths(content, { A: 80, B: 330, C: 360, D: 330, E: 160, F: 130, G: 260, H: 320, I: 430, J: 140, K: 110, L: 220, M: 110, N: 260 });
styleRange(content, "A2:N200", { wrap: true });

// Review Checklist
setValues(checklist, "A1:F1", [["Check", "Question", "Pass/Fail", "Notes", "Risk If Missed", "Who Reviews"]]);
header(checklist, "A1:F1");
setValues(checklist, "A2:F14", [
  ["Source", "Does every concrete claim have a source logged in Sources?", "", "", "AI hallucination or unsupported advice", "You"],
  ["Date", "Does the article show an updated date and use current product/version info?", "", "", "Outdated content and user distrust", "You"],
  ["Independence", "Does the page clearly avoid pretending to be official?", "", "", "Brand/trademark trust risk", "You"],
  ["Hands-on claims", "Does it avoid phrases like 'we tested' unless you personally tested it?", "", "", "False experience claim", "You"],
  ["Safety", "Are settings, materials, fumes, and machine warnings sourced and cautious?", "", "", "Unsafe advice", "You"],
  ["Beginner value", "Would a beginner know what to do next after reading?", "", "", "Thin generic content", "You"],
  ["Search intent", "Does the H1 and first section answer the exact keyword?", "", "", "Poor SEO fit", "You"],
  ["Commercial disclosure", "Are affiliate links or commercial relationships disclosed when added?", "", "", "Compliance/trust risk", "You"],
  ["Brand names", "Are product names spelled correctly and used descriptively?", "", "", "Quality and trademark risk", "You"],
  ["Internal links", "Does it link to at least two related site pages where relevant?", "", "", "Weak site architecture", "You"],
  ["No scraped copy", "Is the wording original and not copied from sources?", "", "", "Copyright/quality risk", "You"],
  ["Clear caveats", "Does it say when a recommendation depends on budget/material/use case?", "", "", "Overconfident advice", "You"],
  ["Publish decision", "Would you feel comfortable publishing this under your domain?", "", "", "Editorial quality risk", "You"],
]);
freezeHeader(checklist);
columnWidths(checklist, { A: 130, B: 460, C: 110, D: 300, E: 260, F: 110 });
styleRange(checklist, "A2:F100", { wrap: true });

// Prompts
setValues(prompts, "A1:D1", [["Workflow Step", "Prompt Name", "Prompt", "Output Destination"]]);
header(prompts, "A1:D1");
setValues(prompts, "A2:D8", [
  [
    "Discovery",
    "Weekly New Feature Scout",
    "You are an SEO research assistant for laserhustlepro.com. Find new or recently updated products, features, releases, software updates, pricing changes, and beginner questions in the laser engraving / laser cutting / laser business niche. Prioritize xTool, LightBurn, Glowforge, OMTech, ComMarker, Etsy laser products, AI SVG workflows, and laser side hustle topics. Output: source title, source URL, date, brand, feature/product name, why it may create search demand, and 5 long-tail keyword ideas. Do not invent facts; if uncertain, mark as needs verification.",
    "Weekly Intake + Sources + Keywords",
  ],
  [
    "Keyword Expansion",
    "Long-tail Keyword Generator",
    "Given this feature/product/root keyword: [ROOT]. Generate long-tail keywords for login, pricing, tutorial, how to use, not working, setup, best settings, examples, alternatives, vs competitor, release date, beginner guide, projects to sell, and business use cases. For each keyword, include search intent, recommended page type, and why a new site may have a chance.",
    "Keywords",
  ],
  [
    "SERP",
    "SERP Weakness Analyzer",
    "Analyze this keyword: [KEYWORD]. Here are the Google top 10 results: [SERP_RESULTS]. Score SERP weakness from 1-10. Check whether results include forums/Reddit/Quora, thin blogs, mismatched titles, outdated pages, strong official pages, AI Overview, and content gaps. Recommend whether laserhustlepro.com should create a page and what type.",
    "SERP Analysis",
  ],
  [
    "Brief",
    "Content Brief Generator",
    "Create an SEO content brief for keyword: [KEYWORD]. Use only these sources: [SOURCES]. The site owner is a beginner and has not personally tested machines, so avoid hands-on claims. Include title, meta description, slug, H1, H2/H3 outline, FAQ, source notes, update date, non-official disclaimer if brand-related, and internal link suggestions.",
    "Content Plan",
  ],
  [
    "Draft",
    "Beginner-friendly Draft Writer",
    "Write a helpful article from this brief: [BRIEF]. Be clear that the page is independent and based on public sources when discussing brands. Do not claim personal testing. Keep advice cautious, practical, and beginner-friendly. Include an Updated date, source links, FAQ, and next-step checklist.",
    "Draft doc / CMS",
  ],
  [
    "Review",
    "Fact-check and Risk Reviewer",
    "Review this draft for factual risk, unsupported claims, fake hands-on language, outdated details, brand impersonation, safety issues, affiliate disclosure needs, and thin SEO content. Output a pass/fail checklist and exact edits needed before publishing.",
    "Review Checklist",
  ],
  [
    "Update",
    "Search Console Refresh",
    "Given Search Console queries and page URL: [DATA]. Identify new keywords to add, sections to expand, questions to answer, titles/meta to improve, and internal links to add. Separate quick updates from new page opportunities.",
    "Keywords + Content Plan",
  ],
]);
freezeHeader(prompts);
columnWidths(prompts, { A: 120, B: 230, C: 820, D: 220 });
styleRange(prompts, "A2:D100", { wrap: true });

// General visual polish.
for (const sheet of [dashboard, settings, weekly, keywords, serp, sources, content, checklist, prompts]) {
  try {
    sheet.getRange("1:1").format.rowHeight = 32;
  } catch {
    // Best effort.
  }
}

// Verification before export.
const dashboardCheck = await workbook.inspect({
  kind: "table",
  range: "Dashboard!A1:H18",
  include: "values,formulas",
  tableMaxRows: 25,
  tableMaxCols: 10,
});
console.log(dashboardCheck.ndjson);

const formulaErrors = await workbook.inspect({
  kind: "match",
  searchTerm: "#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A",
  options: { useRegex: true, maxResults: 300 },
  summary: "final formula error scan",
});
console.log(formulaErrors.ndjson);

await workbook.render({ sheetName: "Dashboard", range: "A1:H22", scale: 2 });
await workbook.render({ sheetName: "Settings", range: "A1:H22", scale: 1 });
await workbook.render({ sheetName: "Weekly Intake", range: "A1:F13", scale: 1 });
await workbook.render({ sheetName: "Keywords", range: "A1:U12", scale: 1 });
await workbook.render({ sheetName: "SERP Analysis", range: "A1:L8", scale: 1 });
await workbook.render({ sheetName: "Sources", range: "A1:I10", scale: 1 });
await workbook.render({ sheetName: "Content Plan", range: "A1:N12", scale: 1 });
await workbook.render({ sheetName: "Review Checklist", range: "A1:F14", scale: 1 });
await workbook.render({ sheetName: "Prompts", range: "A1:D8", scale: 1 });

await fs.mkdir(outputDir, { recursive: true });
const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);
console.log(`Saved ${outputPath}`);
