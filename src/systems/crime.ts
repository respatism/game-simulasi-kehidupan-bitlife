import type { Life } from '../core/types';
import { lore } from '../data/lore';
import { COUNTRIES } from '../data/world';
import { CRIMES, GOODS, HEISTS, RANKS, ROUTES } from '../data/crimes';
import { act, apply, bump, has, log } from '../core/effects';
import { chance, clamp, int, money, pick, range, use } from '../core/util';

export const skill = (s: Life) => s.crime.respect * 0.0022 + (s.talent === 'tangan' ? 0.12 : 0) + (has(s, 'licik') ? 0.07 : 0) + (has(s, 'nekat') ? 0.05 : 0) - (has(s, 'jujur') ? 0.1 : 0) + (s.stats.smarts - 50) / 500;
export const law = (s: Life) => COUNTRIES[s.country].law;
export const crimeOdds = (s: Life, risk: number) => clamp(1 - risk * law(s) + skill(s) - s.crime.heat / 500, 0.05, 0.96);
/** Ditangkap: simpan perkara lalu buka sidang. */
export function arrest(s: Life, crime: string, severity: number) { s.crime.trial = { crime, severity }; s.pending.unshift({ id: 'sidang', vars: { crime, severity } }); log(s, 'hukum', `Kamu ditangkap atas tuduhan ${crime.toLowerCase()}.`, 'bad'); }
export function commit(s: Life, id: string) {
  const c = CRIMES.find(x => x.id === id)!; use(s, 'krim:' + id);
  return act(s, 'hukum', undefined, () => {
    bump(s, 'kriminal'); apply(s, { karma: c.karma, stress: 5 });
    if (chance(s, crimeOdds(s, c.risk))) { const v = range(s, c.min, c.max) * (id === 'gelap' ? clamp((s.job?.salary ?? 9000) / 40000, 0.2, 5) : 1); s.cash += v; bump(s, 'hasilGelap', v); s.crime.success++; apply(s, { heat: c.heat, respect: 1 + c.skill / 8 }); return { t: `${c.name} berhasil. Hasilnya ${money(s, v)}.`, tone: 'good' as const }; }
    if (chance(s, 0.42 + skill(s))) { apply(s, { heat: c.heat * 1.6, health: has(s, 'nekat') ? -5 : -1 }); return { t: `${c.name} gagal. Kamu berhasil kabur, tapi ada saksi.`, tone: 'bad' as const }; }
    arrest(s, c.name, c.sentence); return { t: `${c.name} gagal. Polisi sudah menunggu.`, tone: 'bad' as const, quiet: true };
  });
}
export function verdict(s: Life, mult: number) {
  const t = s.crime.trial; s.crime.trial = null; if (!t) return; const minor = s.age < 18; const yrs = Math.max(1, Math.round(t.severity * mult * (1 + s.crime.record.length * 0.15) * law(s) * range(s, 0.7, 1.2))); const y = minor ? Math.min(2, yrs) : yrs;
  imprison(s, t.crime, y);
}
export function acquit(s: Life) { const t = s.crime.trial; s.crime.trial = null; if (t) { log(s, 'hukum', `Hakim membebaskanmu dari tuduhan ${t.crime.toLowerCase()}.`, 'good'); apply(s, { heat: -20 }); } }
export function imprison(s: Life, crime: string, years: number) {
  s.crime.record.push({ crime, year: s.year, sentence: years, result: `${years} tahun penjara` }); s.crime.prison = { crime, sentence: years, served: 0, behave: 50, respect: 10, gang: false, paroleTried: 0 }; s.crime.fugitive = false; s.crime.heat = 10; s.crime.heist = null;
  if (s.job) { log(s, 'karier', `Kamu kehilangan pekerjaan di ${s.job.company}.`, 'bad'); s.job = null; } if (s.edu.stage !== 'none') { s.edu.stage = 'none'; s.edu.dropped = !s.edu.hasSma; }
  bump(s, 'dipenjara'); apply(s, { happiness: -22, stress: 15, family: -10, image: -25 }); log(s, 'hukum', `Vonis: ${years} tahun ${s.age < 18 ? 'di lembaga pembinaan anak' : 'penjara'} untuk ${crime.toLowerCase()}.`, 'big');
}
export function release(s: Life, why: string) { const p = s.crime.prison; s.crime.prison = null; s.crime.heat = 0; apply(s, { happiness: 22, stress: -10 }); log(s, 'hukum', `${why} Kamu menghirup udara bebas setelah ${p?.served ?? 0} tahun.`, 'big'); if (s.age >= 6 && s.age < 18 && !s.edu.hasSma) { s.edu.stage = s.age < 12 ? 'sd' : s.age < 15 ? 'smp' : 'sma'; s.edu.yearsLeft = s.age < 12 ? 12 - s.age : s.age < 15 ? 15 - s.age : 18 - s.age; } }

