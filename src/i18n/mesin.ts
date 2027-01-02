/**
 * Mesin terjemah saat tampil. State, simpanan, dan catatan hidup tetap berbahasa Indonesia; teks baru diterjemahkan ketika digambar,
 * jadi mengganti bahasa berlaku seketika, termasuk untuk catatan lama. Kunci kamus adalah kalimat Indonesia, boleh berlubang: "Usia {1}".
 */
export type Bhs = 'id' | 'en' | 'zh' | 'es' | 'ar' | 'hi' | 'fr' | 'pt' | 'ru' | 'ja' | 'de' | 'ko';
/** n = jumlah huruf yang benar-benar dikenali kamus; dipakai untuk memilih hasil terbaik. */
interface Hasil { t: string; n: number }
interface Pola { k: string; v: string; kait: string; huruf: number; nama: string[]; re?: RegExp }
/** Nama orang atau kota yang kebetulan juga kata biasa; di dalam kalimat dibiarkan apa adanya. */
const NAMA = new Set(['Bagus', 'Bunga', 'Gunting', 'Kaya', 'Lima']);
const LUBANG = /(\{\$?\w+\})/; const ESC = /[.*+?^${}()|[\]\\]/g;
const hitung = (s: string) => { let n = 0; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); if ((c > 64 && c < 91) || (c > 96 && c < 123) || c > 191) n++; } return n; };
const kecil = (s: string) => s.charAt(0).toLowerCase() + s.slice(1), besar = (s: string) => s.replace(/^(["“«¿¡(]*)(.)/u, (_, a, b) => a + b.toUpperCase());
const SATUAN: Record<string, number> = { ribu: 1e3, juta: 1e6, miliar: 1e9, triliun: 1e12, kuadriliun: 1e15 };
const ANGKA = /(\d{1,3}(?:\.\d{3})+(?!\d)|\d+)(,\d+)?(?: (ribu|juta|miliar|triliun|kuadriliun)\b)?/g;
const LOKAL: Record<Bhs, string> = { id: 'id-ID', en: 'en-US', zh: 'zh-CN', es: 'es-ES', ar: 'ar-u-nu-latn', hi: 'hi-IN-u-nu-latn', fr: 'fr-FR', pt: 'pt-BR', ru: 'ru-RU', ja: 'ja-JP', de: 'de-DE', ko: 'ko-KR' };
/** kalimat dengan "1 years" dan sejenisnya */
const TUNGGAL: [RegExp, string][] = [[/(^|[^\d.,])1 (year|month|week|day|hour|time|point|friend|child|promotion|degree|fan|work|slot|sentence|conviction|marriage|employee|customer|order|branch|certificate|mission|star|point|unit|person|review|client|trophy|escape|award)(?:s|es)\b/g, '$11 $2'], [/(^|[^\d.,])1 (?:children)\b/g, '$11 child'], [/(^|[^\d.,])1 (?:people)\b/g, '$11 person']];

export function buatMesin(kunci: readonly string[], nilai: readonly string[], bhs: Bhs) {
  const pas = new Map<string, string>(), longgar = new Map<string, [string, string]>(), pola: Pola[] = [];
  kunci.forEach((k, i) => {
    let v = nilai[i]; if (!v) return; if (!LUBANG.test(k)) { pas.set(k, v); const l = k.toLowerCase(); if (!longgar.has(l)) longgar.set(l, [k, v]); return; }
    // lubang yang berderet ("{4} {5}") dijadikan satu: batas di antaranya tidak bisa ditebak dari teks jadi
    for (const d of k.match(/\{\w+\}(?:\s*\{\w+\})+/g) ?? []) if (!d.includes('{n}') && v.includes(d)) { const x = d.slice(0, d.indexOf('}') + 1); k = k.replace(d, x); v = v.replace(d, x); }
    // pelengkap di awal atau akhir kalimat boleh kosong: "Kamu selesai dalam satu sore. {pusaka}"
    for (const r of [/(?<=[.!?"]) \{\w+\}$/, /^\{\w+\} (?=[A-Z])/]) { const l = k.replace(r, ''), w = v.replace(r, ''); if (l !== k && w !== v && !LUBANG.test(l) && !LUBANG.test(w) && hitung(l) > 9) pas.set(l, w); }
    const a = k.split(LUBANG), tetap = a.filter((_, j) => j % 2 === 0); const huruf = hitung(tetap.join('')); if (!huruf) return;
    pola.push({ k, v, huruf, nama: a.filter((_, j) => j % 2 === 1), kait: tetap.reduce((x, y) => (y.length > x.length ? y : x)).toLowerCase() });
  });
  pola.sort((x, y) => y.huruf - x.huruf);
  const L = LOKAL[bhs], biasa = new Intl.NumberFormat(L, { maximumFractionDigits: 2 }), ringkas = new Intl.NumberFormat(L, { notation: 'compact', maximumSignificantDigits: 3 });
  const angka = (s: string): Hasil => { let n = 0; return { t: s.replace(ANGKA, (m, a: string, b: string | undefined, u: string | undefined) => { if (!b && !u && !a.includes('.')) return m; const v = +(a.replace(/\./g, '') + (b ? b.replace(',', '.') : '')); if (u) { n += u.length; return ringkas.format(v * SATUAN[u]); } return biasa.format(v); }), n }; };
  const rapat = bhs === 'zh' || bhs === 'ja'; const sela = (a: string, b: string) => a + (rapat && /[。！？」”]$/.test(a) ? '' : ' ') + b;
  /** Samakan huruf awal dengan pemakaiannya: kata di tengah kalimat tidak berhuruf besar. */
  const sesuai = (s: string, k: string, v: string) => { const a = s.charAt(0), b = k.charAt(0); if (a === b) return v; if (a === b.toLowerCase()) return bhs === 'de' || /^.[\p{Lu}\d]/u.test(v) ? v : kecil(v); return besar(v); };
  /** hasil beserta kedalaman saat dihitung: hasil dari telusur yang dangkal batasnya tidak dipakai ulang di tingkat atas */
  const memo = new Map<string, Hasil & { d: number }>();
  function kata(s: string): Hasil | null {
    const p = pas.get(s); if (p !== undefined) return { t: p, n: hitung(s) }; const l = longgar.get(s.toLowerCase()); return l ? { t: sesuai(s, l[0], l[1]), n: hitung(s) } : null;
  }
  function isi(p: Pola, s: string, dalam: number): Hasil | null {
    p.re ??= (() => { const ada: string[] = []; return new RegExp('^' + p.k.split(LUBANG).map((x, j) => { if (j % 2 === 0) return x.replace(ESC, '\\$&'); const u = ada.indexOf(x); if (u >= 0) return `\\${u + 1}`; ada.push(x); return '(.*?)'; }).join('') + '$', 'isu'); })();
    const m = p.re.exec(s); if (!m) return null; const nama = [...new Set(p.nama)]; let n = p.huruf; const ganti: Record<string, string> = {};
    for (let i = 0; i < nama.length; i++) { const c = m[i + 1]; if ((nama[i] === '{n}' && !c.includes(',')) || NAMA.has(c)) { ganti[nama[i]] = c; continue; } const a = /^\s*/.exec(c)![0], z = /\s*$/.exec(c)![0], r = c.trim() ? cari(c.trim(), dalam + 1) : { t: '', n: 0 }; n += r.n; ganti[nama[i]] = c.trim() ? a + r.t + z : c; }
    let t = p.v.replace(/\{\$?\w+\}/g, x => ganti[x] ?? ''); if (p.k.charAt(0) !== '{') t = sesuai(s, p.k, t); else if (/^\p{Lu}/u.test(s)) t = besar(t);
    return { t, n };
  }
  function utuh(s: string, dalam: number): Hasil {
    const total = hitung(s); const k = kata(s); if (k) return k; let b = angka(s); if (b.n >= total) return b;
    const e = /^(["“'(]*)(.*?)([.!?…:;,)"”']*)$/su.exec(s); if (e && (e[1] || e[3])) { const r = e[2] && kata(e[2]); if (r) return { t: e[1] + r.t + (rapat && e[3] === '.' ? '。' : e[3]), n: r.n }; if (!e[3]) { const q = kata(s + '.'); if (q) return { t: q.t.replace(/[.。।]$/, ''), n: q.n }; } } else { const q = kata(s + '.'); if (q) return { t: q.t.replace(/[.。।]$/, ''), n: q.n }; }
    if (dalam > 6) return b; const l = s.toLowerCase(); let coba = 0;
    for (const p of pola) { if (p.huruf > total || !l.includes(p.kait)) continue; if (b.n >= total || (coba > 14 && b.n >= p.huruf * 2)) break; const r = isi(p, s, dalam); if (!r) continue; coba++; if (r.n > b.n) b = r; }
    return b;
  }
  function cari(s: string, dalam: number): Hasil {
    const m = memo.get(s); if (m && m.d <= dalam) return m; const total = hitung(s); let b = utuh(s, dalam);
    if (b.n < total && dalam < 6) {
      const K = s.split(/(?<=[.!?…]["”’)]?)\s+/);
      if (K.length > 1 && K.length < 40) { // gabungan kalimat terbaik
        const D: (Hasil | null)[] = [{ t: '', n: 0 }];
        for (let j = 1; j <= K.length; j++) { D[j] = null; for (let i = Math.max(0, j - 5); i < j; i++) { if (i === 0 && j === K.length) continue; const r = utuh(K.slice(i, j).join(' '), dalam + 1), a = D[i]!; if (!D[j] || a.n + r.n > D[j]!.n) D[j] = { t: a.t ? sela(a.t, r.t) : r.t, n: a.n + r.n }; } }
        if (D[K.length]!.n > b.n) b = D[K.length]!;
      }
      for (const x of [' → ', ' · ', ': ', '; ', ', ', ' (', ' dan ', ' +', ' −']) { if (b.n >= total) break; const i = s.indexOf(x); if (i <= 0) continue; for (const q of new Set([i, s.lastIndexOf(x)])) { const a = cari(s.slice(0, q), dalam + 1), z = cari(s.slice(q + x.length), dalam + 1), y = x === ' dan ' ? kata('dan') : null; if (a.n + z.n > b.n) b = { t: a.t + (y ? ` ${y.t} ` : x) + z.t, n: a.n + z.n }; } }
    }
    if (b.n < total) { const m = /^([+−-]?\d[\d.,]*%?) (?!ribu|juta|miliar|triliun)(\D.*)$/s.exec(s) ?? /^(\D+) (\S*\d\S*(?: (?:ribu|juta|miliar|triliun|kuadriliun))?)$/s.exec(s); if (m) { const x = cari(m[1], dalam + 1), y = cari(m[2], dalam + 1); if (x.n + y.n > b.n) b = { t: `${x.t} ${y.t}`, n: x.n + y.n }; } }
    if (memo.size > 6000) memo.clear(); memo.set(s, { ...b, d: b.n >= total ? 0 : dalam }); return b;
  }
  const akhir = new Map<string, string>();
  const tr = (s: string): string => {
    if (!/[A-Za-z]{2}|\d[.,]\d/.test(s)) return s; const a = akhir.get(s); if (a !== undefined) return a;
    const p = s.replace(/\s+/g, ' '), i = p.trim(); let t = cari(i, 0).t; if (bhs === 'en') { if (t.includes('1 ')) for (const [r, g] of TUNGGAL) t = t.replace(r, g); t = t.replace(/\b([Aa])n? (?:an? )?(?=([\w]+))/g, (m, a: string, w: string) => (m.length > 3 && !/ an? $/.test(m) ? m : `${a}${/^(?:[aeio]|u(?!ni|se|su|k |ti|rol))/i.test(w) && !/^(?:one|eu)/i.test(w) ? 'n' : ''} `)); }
    if (bhs === 'ar') t = t.replace(/[+−][^\s\u2069]*\d[^\s\u2069]*/g, '\u2066$&\u2069'); // tanda plus dan minus tetap di depan angkanya
    t = (p.startsWith(' ') ? ' ' : '') + t + (p.endsWith(' ') ? ' ' : ''); if (akhir.size > 6000) akhir.clear(); akhir.set(s, t); return t;
  };
  return { tr, /** bagian huruf yang dikenali, 0 sampai 1 */ nilai: (s: string) => { const i = s.replace(/\s+/g, ' ').trim(); return cari(i, 0).n / (hitung(i) || 1); } };
}
