import type { Fx, Life } from '../core/types';
import { act, apply, bump, log } from '../core/effects';
import { chance, pick, use } from '../core/util';
import { LORE, lore } from '../data/lore';
import { etnisDari } from '../data/etnis';

const scale = (f: Fx, m: number): Fx => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, typeof v === 'number' ? v * m : v]));
/** Kearifan lokal membentuk warganya pelan-pelan; hari raya datang sesekali. */
export function budayaYear(s: Life) {
  if (s.crime.prison || s.age < 4) return; const l = lore(s);
  apply(s, scale(l.nilai[2], 0.25));
  if (s.age >= (s.cooldown.rayakan ?? 0) && chance(s, 0.22)) { s.cooldown.rayakan = s.age + 7; apply(s, { happiness: 3, family: 2 }); log(s, 'umum', `${l.rayakan[0]}. ${l.rayakan[1]}`, 'good'); }
}
/** Jalani tradisi negara `co`: negara tempat tinggal, atau negara asal bagi perantau. */
export function jalani(s: Life, co: string) {
  use(s, 'budaya:' + co); const l = LORE[co]; const [nama, , hasil, fx] = l.tradisi;
  return act(s, 'umum', undefined, () => { const baru = !s.count['budaya:' + co]; bump(s, 'budaya:' + co); if (baru) bump(s, 'budaya'); apply(s, fx); apply(s, l.nilai[2]); return { t: `${nama}. ${hasil}`, tone: baru ? 'big' as const : 'good' as const }; });
}
/** Jalani tradisi keluarga. Hasilnya sama untuk semua etnis; yang berbeda hanya kisahnya. */
export function jalaniAkar(s: Life) {
  use(s, 'akar');
  return act(s, 'umum', undefined, () => { const a = etnisDari(s.etnis)!; const baru = !s.count.akar; bump(s, 'akar'); apply(s, { happiness: 8, family: 6, stress: -6, karma: 2 }); return { t: `${a.tradisi[0]}. ${a.tradisi[2]}`, tone: baru ? 'big' as const : 'good' as const }; });
}
export function kuliner(s: Life) {
  use(s, 'kuliner'); const l = lore(s);
  return act(s, null, undefined, () => { apply(s, { cash: -15, happiness: 4, stress: -3, family: 1 }); return pick(s, [`Sepiring ${l.makan} dan segelas ${l.minum}. Hari ini selesai dengan baik.`, `Kamu membawa pulang ${l.jajan} untuk seisi rumah.`, `${l.makan[0].toUpperCase() + l.makan.slice(1)} langganan keluargamu masih seenak dulu.`]); });
}
const POLA: Record<string, string> = { kurir: '# Ekspres', ritel: 'Toko #', kuliner: 'Restoran #', kantor: '# Group', tech: '# Digital', medis: 'RS #', hukum: 'Firma Hukum #', guru: 'Sekolah #', riset: 'Institut #', media: 'Harian #', desain: 'Studio #', keuangan: 'Bank #', atlet: '# FC', model: 'Agensi #', politik: 'Partai #', pilot: '# Air' };
/** Nama kantor, usaha, properti, dan merek mengikuti negara tempat tinggal. */
export const firma = (s: Life) => pick(s, lore(s).firma);
export const kantorLokal = (s: Life, id: string, asli: string[]) => s.country === 'id' || !POLA[id] ? pick(s, asli) : POLA[id].replace('#', firma(s));
export const namaLokal = (s: Life, jenis: string, asli: string[]) => (s.country === 'id' ? pick(s, asli) : `${jenis} ${firma(s)}`);
