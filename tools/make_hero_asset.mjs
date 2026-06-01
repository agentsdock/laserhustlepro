import fs from "node:fs/promises";
import sharp from "sharp";

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1600" height="900" viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Laser engraving workshop desk">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1a1f22"/>
      <stop offset="0.48" stop-color="#2f383f"/>
      <stop offset="1" stop-color="#7e452e"/>
    </linearGradient>
    <radialGradient id="lamp" cx="68%" cy="18%" r="54%">
      <stop offset="0" stop-color="#ffd48a" stop-opacity="0.78"/>
      <stop offset="0.5" stop-color="#c7673d" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#111417" stop-opacity="0"/>
    </radialGradient>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="20" stdDeviation="22" flood-color="#000000" flood-opacity="0.28"/>
    </filter>
    <pattern id="grain" width="90" height="90" patternUnits="userSpaceOnUse">
      <path d="M0 50 C18 42 30 58 48 50 S72 44 90 50" fill="none" stroke="#8b6248" stroke-opacity="0.18" stroke-width="2"/>
      <path d="M0 22 C20 16 34 28 52 23 S74 18 90 24" fill="none" stroke="#2e201a" stroke-opacity="0.12" stroke-width="1.5"/>
    </pattern>
  </defs>
  <rect width="1600" height="900" fill="url(#bg)"/>
  <rect width="1600" height="900" fill="url(#lamp)"/>
  <path d="M0 650 C250 590 420 620 620 570 C860 510 1060 540 1600 440 L1600 900 L0 900 Z" fill="#5b3928"/>
  <rect y="610" width="1600" height="290" fill="#6b4632"/>
  <rect y="610" width="1600" height="290" fill="url(#grain)" opacity="0.85"/>

  <g filter="url(#softShadow)">
    <rect x="510" y="260" width="560" height="300" rx="28" fill="#20282d"/>
    <rect x="552" y="302" width="476" height="220" rx="18" fill="#101517"/>
    <rect x="585" y="332" width="410" height="150" rx="10" fill="#2d3b42"/>
    <rect x="610" y="358" width="360" height="96" rx="8" fill="#efe4d1"/>
    <path d="M650 410 H925" stroke="#b64f2d" stroke-width="6" stroke-linecap="round"/>
    <circle cx="790" cy="408" r="20" fill="#ffb35c"/>
    <path d="M790 408 L790 474" stroke="#ff7a32" stroke-width="3" opacity="0.86"/>
    <rect x="570" y="535" width="440" height="26" rx="13" fill="#13181b"/>
    <rect x="538" y="230" width="80" height="44" rx="8" fill="#303b42"/>
    <rect x="954" y="230" width="80" height="44" rx="8" fill="#303b42"/>
  </g>

  <g filter="url(#softShadow)">
    <rect x="175" y="538" width="300" height="188" rx="16" fill="#1b2226"/>
    <rect x="197" y="562" width="256" height="118" rx="8" fill="#dce6e7"/>
    <path d="M224 604 H344" stroke="#14737a" stroke-width="10" stroke-linecap="round"/>
    <path d="M224 635 H410" stroke="#c84f2d" stroke-width="8" stroke-linecap="round"/>
    <path d="M224 661 H360" stroke="#d49b3d" stroke-width="8" stroke-linecap="round"/>
    <rect x="130" y="724" width="390" height="24" rx="12" fill="#111619"/>
  </g>

  <g filter="url(#softShadow)">
    <rect x="1120" y="598" width="108" height="76" rx="14" fill="#e8d0ac"/>
    <text x="1174" y="644" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#5d3426">TAG</text>
    <rect x="1250" y="580" width="150" height="94" rx="16" fill="#d7b989"/>
    <path d="M1277 627 H1374" stroke="#5d3426" stroke-width="5" stroke-linecap="round"/>
    <path d="M1277 650 H1345" stroke="#5d3426" stroke-width="4" stroke-linecap="round" opacity="0.72"/>
    <rect x="1090" y="698" width="310" height="38" rx="19" fill="#1e2529"/>
  </g>

  <g opacity="0.72">
    <circle cx="1190" cy="210" r="58" fill="#e8a64c"/>
    <path d="M1190 268 C1160 332 1134 384 1112 430" stroke="#e8a64c" stroke-opacity="0.36" stroke-width="28" stroke-linecap="round"/>
  </g>
  <rect width="1600" height="900" fill="#000" opacity="0.08"/>
</svg>`;

await fs.mkdir("assets", { recursive: true });
await sharp(Buffer.from(svg)).png({ quality: 92 }).toFile("assets/laser-workshop-hero.png");
console.log("Wrote assets/laser-workshop-hero.png");
