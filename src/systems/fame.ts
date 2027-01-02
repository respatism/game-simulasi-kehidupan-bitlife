import type { Endorsement, JalurPanggung, Life } from '../core/types';
import { namaLokal } from './budaya';
import { act, apply, bump, log } from '../core/effects';
import { cap, chance, clamp, gauss, int, money, pick, range, sample, use } from '../core/util';
import { arus, GENRE, KRITIK, MEDIA, PIALA, POSTING } from '../data/karier';
import { loreToken } from '../data/lore';
import { tokohBaru } from './riwayat';

export const PATHS = { aktor: { name: 'Aktor', talent: 'akting', desc: 'Casting, sinetron, layar lebar' }, musisi: { name: 'Musisi', talent: 'musik', desc: 'Singel, album, tur' }, kreator: { name: 'Kreator konten', talent: 'bicara', desc: 'Video, siaran, komunitas' }, komika: { name: 'Komika', talent: 'bicara', desc: 'Panggung kecil, tawa besar' }, penulis: { name: 'Penulis', talent: '', desc: 'Novel, adaptasi, temu pembaca' } } as const;
export interface Work { id: string; name: string; cost: number; pay: number; reach: number; min: number; casting?: number }
export const WORKS: Record<string, Work[]> = {
  aktor: [{ id: 'iklan', name: 'Iklan lokal', cost: 0, pay: 700, reach: 900, min: 0, casting: 0.1 }, { id: 'sinetron', name: 'Sinetron', cost: 0, pay: 9000, reach: 26000, min: 10, casting: 0.35 }, { id: 'film', name: 'Film layar lebar', cost: 0, pay: 60000, reach: 220000, min: 30, casting: 0.5 }, { id: 'global', name: 'Produksi internasional', cost: 0, pay: 220000, reach: 3000000, min: 65, casting: 0.65 }],
  musisi: [{ id: 'panggung', name: 'Manggung di kafe', cost: 0, pay: 350, reach: 400, min: 0 }, { id: 'singel', name: 'Rilis singel', cost: 900, pay: 2600, reach: 14000, min: 0 }, { id: 'album', name: 'Rekam album', cost: 14000, pay: 48000, reach: 160000, min: 20 }, { id: 'tur', name: 'Tur nasional', cost: 90000, pay: 170000, reach: 600000, min: 45 }],
  kreator: [{ id: 'video', name: 'Video pendek', cost: 0, pay: 120, reach: 1600, min: 0 }, { id: 'seri', name: 'Seri dokumenter', cost: 1500, pay: 5200, reach: 26000, min: 8 }, { id: 'live', name: 'Siaran maraton 24 jam', cost: 300, pay: 7000, reach: 60000, min: 20 }, { id: 'acara', name: 'Acara spesial studio', cost: 45000, pay: 95000, reach: 700000, min: 45 }],
  komika: [{ id: 'open', name: 'Panggung terbuka', cost: 0, pay: 150, reach: 700, min: 0 }, { id: 'pembuka', name: 'Komika pembuka', cost: 0, pay: 2200, reach: 12000, min: 6 }, { id: 'spesial', name: 'Pertunjukan tunggal', cost: 9000, pay: 36000, reach: 140000, min: 20 }, { id: 'keliling', name: 'Tur komedi', cost: 60000, pay: 130000, reach: 620000, min: 45 }],
  penulis: [{ id: 'cerpen', name: 'Cerita pendek', cost: 0, pay: 250, reach: 900, min: 0 }, { id: 'novel', name: 'Novel', cost: 600, pay: 7000, reach: 30000, min: 4 }, { id: 'serial', name: 'Seri buku', cost: 6000, pay: 52000, reach: 190000, min: 22 }, { id: 'adaptasi', name: 'Adaptasi layar lebar', cost: 30000, pay: 150000, reach: 900000, min: 48 }],
};
const W1 = ['Senja', 'Rantau', 'Hujan', 'Rahasia', 'Kota', 'Janji', 'Bayang', 'Pulang', 'Ombak', 'Seribu'], W2 = ['Terakhir', 'di Lantai Dua', 'Tanpa Nama', 'Bulan Juli', 'yang Hilang', 'dan Kopi', 'Malam', 'Kedua', 'untuk Ibu', 'Merah'];
export function choosePath(s: Life, p: JalurPanggung) { return act(s, 'karier', undefined, () => { if (s.fame.path && s.fame.path !== p) s.fame.skill = Math.round(s.fame.skill * 0.6); s.fame.path = p; return { t: `Kamu menekuni jalur ${PATHS[p].name.toLowerCase()}.`, tone: 'good' as const }; }); }
export function practice(s: Life) { use(s, 'latihan'); return act(s, null, undefined, () => { apply(s, { skill: int(s, 4, 9) * (s.fame.path && PATHS[s.fame.path].talent === s.talent ? 1.6 : 1), stress: 3 }); return 'Kamu berlatih sampai gerakannya terasa alami.'; }); }
export function castOdds(s: Life, w: Work) { return w.casting === undefined ? 1 : clamp(0.95 - w.casting + (s.fame.skill - 40) / 110 + (s.stats.looks - 50) / 250 + (s.fame.image - 50) / 400, 0.04, 0.96); }
/** Genre tiap jalur; musik rakyat mengikuti negara tempat tinggal. */
export const genreJalur = (s: Life, p: JalurPanggung) => GENRE[p].map(g => (g === 'Dangdut' ? cap(loreToken(s, 'musik') ?? g) : g));
export const arusGenre = (s: Life, g: string) => arus(s, 'genre:' + s.fame.path + g, 5);
/** Perkiraan mutu karya sebelum unsur keberuntungan. */
export const kiraMutu = (s: Life, g: string, usaha: number) => { const f = s.fame; return clamp(f.skill * 0.62 + (PATHS[f.path!].talent === s.talent ? 20 : 0) + s.stats.looks * 0.08 + 14 + arusGenre(s, g) * 5 + Math.min(8, (f.genre[g] ?? 0) * 1.6) + [-9, 0, 9][usaha]); };
export const biayaKarya = (w: Work, usaha: number) => Math.round(w.cost * [0.6, 1, 1.4][usaha]);
export function doWork(s: Life, w: Work, x: { genre?: string; usaha?: number; judul?: string } = {}) {
  use(s, 'karya'); const f = s.fame;
  return act(s, 'karier', undefined, () => {
    if (!chance(s, castOdds(s, w))) { apply(s, { happiness: -5, skill: 1 }); return { t: `Kamu gagal casting untuk ${w.name.toLowerCase()}.`, tone: 'bad' as const }; }
    const usaha = x.usaha ?? 1, genre = x.genre ?? pick(s, genreJalur(s, f.path!)); const q = clamp(kiraMutu(s, genre, usaha) + gauss(s) * 13); f.genre[genre] = (f.genre[genre] ?? 0) + 1; const mul = Math.pow(q / 50, 2);
    const inc = w.pay * mul * (0.7 + f.fame / 70); s.cash = Math.max(0, s.cash + inc - biayaKarya(w, usaha));
    const gain = Math.round((w.reach * mul + f.fans * (q - 45) / 260) * range(s, 0.6, 1.4)); f.fans = Math.max(0, f.fans + gain);
    apply(s, { fame: clamp((q - 38) / 7 + (w.min / 14), -3, 14) * (f.fame > 75 ? 0.5 : 1), skill: 2, stress: [2, 5, 12][usaha], happiness: q > 60 ? 7 : -2 });
    const title = x.judul?.trim().slice(0, 32) || `${pick(s, W1)} ${pick(s, W2)}`; const ulas = sample(s, MEDIA, 3).map(m => `${m}: "${pick(s, KRITIK[clamp(Math.floor((q + gauss(s) * 9) / 25), 0, 3)])}"`);
    f.works.push({ title, kind: w.name, year: s.year, quality: Math.round(q), income: Math.round(inc), genre, ulas }); for (const k of f.works.slice(0, -6)) delete k.ulas; bump(s, 'karya'); if (q > 85) bump(s, 'mahakarya');
    return { t: `${w.name} "${title}" ${q > 85 ? 'dipuji sebagai mahakarya' : q > 65 ? 'disambut hangat' : q > 42 ? 'lewat tanpa banyak jejak' : 'jadi bahan olok-olok'}. Pendapatan ${money(s, inc)}.`, tone: q > 65 ? 'big' as const : q > 42 ? 'neutral' as const : 'bad' as const };
  });
}
const BRANDS = ['Teh Pucuk Dewa', 'Sabun Kinclong', 'Batik Lestari', 'Ponsel Zigi', 'Mi Goreng Komet', 'Maskapai Cendrawasih'], RISKY = ['Judi Untung88', 'Pelangsing Kilat', 'Investasi Pasti Cuan'];
export function offers(s: Life) {
  const f = s.fame; f.offers = []; if (f.fame < 15) return; const n = int(s, 0, f.manager ? 3 : 2);
  for (let i = 0; i < n; i++) { const risky = chance(s, 0.28); f.offers.push({ brand: risky ? pick(s, RISKY) : namaLokal(s, pick(s, ['Teh', 'Sabun', 'Busana', 'Ponsel', 'Mi instan', 'Maskapai']), BRANDS), pay: Math.round(Math.pow(f.fame, 2.1) * (0.4 + f.image / 100) * (risky ? 2.4 : 1) * range(s, 0.8, 2)), years: int(s, 1, 3), risky }); }
}
export function takeDeal(s: Life, o: Endorsement) { return act(s, 'karier', undefined, () => { s.fame.offers = s.fame.offers.filter(x => x !== o); s.fame.deals.push(o); bump(s, 'iklan'); apply(s, { image: o.risky ? -12 : 1, karma: o.risky ? -6 : 0 }); return { t: `Kontrak ${o.years} tahun dengan ${o.brand}: ${money(s, o.pay)} per tahun.`, tone: 'good' as const }; }); }
export function posting(s: Life) { use(s, 'posting'); return act(s, null, undefined, () => { const [t, tone, fans, image, fame] = pick(s, POSTING); apply(s, { fans, image, fame: s.fame.fame < 60 ? fame : 0, happiness: tone === 'bad' ? -3 : 1 }); s.fame.fans += int(s, 5, 60); return { t, tone: tone as 'good' }; }); }
export function jumpaFans(s: Life) { use(s, 'jumpa'); return act(s, null, undefined, () => { apply(s, { fans: 0.05, image: 5, happiness: 6, stress: 4, cash: -400 }); return { t: pick(s, [`Seorang anak memberimu gambar wajahmu. Hidungnya besar sekali. Kamu membingkainya.`, `Antreannya mengular tiga blok, dan kamu menyalami semuanya.`, `Seorang nenek bilang karyamu menemaninya di rumah sakit.`]), tone: 'good' as const }; }); }
export function saingan(s: Life, k: 'sapa' | 'kolab' | 'sindir') {
  use(s, 'saing'); const r = s.fame.saing!, n = r.name.split(' ')[0], g = (x: number) => { r.dekat = clamp(r.dekat + x); }; return act(s, k === 'sapa' ? null : 'karier', undefined, () => {
    if (k === 'sapa') { g(int(s, 9, 16)); return { t: `Kamu mengirim bunga ke pertunjukan ${n}. Ia membalas dengan stiker jempol, lalu sebuah pesan panjang.`, tone: 'good' as const }; }
    if (k === 'kolab') { g(8); const up = clamp(r.fame / 14, 2, 7); apply(s, { fame: up, fans: 0.09, skill: 3, image: 4, stress: 4, happiness: 7 }); bump(s, 'kolab'); return { t: `Kolaborasimu dengan ${r.name} membuat kedua kubu penggemar akur, setidaknya seminggu.`, tone: 'big' as const }; }
    g(-22); const ok = chance(s, 0.55); apply(s, { fame: ok ? 5 : 2, image: ok ? -4 : -12, fans: ok ? 0.05 : -0.04 }); if (ok) r.fame = clamp(r.fame - 4); return ok ? { t: `Satu kalimatmu soal ${n} jadi stiker nasional.`, tone: 'good' as const } : { t: `${n} menjawab sindiranmu dengan tenang, dan semua orang memihaknya.`, tone: 'bad' as const };
  });
}
export function mundur(s: Life) { return act(s, 'karier', undefined, () => { s.fame.path = null; apply(s, { stress: -18, happiness: 4 }); return { t: 'Kamu turun dari panggung. Lampunya padam pelan, dan telingamu akhirnya tenang.', tone: 'big' as const }; }); }
export function publicity(s: Life, k: 'wawancara' | 'amal' | 'sensasi' | 'pr') {
  use(s, 'pub:' + k);
  return act(s, null, undefined, () => {
    if (k === 'wawancara') { const ok = chance(s, 0.7 + (s.talent === 'bicara' ? 0.2 : 0)); apply(s, ok ? { fame: 3, image: 4 } : { image: -9, fame: 2 }); return ok ? 'Wawancaramu jujur dan menghibur.' : 'Satu kalimatmu dipotong media dan jadi viral.'; }
    if (k === 'amal') { apply(s, { cash: -5000, image: 10, karma: 6 }); return 'Kamu menggelar acara amal untuk panti asuhan.'; }
    if (k === 'sensasi') { apply(s, { fame: int(s, 4, 9), image: -int(s, 7, 15), fans: 0.08 }); return 'Drama rekayasamu mendominasi berita tiga hari.'; }
    apply(s, { cash: -12000, image: int(s, 12, 22) }); return 'Tim humas membersihkan citramu.';
  });
}
export function fameYear(s: Life): [string, number][] {
  const f = s.fame; const L: [string, number][] = []; if (f.fame <= 0.5 && !f.path) return L;
  f.fame = clamp(f.fame * (s.used.karya ? 0.985 : 0.93) - (f.fame > 60 ? 0.6 : 0)); f.fans = Math.round(f.fans * (s.used.karya ? 1.02 : 0.92)); f.image = clamp(f.image + (60 - f.image) * 0.08);
  for (const d of f.deals) { L.push([`Kontrak ${d.brand}`, d.pay]); d.years--; if (d.risky && chance(s, 0.25)) { d.years = 0; f.scandals++; apply(s, { image: -18, fame: 2 }); log(s, 'karier', `${d.brand} tersandung kasus hukum dan namamu ikut terseret.`, 'bad'); } }
  f.tren = [...f.tren, f.fans].slice(-30);
  if (f.path && f.fame > 7 && !f.saing) { f.saing = { ...tokohBaru(s, Math.max(16, s.age - 6), Math.max(18, s.age + 8)), fame: clamp(f.fame + int(s, 2, 14)), dekat: int(s, 25, 50) }; log(s, 'karier', `Media mulai membandingkanmu dengan ${f.saing.name}.`); }
  if (f.saing) { f.saing.age++; f.saing.fame = clamp(f.saing.fame + (f.fame - f.saing.fame) * 0.12 + gauss(s) * 5); }
  const calon = f.path ? f.works.filter(w => w.year === s.year - 1 && w.quality >= 68).sort((a, b) => b.quality - a.quality)[0] : undefined;
  if (calon && f.fame > 12) { const P = pick(s, PIALA[f.path!]); if (chance(s, clamp((calon.quality - 60) / 75 * (0.5 + f.image / 140), 0.05, 0.6))) { f.piala.push({ t: P, judul: calon.title, year: s.year }); bump(s, 'piala'); apply(s, { fame: 7, image: 5, happiness: 12 }); log(s, 'karier', `"${calon.title}" membawamu meraih piala ${P}!`, 'big'); } else log(s, 'karier', `"${calon.title}" masuk nominasi ${P}. Pialanya jatuh ke ${f.saing && chance(s, 0.5) ? f.saing.name : 'orang lain'}.`); }
  f.deals = f.deals.filter(d => d.years > 0); const roy = f.works.filter(w => w.quality > 60).reduce((a, w) => a + w.income * 0.06 * Math.pow(0.88, s.year - w.year), 0); if (roy > 10) L.push(['Royalti karya', roy]);
  offers(s); return L;
}
