// Merakit kamus: node scripts/i18n/rakit.mjs <folder hasil mesin>  → src/i18n/kamus/{kunci,en,…}.json
// Urutan prioritas tiap bahasa: label tulisan tangan (label.tsv) → terjemahan mesin → kamus sebelumnya (bila Inggrisnya tidak berubah) → naskah Inggris.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs'; import { muat } from './periksa.mjs';
/** Kebiasaan kecil mesin yang aman dibetulkan otomatis: tanda tanya siluman di Spanyol dan huruf awal kata lepas. */
const rapi = (b, e, v) => {
  if (b === 'es') { if (!e.includes('?')) v = v.replace(/¿/g, ''); if (!e.includes('!')) v = v.replace(/¡/g, ''); } if (b === 'de') v = v.replace(/^In: /, ''); if (!e.includes(':')) v = v.replace(/^(Categoría|Categoria|Catégorie|Kategorie|Категория|تصنيف|分类|カテゴリ|분류|श्रेणी) ?[:：] ?/, ''); v = v.replace(/\uFFFD+/g, ''); if (b === 'zh') v = v.replace(/(?<=[\u4e00-\u9fff}”"])([,:;?!]) ?|([,:;?!]) ?(?=[\u4e00-\u9fff])/g, (_, x, y) => ({ ',': '，', ':': '：', ';': '；', '?': '？', '!': '！' })[x ?? y]); const a = e[0], c = v[0];
  if (/[a-z]/.test(a) && b !== 'de' && /^\p{Lu}\p{Ll}/u.test(v) && !/[.!?]$/.test(e)) return c.toLowerCase() + v.slice(1); return /[A-Z]/.test(a) ? c.toUpperCase() + v.slice(1) : v;
};
const mt = process.argv[2], K = 'src/i18n/kamus/'; mkdirSync(K, { recursive: true });
const { P, salah } = muat(JSON.parse(readFileSync('scripts/i18n/kerja.json', 'utf8')), true); if (salah) throw new Error(`${salah} baris Inggris salah lubang`);
const baca = n => (existsSync(`${K}${n}.json`) ? JSON.parse(readFileSync(`${K}${n}.json`, 'utf8')) : []); const kLama = baca('kunci'), eLama = baca('en');
const kunci = [...P.keys()], lama = {}, tulis = (n, a) => writeFileSync(`${K}${n}.json`, JSON.stringify(a)); for (const b of readFileSync('scripts/i18n/label.tsv', 'utf8').split('\n')[0].split('|').slice(1)) { const v = baca(b); lama[b] = new Map(kLama.map((k, i) => [k, v[i]]).filter(([k, x], i) => x !== undefined && x !== eLama[i] && P.get(k) === eLama[i])); }
// nama negara memakai data resmi Intl, bukan terjemahan mesin
const NEG = 'id my sg jp kr kp in us gb nl br ph th vn cn au sa tr eg ng ke fr de it mx ar es gr se ru ca pe ma za nz ir'.split(' '), nmEn = new Intl.DisplayNames('en', { type: 'region' }), negara = new Map(NEG.map(k => [nmEn.of(k.toUpperCase()), k.toUpperCase()]));
tulis('kunci', kunci); tulis('en', [...P.values()]);
const T = readFileSync('scripts/i18n/label.tsv', 'utf8').trim().split('\n').map(x => x.split('|')), kol = T[0];
for (const [i, b] of kol.entries()) if (i) {
  const f = `${mt}/${b}.json`, M = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {}, L = new Map(T.slice(1).map(r => [r[0], r[i]])), nama = new Intl.DisplayNames(b === 'zh' ? 'zh-Hans' : b, { type: 'region' }); let n = 0;
  tulis(b, kunci.map(k => { const e = P.get(k), m = M[e] ?? lama[b].get(k), v = L.get(e) ?? (negara.has(e) ? nama.of(negara.get(e)) : undefined) ?? (m && rapi(b, e, m)); if (v === undefined && e !== k) n++; return v ?? e; })); console.log(b, 'tanpa terjemahan:', n);
}
