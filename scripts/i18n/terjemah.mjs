// Menerjemahkan naskah Inggris ke bahasa lain dengan model Mozilla Firefox Translations (bergamot, luring).
// node scripts/i18n/terjemah.mjs <bahasa> <folder-mt> <keluaran.json>   → { inggris: terjemahan } (hanya yang belum ada di keluaran)
// <folder-mt> berisi node_modules/@browsermt/bergamot-translator dan m/en-<bahasa>/{model,lexicalShortlist,vocab|srcVocab,trgVocab}.
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { Worker } from 'worker_threads';
import { muat } from './periksa.mjs';
const [, , bhs, mt, keluar] = process.argv;
const G = JSON.parse(readFileSync('scripts/i18n/kerja.json', 'utf8')); const { P } = muat(G, true);
// istilah budaya yang sengaja sama dengan aslinya (kelompok C) tidak diterjemahkan mesin
const lore = new Set(G.C.filter((s) => P.get(s) === s)); const R = existsSync(keluar) ? JSON.parse(readFileSync(keluar, 'utf8')) : {};
if (!existsSync(keluar) && existsSync(`src/i18n/kamus/${bhs}.json`)) { const B = (n) => JSON.parse(readFileSync(`src/i18n/kamus/${n}.json`, 'utf8')), e = B('en'), v = B(bhs); e.forEach((x, i) => { if (v[i] !== x) R[x] = v[i]; }); }
const perlu = [...new Set([...P].filter(([s]) => !lore.has(s)).map(([, e]) => e))].filter((e) => R[e] === undefined && /[A-Za-z]{2}/.test(e.replace(/\{\$?\w+\}/g, '')));
const d = `${mt}/m/en-${bhs}/`; const buf = (n) => { const b = readFileSync(d + n); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const w = new Worker(`${mt}/node_modules/@browsermt/bergamot-translator/worker/translator-worker.js`); let id = 0; const J = new Map();
w.on('message', (m) => { const p = J.get(m.id); J.delete(m.id); m.error ? p[1](new Error(m.error.message)) : p[0](m.result); }); w.on('error', (e) => { console.error(e); process.exit(1); });
const call = (name, ...args) => new Promise((a, b) => { J.set(++id, [a, b]); w.postMessage({ id, name, args }); });
await call('initialize', { cacheSize: 0, useNativeIntGemm: false });
const dua = existsSync(d + 'srcVocab');
await call('loadTranslationModel', { from: 'en', to: bhs }, { model: buf('model'), shortlist: buf('lexicalShortlist'), vocabs: dua ? [buf('srcVocab'), buf('trgVocab')] : [buf('vocab')], config: {} });
const LUB = /\{\$?\w+\}/g, CARA = [(i) => `X${i}`, (i) => `[${i}]`, (i) => `{${i}}`, (i) => `%${i}`];
const rapi = (e, t) => {
  t = t.trim().replace(/\s+/g, ' '); if (bhs === 'zh' || bhs === 'ja') t = t.replace(/([。！？、，])\s+/g, '$1');
  if (!/[.!?:…。]["”]?$/.test(e)) t = t.replace(/[.。।]$/, ''); // label tanpa titik tetap tanpa titik
  return t;
};
async function putaran(daftar, cara) {
  const gagal = [];
  for (let i = 0; i < daftar.length; i += 96) {
    const B = daftar.slice(i, i + 96), L = B.map((e) => [...new Set(e.match(LUB) ?? [])]);
    const T = B.map((e, j) => e.replace(LUB, (x) => CARA[cara](L[j].indexOf(x) + 1)));
    const H = await call('translate', { models: [{ from: 'en', to: bhs }], texts: T.map((text) => ({ text, html: false, qualityScores: false })) });
    H.forEach((h, j) => {
      let t = h.target.text, ok = !!t.trim();
      L[j].forEach((x, k) => { const c = CARA[cara](k + 1), n = t.split(c).length - 1, m = T[j].split(c).length - 1; if (n !== m) ok = false; });
      if (!ok) { gagal.push(B[j]); return; }
      t = rapi(B[j], t); L[j].forEach((x, k) => { t = t.split(CARA[cara](k + 1)).join(`\u0001${k}\u0002`); });
      R[B[j]] = t.replace(/\u0001(\d+)\u0002/g, (_, k) => L[j][+k]);
    });
    if (i % 960 === 0) writeFileSync(keluar, JSON.stringify(R));
  }
  return gagal;
}
let sisa = perlu; for (let c = 0; c < CARA.length && sisa.length; c++) { sisa = await putaran(sisa, c); console.log(bhs, 'cara', c, 'sisa', sisa.length); }
// Sapaan: mesin mencampur "Sie/du", "vous/tu", "usted/tú". Kalimat yang formal diterjemahkan ulang dengan pembuka akrab, lalu pembukanya dibuang.
const FORMAL = { de: /(?<!\p{L})(Sie|Ihr\p{L}*|Ihnen)(?!\p{L})/u, fr: /(?<!\p{L})(vous|votre|vos|(?!assez|chez|nez|rez)\p{L}{2,}ez)(?!\p{L})/iu, es: /(?<!\p{L})(usted|su|sus)(?!\p{L})/iu, ru: /(?<!\p{L})(вы|ваш\p{L}*|вас|вам|вами|\p{L}{2,}(?:йте|ите)(?:сь)?)(?!\p{L})/iu }[bhs];
if (FORMAL) {
  const pecah = (s) => s.split(/(?<=[.!?]["”]?)\s+/), T = [];
  for (const e of perluAkrab()) { const a = pecah(e), b = pecah(R[e]); if (a.length !== b.length) continue; a.forEach((x, i) => { if (FORMAL.test(b[i]) && !(bhs === 'es' && (!/\byou/i.test(x) || /\b(his|her|their|its)\b/i.test(x)))) T.push({ e, i, x, b }); }); }
  const buka = (x) => { const L = [...new Set(x.match(LUB) ?? [])]; let y = x.replace(LUB, (h) => `X${L.indexOf(h) + 1}`); if (/^(["“]?)(You|Your|The|A|An|In|On|At|It|There|This|That|[A-Z][a-z]+ (?:the|a|your|for|to|in|it|with|at|on|up|all)\b)/.test(y)) y = y.replace(/[A-Z]/, (c) => c.toLowerCase()); return { L, y: `Hey, buddy, ${y}` }; };
  let beres = 0; for (let i = 0; i < T.length; i += 96) {
    const B = T.slice(i, i + 96), U = B.map((q) => buka(q.x)); const H = await call('translate', { models: [{ from: 'en', to: bhs }], texts: U.map((u) => ({ text: u.y, html: false, qualityScores: false })) });
    H.forEach((h, j) => { const m = /^[^,]{2,12}, [^,]{2,14}, (.+)$/su.exec(h.target.text.trim()); if (!m) return; let t = m[1]; const { L } = U[j]; if (FORMAL.test(t)) return; if (!L.every((_, k) => t.split(`X${k + 1}`).length === U[j].y.split(`X${k + 1}`).length)) return;
      t = t.replace(/X(\d)/g, (_, k) => L[k - 1]); if (!/^\{/.test(t) && /^["“]?\p{Lu}/u.test(B[j].b[B[j].i])) t = t.replace(/\p{L}/u, (c) => c.toUpperCase()); B[j].b[B[j].i] = rapi(B[j].x, t); R[B[j].e] = B[j].b.join(' '); beres++; });
  }
  console.log(bhs, 'sapaan formal', T.length, 'diakrabkan', beres);
}
function perluAkrab() { return Object.keys(R).filter((e) => FORMAL.test(R[e])); }
writeFileSync(keluar, JSON.stringify(R)); process.exit(0);
