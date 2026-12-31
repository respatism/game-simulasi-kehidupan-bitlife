import type { Endorsement, Life } from '../core/types';
import { namaLokal } from './budaya';
import { act, apply, bump, log } from '../core/effects';
import { chance, clamp, gauss, int, money, pick, range, use } from '../core/util';

export const PATHS = { aktor: { name: 'Aktor', talent: 'akting', desc: 'Casting, sinetron, layar lebar' }, musisi: { name: 'Musisi', talent: 'musik', desc: 'Singel, album, tur' }, kreator: { name: 'Kreator konten', talent: 'bicara', desc: 'Video, siaran, komunitas' } } as const;
export interface Work { id: string; name: string; cost: number; pay: number; reach: number; min: number; casting?: number }
export const WORKS: Record<string, Work[]> = {
  aktor: [{ id: 'iklan', name: 'Iklan lokal', cost: 0, pay: 700, reach: 900, min: 0, casting: 0.1 }, { id: 'sinetron', name: 'Sinetron', cost: 0, pay: 9000, reach: 26000, min: 10, casting: 0.35 }, { id: 'film', name: 'Film layar lebar', cost: 0, pay: 60000, reach: 220000, min: 30, casting: 0.5 }, { id: 'global', name: 'Produksi internasional', cost: 0, pay: 220000, reach: 3000000, min: 65, casting: 0.65 }],
  musisi: [{ id: 'panggung', name: 'Manggung di kafe', cost: 0, pay: 350, reach: 400, min: 0 }, { id: 'singel', name: 'Rilis singel', cost: 900, pay: 2600, reach: 14000, min: 0 }, { id: 'album', name: 'Rekam album', cost: 14000, pay: 48000, reach: 160000, min: 20 }, { id: 'tur', name: 'Tur nasional', cost: 90000, pay: 170000, reach: 600000, min: 45 }],
  kreator: [{ id: 'video', name: 'Video pendek', cost: 0, pay: 120, reach: 1600, min: 0 }, { id: 'seri', name: 'Seri dokumenter', cost: 1500, pay: 5200, reach: 26000, min: 8 }, { id: 'live', name: 'Siaran maraton 24 jam', cost: 300, pay: 7000, reach: 60000, min: 20 }, { id: 'acara', name: 'Acara spesial studio', cost: 45000, pay: 95000, reach: 700000, min: 45 }],
};
const W1 = ['Senja', 'Rantau', 'Hujan', 'Rahasia', 'Kota', 'Janji', 'Bayang', 'Pulang', 'Ombak', 'Seribu'], W2 = ['Terakhir', 'di Lantai Dua', 'Tanpa Nama', 'Bulan Juli', 'yang Hilang', 'dan Kopi', 'Malam', 'Kedua', 'untuk Ibu', 'Merah'];
export function choosePath(s: Life, p: 'aktor' | 'musisi' | 'kreator') { return act(s, 'karier', undefined, () => { if (s.fame.path && s.fame.path !== p) s.fame.skill = Math.round(s.fame.skill * 0.6); s.fame.path = p; return { t: `Kamu menekuni jalur ${PATHS[p].name.toLowerCase()}.`, tone: 'good' as const }; }); }
export function practice(s: Life) { use(s, 'latihan'); return act(s, null, undefined, () => { apply(s, { skill: int(s, 4, 9) * (s.fame.path && PATHS[s.fame.path].talent === s.talent ? 1.6 : 1), stress: 3 }); return 'Kamu berlatih sampai gerakannya terasa alami.'; }); }
export function castOdds(s: Life, w: Work) { return w.casting === undefined ? 1 : clamp(0.95 - w.casting + (s.fame.skill - 40) / 110 + (s.stats.looks - 50) / 250 + (s.fame.image - 50) / 400, 0.04, 0.96); }
export function doWork(s: Life, w: Work) {
  use(s, 'karya'); const f = s.fame;
  return act(s, 'karier', undefined, () => {
    if (!chance(s, castOdds(s, w))) { apply(s, { happiness: -5, skill: 1 }); return { t: `Kamu gagal casting untuk ${w.name.toLowerCase()}.`, tone: 'bad' as const }; }
    const q = clamp(f.skill * 0.62 + (PATHS[f.path!].talent === s.talent ? 20 : 0) + s.stats.looks * 0.08 + 14 + gauss(s) * 13); const mul = Math.pow(q / 50, 2);
    const inc = w.pay * mul * (0.7 + f.fame / 70); s.cash += inc - w.cost;
    const gain = Math.round((w.reach * mul + f.fans * (q - 45) / 260) * range(s, 0.6, 1.4)); f.fans = Math.max(0, f.fans + gain);
    apply(s, { fame: clamp((q - 38) / 7 + (w.min / 14), -3, 14) * (f.fame > 75 ? 0.5 : 1), skill: 2, stress: 5, happiness: q > 60 ? 7 : -2 });
    const title = `${pick(s, W1)} ${pick(s, W2)}`; f.works.push({ title, kind: w.name, year: s.year, quality: Math.round(q), income: Math.round(inc) }); bump(s, 'karya'); if (q > 85) bump(s, 'mahakarya');
    return { t: `${w.name} "${title}" ${q > 85 ? 'dipuji sebagai mahakarya' : q > 65 ? 'disambut hangat' : q > 42 ? 'lewat tanpa banyak jejak' : 'jadi bahan olok-olok'}. Pendapatan ${money(s, inc)}.`, tone: q > 65 ? 'big' as const : q > 42 ? 'neutral' as const : 'bad' as const };
  });
}
const BRANDS = ['Teh Pucuk Dewa', 'Sabun Kinclong', 'Batik Lestari', 'Ponsel Zigi', 'Mi Goreng Komet', 'Maskapai Cendrawasih'], RISKY = ['Judi Untung88', 'Pelangsing Kilat', 'Investasi Pasti Cuan'];
export function offers(s: Life) {
  const f = s.fame; f.offers = []; if (f.fame < 15) return; const n = int(s, 0, f.manager ? 3 : 2);
  for (let i = 0; i < n; i++) { const risky = chance(s, 0.28); f.offers.push({ brand: risky ? pick(s, RISKY) : namaLokal(s, pick(s, ['Teh', 'Sabun', 'Busana', 'Ponsel', 'Mi instan', 'Maskapai']), BRANDS), pay: Math.round(Math.pow(f.fame, 2.1) * (0.4 + f.image / 100) * (risky ? 2.4 : 1) * range(s, 0.8, 2)), years: int(s, 1, 3), risky }); }
}
export function takeDeal(s: Life, o: Endorsement) { return act(s, 'karier', undefined, () => { s.fame.offers = s.fame.offers.filter(x => x !== o); s.fame.deals.push(o); bump(s, 'iklan'); apply(s, { image: o.risky ? -12 : 1, karma: o.risky ? -6 : 0 }); return { t: `Kontrak ${o.years} tahun dengan ${o.brand}: ${money(s, o.pay)} per tahun.`, tone: 'good' as const }; }); }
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
  f.deals = f.deals.filter(d => d.years > 0); const roy = f.works.filter(w => w.quality > 60).reduce((a, w) => a + w.income * 0.06 * Math.pow(0.88, s.year - w.year), 0); if (roy > 10) L.push(['Royalti karya', roy]);
  offers(s); return L;
}