/* ---------- penjara ---------- */
export function jailAct(s: Life, k: 'olahraga' | 'baca' | 'kerja' | 'geng' | 'rusuh' | 'bebas') {
  use(s, 'jail:' + k); const p = s.crime.prison!;
  return act(s, k === 'olahraga' || k === 'baca' || k === 'kerja' ? null : 'hukum', undefined, () => {
    if (k === 'olahraga') { apply(s, { health: 5, looks: 2, stress: -6 }); p.respect = clamp(p.respect + 4); return 'Kamu berolahraga di lapangan berdebu.'; }
    if (k === 'baca') { apply(s, { smarts: 4, behave: 5 }); return 'Kamu menghabiskan rak buku perpustakaan penjara.'; }
    if (k === 'kerja') { apply(s, { cash: 260, behave: 9 }); return 'Kamu bekerja di bengkel kayu penjara.'; }
    if (k === 'geng') { if (chance(s, 0.35 + p.respect / 140)) { p.gang = true; apply(s, { respect: 14, behave: -12 }); return { t: 'Geng blok C menerimamu. Tak ada yang berani merebut makananmu lagi.', tone: 'good' as const }; } apply(s, { health: -14, behave: -4 }); return { t: 'Ujian masuk gengnya adalah bertahan dari pukulan. Kamu tidak lulus.', tone: 'bad' as const }; }
    if (k === 'rusuh') { bump(s, 'rusuh'); if (chance(s, 0.25 + p.respect / 160 + (p.gang ? 0.15 : 0))) { apply(s, { respect: 20, behave: -20 }); if (chance(s, 0.25)) { p.sentence = Math.max(p.served + 1, p.sentence - 2); return { t: 'Kerusuhan berhasil memaksa kepala penjara berunding. Hukumanmu dipotong 2 tahun.', tone: 'big' as const }; } return { t: 'Kerusuhanmu menguasai kantin selama enam jam. Namamu jadi legenda.', tone: 'good' as const }; } p.sentence += 2; apply(s, { health: -18, behave: -28 }); return { t: 'Kerusuhan dipadamkan. Hukumanmu ditambah 2 tahun.', tone: 'bad' as const }; }
    p.paroleTried++; if (p.served >= p.sentence * 0.34 && chance(s, clamp(p.behave / 115 - 0.12 + (s.stats.karma - 50) / 300, 0.03, 0.9))) { release(s, 'Pembebasan bersyarat dikabulkan.'); bump(s, 'parole'); return { t: 'Dewan mengabulkan pembebasan bersyaratmu!', tone: 'big' as const, quiet: true }; }
    return { t: 'Dewan menolak pembebasan bersyaratmu.', tone: 'bad' as const };
  });
}
export function escapeResult(s: Life, win: boolean) {
  use(s, 'kabur');
  return act(s, 'hukum', undefined, () => {
    if (win) { s.crime.prison = null; s.crime.fugitive = true; s.crime.heat = 85; s.crime.escapes++; apply(s, { respect: 18, happiness: 12, stress: 15 }); return { t: 'Kamu lolos dari penjara! Sekarang kamu buronan.', tone: 'big' as const }; }
    const p = s.crime.prison!; p.sentence += 2; apply(s, { behave: -30, health: -8 }); return { t: 'Penjaga menangkapmu di lorong. Hukuman ditambah 2 tahun.', tone: 'bad' as const };
  });
}

