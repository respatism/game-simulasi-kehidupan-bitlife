/** Kumpulkan semua teks yang bisa tampil ke pemain. Bagian yang berubah-ubah menjadi {}. Pakai: node scripts/i18n/kumpul.mjs keluar.json */
import { parseSync } from 'rolldown/experimental'; import { readFileSync, writeFileSync } from 'node:fs'; import { execSync } from 'node:child_process';
const LEWAT = /types\.ts$|src\/i18n|etnis\/(barat|asia|nusantara)\.ts$|minigame|rupa\.tsx|wajah\.tsx|art\.tsx/;
const out = new Map(); const tambah = (t, f) => { if (/data\/karier\.ts$/.test(f) && /\n/.test(t)) { for (const x of t.split(/[\n;]/)) if (x.trim()) tambah(x.trim(), f); return; } if (/data\/(duka|reaksi)\.ts$/.test(f) && /[~\n]/.test(t)) { for (const b of t.split('\n')) { const i = b.indexOf('|'); for (const x of (i >= 0 && i < 40 ? b.slice(i + 1) : b).split('~')) if (x.trim()) tambah(x.trim(), f); } return; } t = t.replace(/\s+/g, ' ').trim(); if (!/[a-zA-Z]{2}/.test(t.replace(/\{\w*\}/g, ''))) return; if (!out.has(t)) out.set(t, f); };
const teks = x => x.type === 'JSXText' ? x.value.replace(/\s*\n\s*/g, '') : null;
const pola = x => { if (x.type === 'Literal' && typeof x.value === 'string') return x.value; if (x.type === 'TemplateLiteral') return x.quasis.map(q => q.value.cooked).join('{}'); if (x.type === 'BinaryExpression' && x.operator === '+') { const a = pola(x.left), b = pola(x.right); return a === null && b === null ? null : (a ?? '{}') + (b ?? '{}'); } return null; };
for (const f of execSync('git ls-files src').toString().trim().split('\n').filter(f => /tsx?$/.test(f) && !LEWAT.test(f))) {
  const src = readFileSync(f, 'utf8'), r = parseSync(f, src, { lang: f.endsWith('x') ? 'tsx' : 'ts' }); const urai = /events\/harian\//.test(f);
  const go = (x, k, par) => {
    if (!x || typeof x !== 'object') return; if (Array.isArray(x)) { x.forEach(y => go(y, k, par)); return; } if (/^(Import|Export(All|Named.*Source))|^TS/.test(x.type ?? '') && x.type !== 'TSAsExpression' && x.type !== 'TSNonNullExpression' && x.type !== 'TSSatisfiesExpression') return;
    if (x.type === 'JSXAttribute' && /^(class|kind|type|id|key|name|d|viewBox|fill|stroke|inputMode|autocomplete|role|href|kelas|tone|lang|di)$/.test(x.name.name)) return;
    if (x.type === 'BinaryExpression' && /^[=!]==?$|^in$/.test(x.operator)) return;
    if (x.type === 'CallExpression' && /^(includes|startsWith|endsWith|test|has|use|usable|bump|closest|querySelector|getItem|setItem|addEventListener)$/.test(x.callee.property?.name ?? x.callee.name ?? '')) { go(x.callee.object, null, x); return; }
    if (x.type === 'Property') { if (x.computed) go(x.key, null, x); go(x.value, x.key.name ?? x.key.value, x); return; }
    if (x.type === 'JSXElement' || x.type === 'JSXFragment') {
      let b = ''; const tutup = () => { if (b) tambah(b, f); b = ''; }; for (const c of x.children) { const t = teks(c); if (t !== null) b += t; else if (c.type === 'JSXExpressionContainer') { const p = pola(c.expression); b += p ?? '{}'; } else tutup(); } tutup(); go(x.openingElement, null, x); for (const c of x.children) if (c.type !== 'JSXText') go(c, null, x); return; }
    const p = pola(x); if (p !== null) { if (!(urai && /;/.test(p))) tambah(p, f); if (x.type === 'TemplateLiteral') x.expressions.forEach(y => go(y, null, x)); if (x.type === 'BinaryExpression') { go(x.left, null, x); go(x.right, null, x); } return; }
    for (const i in x) if (i !== 'type' && i !== 'loc') go(x[i], i, x);
  }; go(r.program, null, null);
}
writeFileSync(process.argv[2], JSON.stringify([...out], null, 0)); const n = {}; for (const [t, f] of out) { n[f] ??= [0, 0]; n[f][0]++; n[f][1] += t.length; } console.log(out.size, [...out.keys()].join('').length); console.log(Object.entries(n).sort((a, b) => b[1][1] - a[1][1]).map(x => x.join(' ')).join(' | '));
