import type { Freelance, Life, Pesanan } from '../core/types';
import { BUSINESSES, FREELANCE, TIERS } from '../data/careers';
import { ALAT, PESANAN, TARIF, ULASAN } from '../data/karier';
import { act, apply, bump, log } from '../core/effects';
import { chance, clamp, gauss, int, money, pick, range, uid, use } from '../core/util';
import { punyaSert } from './sekolah';
import { usahaBaru } from './usaha';

export const tier = (xp: number) => TIERS.reduce((a, t, i) => (xp >= t[1] ? i : a), 0);
export const SLOT = 4; /** jatah tenaga kerja lepas setahun */
export const SULIT = ['Ringan', 'Besar', 'Elit'] as const; const KALI = [1, 2.6, 8], XP = [4, 8, 14];
/** Papan pesanan: jumlahnya mengikuti rating dan tarif, kelasnya mengikuti tingkat keahlian. */
export function isiPapan(s: Life) {
  const f = s.freelance!, d = FREELANCE[f.skill], tr = tier(f.xp); const n = clamp(3 + (f.rating > 62 ? 1 : 0) + (f.rating > 84 ? 1 : 0) - [-1, 0, 1, 2][f.tarif] - (s.market.regime === 'resesi' ? 1 : 0), 1, 6);
  const buat = (klien: string, langganan: boolean): Pesanan => { const sulit = Math.min(tr, int(s, 0, 2)); return { id: uid(s, 'g'), klien, t: pick(s, PESANAN[f.skill]), sulit, langganan: langganan || undefined, bayar: Math.round(d.base * KALI[sulit] * (1 + tr * 0.75) * (0.7 + f.rating / 160) * TARIF[f.tarif][1] * range(s, 0.8, 1.25) * (langganan ? 1.15 : 1)) }; };
  f.papan = [...f.langganan.filter(() => chance(s, 0.65)).slice(0, 2).map(k => buat(k, true)), ...Array.from({ length: n }, () => buat(pick(s, d.clients), false))];
}
export function startFreelance(s: Life, k: string) { return act(s, 'karier', undefined, () => { if (s.freelance) s.count['fla:' + s.freelance.skill] = s.freelance.alat; s.freelance = { skill: k, xp: s.count['fl:' + k] ?? 0, rating: 50, jobs: 0, tarif: 1, alat: s.count['fla:' + k] ?? 0, papan: [], langganan: [], porto: [] }; isiPapan(s); return { t: `Kamu mulai kerja lepas di bidang ${FREELANCE[k].name}.`, tone: 'good' as const }; }); }
/** Perkiraan mutu hasil, 0–100. */
export const mutuPesanan = (s: Life, g: Pesanan, teliti: boolean) => { const f = s.freelance!; return clamp(34 + s.stats[FREELANCE[f.skill].stat] * 0.28 + tier(f.xp) * 8 + f.alat * 6 + Math.min(2, punyaSert(s, 'lepas', f.skill)) * 6 - g.sulit * 13 - s.stress * 0.08 - (f.tarif === 3 ? 6 : f.tarif === 0 ? -4 : 0) + (teliti ? 17 : 0), 2, 99); };
export function kerjakan(s: Life, id: string, teliti: boolean) {
  use(s, 'gig'); if (teliti) use(s, 'gig'); const f = s.freelance!, g = f.papan.find(x => x.id === id)!, tr = tier(f.xp);
  return act(s, null, undefined, () => {
    f.papan = f.papan.filter(x => x !== g); f.jobs++; bump(s, 'gig'); apply(s, { stress: 2 + g.sulit * 3 + (teliti ? 3 : 0) }); const q = mutuPesanan(s, g, teliti) + gauss(s) * 14, b = q > 84 ? 5 : q > 64 ? 4 : q > 44 ? 3 : q > 26 ? 2 : 1, u = pick(s, ULASAN[b - 1]);
    f.porto = [...f.porto, { t: g.t, klien: g.klien, bintang: b, year: s.year, u }].slice(-10); f.rating = clamp(f.rating + [-13, -7, 1, 5, 8][b - 1]); f.xp += b > 2 ? XP[g.sulit] : 2; s.count['fl:' + f.skill] = f.xp;
    const pay = g.bayar * [0, 0.6, 1, 1, 1.15][b - 1]; apply(s, { cash: pay, happiness: b === 5 ? 4 : b < 3 ? -3 : 1 }); if (tier(f.xp) > tr) log(s, 'karier', `Reputasi freelance naik: ${TIERS[tr + 1][0]} di bidang ${FREELANCE[f.skill].name}.`, 'good');
    let x = ''; if (b === 5 && !f.langganan.includes(g.klien) && f.langganan.length < 4 && chance(s, 0.5)) { f.langganan.push(g.klien); x = ' Klien ini kini jadi langgananmu.'; } if (b < 3 && f.langganan.includes(g.klien)) { f.langganan = f.langganan.filter(k => k !== g.klien); x = ' Langganan itu pergi.'; }
    return { t: `${g.t} untuk ${g.klien}: ${b} dari 5 bintang. ${u} ${pay ? `Bayaran ${money(s, pay)}.` : 'Ia menolak membayar.'}${x}`, tone: b === 5 ? 'big' as const : b > 3 ? 'good' as const : b < 3 ? 'bad' as const : 'neutral' as const };
  });
}
export function promosiJasa(s: Life) { use(s, 'promosi-jasa'); return act(s, null, undefined, () => { const n = s.freelance!.papan.length; isiPapan(s); apply(s, { stress: 2 }); return { t: s.freelance!.papan.length > n ? 'Unggahan portofoliomu dibagikan banyak orang. Pesanan baru masuk.' : 'Kamu menyebar penawaran baru. Daftar pesananmu berganti.', tone: 'good' as const }; }); }
export function aturTarif(s: Life, i: number) { const f = s.freelance!; const r = TARIF[i][1] / TARIF[f.tarif][1]; f.tarif = i; for (const g of f.papan) if (r < 1) g.bayar = Math.round(g.bayar * r); return { t: `Tarifmu kini ${TARIF[i][0].toLowerCase()}. Pesanan tahun depan mengikuti tarif ini.` }; }
export function beliAlat(s: Life) { const f = s.freelance!, a = ALAT[f.alat + 1]; return act(s, 'karier', undefined, () => { s.cash -= a[1]; f.alat++; s.count['fla:' + f.skill] = f.alat; return { t: `Peralatanmu kini ${a[0].toLowerCase()}. Mutu kerjamu ikut naik.`, tone: 'good' as const }; }); }
export function jadiAgensi(s: Life) { const f = s.freelance!; use(s, 'biz'); return act(s, 'karier', undefined, () => { s.cash -= BUSINESSES.agensi.cost; const b = usahaBaru(s, 'agensi', { quality: int(s, 58, 74), market: clamp(f.rating * 0.6) }); s.businesses.push(b); bump(s, 'usaha'); return { t: `Kamu berhenti bekerja sendirian. ${b.name} lahir dengan dua karyawan dan satu meja panjang.`, tone: 'big' as const }; }); }
export function lepasYear(s: Life) { if (!s.freelance) return; const f: Freelance = s.freelance; if (!s.used.gig) f.rating = clamp(f.rating - 3); isiPapan(s); }