/* ---------- penyelundupan ---------- */
export function refreshGoods(s: Life) { for (const [k, g] of Object.entries(GOODS)) s.crime.prices[k] = Math.round(range(s, g.min, g.max)); }
export const stock = (s: Life) => Object.entries(s.crime.goods).reduce((a, [k, n]) => a + n * (s.crime.prices[k] ?? 0), 0);
export function buyGoods(s: Life, k: string, n: number) { return act(s, null, undefined, () => { s.cash -= s.crime.prices[k] * n; s.crime.goods[k] = (s.crime.goods[k] ?? 0) + n; apply(s, { karma: -1 }); return `Membeli ${n} ${GOODS[k].name.toLowerCase()} untuk diselundupkan.`; }); }
export function smuggle(s: Life, id: string) {
  const r = ROUTES.find(x => x.id === id)!; use(s, 'selundup');
  return act(s, 'hukum', undefined, () => {
    const v = stock(s) * r.mult * range(s, 0.85, 1.2); const heat = Object.entries(s.crime.goods).reduce((a, [k, n]) => a + Math.min(12, GOODS[k].heat * Math.sqrt(n)), 0); s.crime.goods = {}; bump(s, 'selundup'); apply(s, { karma: -7, stress: 7 });
    if (chance(s, crimeOdds(s, r.risk))) { s.cash += v; bump(s, 'hasilGelap', v); s.crime.success++; apply(s, { heat, respect: 5 }); return { t: `Kiriman lewat ${r.name.toLowerCase()} sampai. Pembeli membayar ${money(s, v)}.`, tone: 'good' as const }; }
    if (chance(s, 0.5)) { apply(s, { heat: heat + 8 }); return { t: 'Barangmu disita di perbatasan. Kurirmu tidak membuka mulut.', tone: 'bad' as const }; }
    arrest(s, 'Penyelundupan', 5); return { t: 'Petugas menggerebek kirimanmu.', tone: 'bad' as const, quiet: true };
  });
}

/* ---------- perampokan ---------- */
export function planHeist(s: Life, k: string) { s.crime.heist = { target: k, prep: 0, crew: 1, intel: 0 }; return act(s, null, undefined, () => `Kamu mulai merencanakan perampokan ${HEISTS[k].name.toLowerCase()}.`); }
export function prepHeist(s: Life, k: 'intai' | 'kru' | 'alat') {
  use(s, 'heist:' + k); const h = s.crime.heist!; const c = heistCost(s);
  return act(s, null, undefined, () => { s.cash -= c; if (k === 'intai') h.intel++; if (k === 'kru') h.crew++; if (k === 'alat') h.prep++; apply(s, { heat: 2 }); return { intai: 'Kamu mencatat jadwal penjaga.', kru: `Kru bertambah jadi ${h.crew} orang. Bagian hasilmu mengecil.`, alat: 'Peralatan baru siap di gudang.' }[k]; });
}
export const heistCost = (s: Life) => Math.round(HEISTS[s.crime.heist!.target].loot[0] * 0.02);
export function heistOdds(s: Life) { const h = s.crime.heist!; return clamp(1 - HEISTS[h.target].diff * law(s) + skill(s) + Math.min(4, h.intel) * 0.07 + Math.min(3, h.crew - 1) * 0.07 + Math.min(4, h.prep) * 0.06 - s.crime.heat / 400, 0.03, 0.93); }
export function runHeist(s: Life) { use(s, 'heist'); s.pending.push({ id: 'heist_1', vars: { target: HEISTS[s.crime.heist!.target].name, bonus: 0 } }); }
export function finishHeist(s: Life, bonus: number, greedy: boolean) {
  const h = s.crime.heist; if (!h) return; const d = HEISTS[h.target]; s.crime.heist = null; bump(s, 'heistCoba');
  if (chance(s, clamp(heistOdds({ ...s, crime: { ...s.crime, heist: h } }) + bonus - (greedy ? 0.18 : 0), 0.02, 0.96))) { const v = range(s, d.loot[0], d.loot[1]) * (greedy ? 1.6 : 1) / (1 + (h.crew - 1) * 0.18); s.cash += v; bump(s, 'heist'); bump(s, 'hasilGelap', v); s.crime.success++; apply(s, { respect: 15 + d.rank * 5, heat: 28, karma: -14, happiness: 14 }); log(s, 'hukum', `Perampokan ${d.name.toLowerCase()} sukses! Bagianmu ${money(s, v)}.`, 'big'); }
  else if (chance(s, 0.3)) { apply(s, { health: -20, heat: 40, karma: -10 }); log(s, 'hukum', `Perampokan ${d.name.toLowerCase()} kacau. Kamu lolos dengan luka dan tangan kosong.`, 'bad'); }
  else { apply(s, { karma: -10 }); arrest(s, `Perampokan ${d.name.toLowerCase()}`, d.sentence); }
}

