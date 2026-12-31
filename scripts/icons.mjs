// Buat ulang ikon PNG dari public/icon.svg (butuh Playwright): node scripts/icons.mjs
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'); const svg = readFileSync('public/icon.svg', 'utf8'); const b = await chromium.launch(); const p = await b.newPage();
for (const [n, s, pad] of [['icon-192', 192, 0], ['icon-512', 512, 0], ['icon-maskable', 512, 52]]) { await p.setViewportSize({ width: s, height: s }); await p.setContent(`<body style="margin:0;background:#a5182f"><div style="width:${s - pad * 2}px;height:${s - pad * 2}px;margin:${pad}px">${svg}</div>`); await p.screenshot({ path: `public/${n}.png` }); }
await b.close();