/* ---------- sindikat ---------- */
export const NEED = [0, 12, 30, 50, 70, 90];
export function syndicate(s: Life, k: 'gabung' | 'tugas' | 'keluar' | 'lapor') {
  use(s, 'geng:' + k); const c = s.crime;
  return act(s, 'hukum', undefined, () => {
    if (k === 'gabung') { c.syndicate = true; c.rank = 1; apply(s, { karma: -8 }); return { t: 'Kamu bersumpah setia pada Sindikat Pelabuhan sebagai pesuruh.', tone: 'big' as const }; }
    if (k === 'keluar') { c.syndicate = false; const hurt = c.rank > 1 && chance(s, 0.5); c.rank = 0; if (hurt) apply(s, { health: -25 }); return { t: hurt ? 'Kamu keluar dari sindikat. "Perpisahannya" berlangsung di gang belakang.' : 'Kamu keluar dari sindikat baik-baik. Itu jarang terjadi.', tone: hurt ? 'bad' as const : 'neutral' as const }; }
    if (k === 'lapor') { c.syndicate = false; c.rank = 0; c.heat = 0; c.respect = 0; apply(s, { karma: 18, cash: 9000, stress: 18 }); s.flags.pelapor = s.age; return { t: 'Kamu menjadi saksi negara. Polisi menghapus penyelidikanmu, tapi sindikat tidak lupa.', tone: 'big' as const }; }
    const t = pick(s, ['menagih utang', 'mengawal truk malam', 'menjaga gudang', 'mengantar koper tanpa bertanya isinya']);
    if (chance(s, crimeOdds(s, 0.22))) { const v = 900 * Math.pow(2.6, c.rank) * range(s, 0.7, 1.3); s.cash += v; bump(s, 'hasilGelap', v); apply(s, { respect: int(s, 3, 7), heat: 7, karma: -6 }); return { t: `Tugas ${t} beres. Bagianmu ${money(s, v)}.`, tone: 'good' as const }; }
    if (chance(s, 0.6)) { apply(s, { respect: -5, heat: 10, health: -6 }); return { t: `Tugas ${t} berantakan. Bos tidak senang.`, tone: 'bad' as const }; } arrest(s, 'Kejahatan terorganisasi', 6); return { t: `Tugas ${t} ternyata jebakan polisi.`, tone: 'bad' as const, quiet: true };
  });
}
export function flee(s: Life, country: string) {
  return act(s, 'hukum', undefined, () => { const was = s.crime.fugitive; s.cash -= 4000; s.country = country; s.city = pick(s, COUNTRIES[country].cities); s.job = null; delete s.cooldown.rayakan; if (s.edu.stage !== 'none') s.edu.stage = 'none'; if (was) s.crime.heat = clamp(s.crime.heat - 45); apply(s, { family: -8, stress: 8 }); bump(s, 'pindah'); return { t: `Kamu pindah ke ${s.city}, ${COUNTRIES[country].name}${was ? ' dengan paspor palsu' : ''}. "${lore(s).sapaan}" Kata pertama yang menyambutmu.`, tone: 'big' as const }; });
}
export function surrender(s: Life) { return act(s, 'hukum', undefined, () => { s.crime.fugitive = false; arrest(s, 'Kabur dari tahanan', 5); return { t: 'Kamu menyerahkan diri ke kantor polisi.', quiet: true }; }); }

export function crimeYear(s: Life): [string, number][] {
  const c = s.crime; const L: [string, number][] = []; refreshGoods(s);
  if (c.prison) { const p = c.prison; p.served++; p.behave = clamp(p.behave + int(s, -1, 4)); apply(s, { happiness: -4 }); if (p.served >= p.sentence) release(s, 'Masa hukumanmu selesai.'); return L; }
  c.heat = clamp(c.heat - (c.fugitive ? 9 : 11));
  if (c.syndicate) {
    if (c.rank < 5 && c.respect >= NEED[c.rank + 1]) { c.rank++; log(s, 'hukum', `Sindikat menaikkan pangkatmu: ${RANKS[c.rank]}.`, 'big'); }
    if (c.rank >= 3) L.push(['Setoran sindikat', 5000 * Math.pow(3, c.rank - 2)]); if (c.rank >= 3) apply(s, { heat: 5 });
  } else c.respect = clamp(c.respect - 1.5);
  if (c.fugitive) { bump(s, 'tahunBuron'); if (c.heat < 18 && chance(s, 0.35)) { c.fugitive = false; log(s, 'hukum', 'Kasusmu dibekukan. Kamu tidak lagi dicari.', 'good'); } else if (chance(s, 0.06 + c.heat / 500)) s.pending.push({ id: 'digerebek', vars: { crime: 'Kabur dari tahanan', severity: 6 } }); }
  else if (c.heat > 35 && chance(s, (c.heat - 25) / 190 * law(s))) s.pending.push({ id: 'digerebek', vars: { crime: 'Kejahatan berantai', severity: Math.round(3 + c.heat / 20) } });
  return L;
}
