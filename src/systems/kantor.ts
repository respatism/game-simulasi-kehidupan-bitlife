import type { Job, Life } from '../core/types';
import { gajiLokal } from '../data/ekonomi';
import { track, trackBlockers } from '../data/careers';
import { GAYA_BOS, PROYEK, RITME, SIFAT_REKAN } from '../data/karier';
import { act, apply, bump, has, log } from '../core/effects';
import { chance, clamp, gauss, int, money, pick, range, use } from '../core/util';
import { addPerson } from './people';
import { kantorLokal } from './budaya';
import { higher, inSchool, punyaSert, stageName } from './sekolah';
import { tokohBaru, tutupKerja } from './riwayat';

export const avg = (j: Job) => (j.kpi[0] + j.kpi[1] + j.kpi[2]) / 3;
export const target = (j: Job) => Math.min(82, 48 + j.level * 7);
export const punya = (s: Life, k: string) => s.perk.includes(k);
/** Poin keunggulan yang belum dipakai: satu tiap promosi dan tiap empat tahun kerja. */
export const poinPerk = (s: Life) => Math.max(0, (s.count.promosi ?? 0) + Math.floor(s.jobYears / 4) - s.perk.length);
export function ambilPerk(s: Life, k: string, nama: string) { return act(s, 'karier', undefined, () => { if (poinPerk(s) > 0 && !punya(s, k)) s.perk.push(k); return { t: `Keunggulan baru: ${nama}.`, tone: 'good' as const }; }); }
export const fokusMax = (s: Life) => 3 + (punya(s, 'cadangan') ? 1 : 0);
export const jobTitle = (s: Life) => s.job ? track(s.job.track).levels[s.job.level][0] : s.crime.prison ? 'Narapidana' : inSchool(s) ? (s.edu.stage === 'paketc' ? `Peserta ${stageName(s)}` : higher(s) ? 'Mahasiswa' : `Murid ${stageName(s)}`) : s.retired ? 'Pensiunan' : s.businesses.length ? 'Pengusaha' : s.fame.path ? { aktor: 'Aktor', musisi: 'Musisi', kreator: 'Kreator konten', komika: 'Komika', penulis: 'Penulis' }[s.fame.path] : s.freelance ? 'Pekerja lepas' : s.age < 2 ? 'Bayi' : s.age < 6 ? 'Balita' : 'Tidak bekerja';
export function applyJob(s: Life, id: string) { use(s, 'lamar:' + id); s.pending.push({ id: 'wawancara', vars: { track: id, nama: track(id).name, kantor: kantorLokal(s, id, track(id).companies) } }); }
/** Rincian peluang lamaran agar pemain tahu apa yang bisa diperbaiki. */
export function faktorLamaran(s: Life, id: string): [string, number][] {
  const t = track(id); return ([['Kecerdasan', (s.stats.smarts - (t.smarts ?? 35)) / 150], ['Pengalaman', Math.min(0.24, s.jobYears * 0.008)], ['Bakat', (t.talent && t.talent === s.talent ? 0.18 : 0) + (s.talent === 'bicara' ? 0.1 : 0)], ['Sertifikat', Math.min(2, punyaSert(s, 'jalur', id)) * 0.07], ['Magang dan organisasi', Math.min(3, s.edu.magang) * 0.04 + Math.min(3, s.edu.organ) * 0.02], ['Lulus dengan pujian', s.edu.degrees.some(d => d.pujian) ? 0.07 : 0], ['Jaringan', punya(s, 'jaringan') ? 0.1 : 0], ['Catatan kriminal', -s.crime.record.length * 0.12], ['Resesi', s.market.regime === 'resesi' ? -0.15 : 0], ['Usia', -Math.max(0, s.age - 55) * 0.02]] as [string, number][]).filter(x => Math.abs(x[1]) >= 0.005);
}
export const interviewOdds = (s: Life, id: string) => clamp(faktorLamaran(s, id).reduce((a, x) => a + x[1], 0.42), 0.05, 0.95);
const rekanBaru = (s: Life) => ({ ...tokohBaru(s, 22, 56), dekat: int(s, 30, 58) + (punya(s, 'akrab') ? 10 : 0), sifat: pick(s, Object.keys(SIFAT_REKAN)) });
/** Kantor baru: atasan, tiga rekan, dan kondisi perusahaan. */
export function kantorBaru(s: Life): Pick<Job, 'gaya' | 'bos' | 'bossName' | 'boss' | 'rekan' | 'sehat' | 'tawaran'> { const bos = tokohBaru(s, 38, 62); return { bos, bossName: bos.name, boss: int(s, 40, 65), gaya: pick(s, Object.keys(GAYA_BOS) as Job['gaya'][]), rekan: [rekanBaru(s), rekanBaru(s), rekanBaru(s)], sehat: int(s, 50, 88), tawaran: null }; }
export function hire(s: Life, id: string, company: string) {
  tutupKerja(s, 'Pindah kerja');
  const t = track(id); const lv = trackBlockers(s, t).length === 0 && (s.count['peak:' + id] ?? 0) > 1 ? s.count['peak:' + id] - 1 : 0;
  s.job = { track: id, level: lv, years: 0, atLevel: 0, salary: Math.round(gajiLokal(s.country, t.levels[lv][1]) * range(s, 0.94, 1.1)), kpi: [50, 50, 50], company, warned: false, focus: 0, ritme: 1, mulai: s.age, proyek: { ok: 0, gagal: 0, terakhir: '' }, ...kantorBaru(s) };
  s.retired = false; bump(s, 'kerja'); log(s, 'karier', `Diterima sebagai ${t.levels[lv][0]} di ${company}, gaji ${money(s, s.job.salary)} per tahun.`, 'big'); apply(s, { happiness: 10 });
}
const capek = (s: Life, n: number) => n * (punya(s, 'baja') ? 0.7 : 1);
export function focus(s: Life, i: number) {
  use(s, 'fokus');
  return act(s, null, undefined, () => { const j = s.job!; const t = track(j.track); const g = int(s, 8, 14) * (has(s, 'ambisius') ? 1.3 : has(s, 'santai') ? 0.85 : 1) * (t.talent === s.talent ? 1.2 : 1) * (punya(s, 'cekatan') ? 1.2 : 1) * (j.gaya === 'mentor' ? 1.15 : 1); j.kpi[i] = clamp(j.kpi[i] + g); apply(s, { stress: capek(s, t.stress * 0.6 + (has(s, 'ambisius') ? 1 : 0)) }); return `Kamu fokus pada "${t.kpis[i]}": +${Math.round(g)}.`; });
}
/* ---------- proyek ---------- */
export const peluangProyek = (s: Life, i: number) => { const j = s.job!, p = PROYEK[j.track][i], t = track(j.track); return clamp(0.86 - p.sulit * 0.155 + (j.kpi[p.kpi] - 50) / 170 + (s.stats.smarts - 50) / 420 + (t.talent && t.talent === s.talent ? 0.08 : 0) + (punya(s, 'strategis') ? 0.12 : 0) + Math.min(2, punyaSert(s, 'jalur', j.track)) * 0.03 + (rataRekan(j) - 50) / 400, 0.05, 0.96); };
export const bonusProyek = (s: Life, i: number) => Math.round(s.job!.salary * [0, 0.02, 0.05, 0.13][i]);
export function jalankanProyek(s: Life, i: number) {
  use(s, 'proyek'); const j = s.job!, p = PROYEK[j.track][i], keras = j.gaya === 'perfeksionis' ? 1.5 : 1;
  return act(s, i > 1 ? 'karier' : null, undefined, () => {
    const ok = chance(s, peluangProyek(s, i)); apply(s, { stress: capek(s, 3 + i * 3) });
    if (ok) { const n = [5, 9, 13, 18][i]; j.proyek.ok++; j.kpi = j.kpi.map((v, k) => clamp(v + (k === p.kpi ? n : n * 0.4))) as Job['kpi']; apply(s, { boss: [3, 5, 8, 13][i] * keras, happiness: 2 + i * 2, cash: bonusProyek(s, i), fame: i === 3 && ['atlet', 'model', 'politik', 'media'].includes(j.track) ? 4 : 0 }); if (i === 3) bump(s, 'proyekBesar'); }
    else { const n = [2, 4, 7, 10][i]; j.proyek.gagal++; j.kpi = j.kpi.map((v, k) => clamp(v - (k === p.kpi ? n : n * 0.4))) as Job['kpi']; apply(s, { boss: -[1, 3, 5, 8][i] * keras, happiness: -1 - i, health: i === 3 && ['militer', 'atlet'].includes(j.track) ? -6 : 0 }); }
    j.proyek.terakhir = `${p.nama}: ${ok ? 'sukses' : 'gagal'}`; return { t: `${p.nama}. ${ok ? p.ya : p.tidak}`, tone: ok ? (i > 1 ? 'big' as const : 'good' as const) : 'bad' as const };
  });
}
/* ---------- rekan ---------- */
export const rataRekan = (j: Job) => (j.rekan.length ? j.rekan.reduce((a, r) => a + r.dekat, 0) / j.rekan.length : 50);
export function rekanAksi(s: Life, i: number, k: 'obrol' | 'bantu' | 'minta' | 'saing' | 'teman') {
  const j = s.job!, r = j.rekan[i], n = r.name.split(' ')[0], g = (x: number) => { r.dekat = clamp(r.dekat + x * (x > 0 && punya(s, 'akrab') ? 1.4 : 1)); }; if (k !== 'teman') use(s, 'rekan');
  if (k === 'teman') return act(s, 'relasi', undefined, () => { r.teman = true; addPerson(s, 'teman', { name: r.name, gender: r.gender, seed: r.seed, age: r.age, close: r.dekat }); return { t: `${n} bukan lagi sekadar rekan kantor. Kalian kini berteman di luar jam kerja.`, tone: 'good' as const }; });
  return act(s, null, undefined, () => {
    if (k === 'obrol') { g(int(s, 6, 12)); apply(s, { stress: -3, happiness: 2 }); return pick(s, [`${n} bercerita soal kucingnya selama dua puluh menit. Kamu menikmatinya.`, `Kamu dan ${n} sepakat bahwa rapat tadi bisa jadi surel.`, r.sifat === 'usil' ? `${n} tahu siapa yang akan dipromosikan. Ia selalu tahu.` : `${n} membagi bekalnya denganmu.`]); }
    if (k === 'bantu') { g(int(s, 11, 18)); apply(s, { stress: 4, karma: 1, kpi: 1 }); return { t: `Kamu menutup tugas ${n} yang hampir terlambat. Ia tak akan lupa.`, tone: 'good' as const }; }
    if (k === 'minta') { const ok = chance(s, clamp(r.dekat / 85, 0.1, 0.95)); g(-7); if (!ok) return { t: `${n} pura-pura menelepon saat kamu mendekat.`, tone: 'bad' as const }; apply(s, { kpi: r.sifat === 'jenius' ? 9 : 6, stress: -3 }); return { t: `${n} turun tangan, dan pekerjaanmu selesai dua kali lebih cepat.`, tone: 'good' as const }; }
    const ok = chance(s, clamp(0.5 + (avg(j) - 55) / 100 - (r.sifat === 'jenius' ? 0.15 : 0), 0.1, 0.9)); g(-18); if (ok) { apply(s, { kpi: 5, boss: 7, stress: 4 }); return { t: `Kamu mengungguli ${n} di depan ${j.bossName.split(' ')[0]}. Suasana lift jadi dingin.`, tone: 'good' as const }; } apply(s, { boss: -5, stress: 7, happiness: -3 }); return { t: `${n} sudah menyiapkan data lebih dulu. Kamu terlihat ceroboh.`, tone: 'bad' as const };
  });
}
export function aturRitme(s: Life, i: number) { s.job!.ritme = i; return { t: `Ritme kerja: ${RITME[i][0].toLowerCase()}. Berlaku mulai tahun ini.` }; }
/* ---------- kantor ---------- */
export type AksiKantor = 'atasan' | 'santai' | 'gaji' | 'promosi' | 'keluar' | 'pensiun' | 'cuti' | 'cari';
export const peluangGaji = (s: Life) => { const j = s.job!; return clamp((avg(j) - 45) / 70 + (j.boss - 50) / (j.gaya === 'pilihkasih' ? 90 : 150) + (punya(s, 'nego') ? 0.18 : 0) + (j.sehat - 60) / 260, 0.03, 0.92); };
export function office(s: Life, k: AksiKantor) {
  use(s, 'kantor:' + k); const j = s.job!; const t = track(j.track);
  if (k === 'atasan') return act(s, null, undefined, () => { const ok = chance(s, j.gaya === 'perfeksionis' ? 0.62 : 0.78); apply(s, { boss: ok ? int(s, 6, 14) * (j.gaya === 'pilihkasih' ? 1.5 : 1) : -6 }); return ok ? `Kamu makan siang bersama ${j.bossName}. Obrolannya cair.` : `${j.bossName} merasa kamu menjilat.`; });
  if (k === 'santai') return act(s, null, undefined, () => { apply(s, { stress: -14, happiness: 5, kpi: -7 }); return 'Kamu mengerjakan seperlunya dan pulang tepat waktu.'; });
  if (k === 'cuti') return act(s, null, undefined, () => { apply(s, { stress: -20, happiness: 8, family: 4, kpi: -4, boss: j.gaya === 'ambisius' ? -4 : 0, cash: -Math.min(s.cash, j.salary * 0.03) }); return { t: pick(s, ['Kamu cuti seminggu. Hari ketiga, kamu lupa ini hari apa.', 'Ponselmu mati selama liburan. Kantor ternyata baik-baik saja.', 'Kamu tidur sepuluh jam dan bangun sebagai manusia baru.']), tone: 'good' as const }; });
  if (k === 'cari') return act(s, 'karier', undefined, () => { if (chance(s, clamp(0.3 + (avg(j) - 50) / 90 + (punya(s, 'jaringan') ? 0.2 : 0) - (s.market.regime === 'resesi' ? 0.2 : 0), 0.05, 0.9))) { tawari(s); return { t: `CV-mu dilirik. ${j.tawaran!.company} menawarkan ${money(s, j.tawaran!.salary)} per tahun.`, tone: 'good' as const }; } const tahu = chance(s, 0.3); if (tahu) apply(s, { boss: -9 }); return tahu ? { t: `${j.bossName} menemukan CV-mu di mesin cetak kantor.`, tone: 'bad' as const } : { t: 'Belum ada yang membalas lamaranmu.' }; });
  if (k === 'gaji') return act(s, 'karier', undefined, () => {
    if (chance(s, peluangGaji(s))) { const r = range(s, 1.05, punya(s, 'nego') ? 1.22 : 1.16); j.salary = Math.round(j.salary * r); return { t: `Gajimu naik ${Math.round((r - 1) * 100)}% menjadi ${money(s, j.salary)}.`, tone: 'good' as const }; }
    apply(s, { boss: -7 }); return { t: `${j.bossName} menolak kenaikan gajimu.`, tone: 'bad' as const };
  });
  if (k === 'promosi') return act(s, 'karier', undefined, () => { if (promoOdds(s) > 0 && chance(s, promoOdds(s) + 0.1)) { promote(s); return { t: '', quiet: true }; } apply(s, { boss: -5, happiness: -3 }); return { t: 'Permintaan promosimu belum disetujui.', tone: 'bad' as const }; });
  if (k === 'pensiun') return act(s, 'karier', undefined, () => { s.pension = Math.round(j.salary * clamp(s.jobYears * 0.014, 0.05, 0.6)); const n = t.levels[j.level][0]; tutupKerja(s, 'Pensiun'); s.retired = true; apply(s, { stress: -25, happiness: 10 }); return { t: `Kamu pensiun sebagai ${n} setelah ${s.jobYears} tahun bekerja. Pensiunmu ${money(s, s.pension)} per tahun.`, tone: 'big' as const }; });
  return act(s, 'karier', undefined, () => { tutupKerja(s, 'Mengundurkan diri'); apply(s, { stress: -15 }); return `Kamu mengundurkan diri dari ${j.company}.`; });
}
export function tawari(s: Life) { const j = s.job!, t = track(j.track); let c = kantorLokal(s, j.track, t.companies); for (let i = 0; i < 4 && c === j.company; i++) c = kantorLokal(s, j.track, t.companies); if (c === j.company) c = `${c} Utama`; j.tawaran = { company: c, salary: Math.round(j.salary * range(s, 1.08, punya(s, 'nego') ? 1.38 : 1.28)) }; }
export function jawabTawaran(s: Life, k: 'terima' | 'tekan' | 'tolak') {
  const j = s.job!, o = j.tawaran!; return act(s, k === 'tolak' ? null : 'karier', undefined, () => {
    j.tawaran = null; if (k === 'tolak') { apply(s, { boss: 3 }); return 'Kamu menolak dengan sopan dan tetap di sini.'; }
    if (k === 'tekan') { if (chance(s, peluangGaji(s) + 0.15)) { j.salary = Math.round((j.salary + o.salary * 2) / 3); apply(s, { boss: -3 }); return { t: `${j.bossName} menghela napas, lalu menaikkan gajimu menjadi ${money(s, j.salary)}.`, tone: 'good' as const }; } apply(s, { boss: -14, stress: 5 }); return { t: `"Silakan saja," kata ${j.bossName}. Tawaran itu pun keburu hangus.`, tone: 'bad' as const }; }
    const L = track(j.track).levels[j.level][0]; s.riwayat.push({ t: L, c: j.company, a: j.mulai, b: s.age, k: 'Pindah kantor' }); Object.assign(j, { company: o.company, salary: o.salary, years: 0, warned: false, mulai: s.age, kpi: j.kpi.map(v => clamp(v - 6)) as Job['kpi'], ...kantorBaru(s) }); bump(s, 'pindahKantor'); apply(s, { happiness: 6, stress: 4 });
    return { t: `Hari pertamamu di ${o.company} sebagai ${L}, gaji ${money(s, o.salary)}.`, tone: 'big' as const };
  });
}
export function promoOdds(s: Life) {
  const j = s.job; if (!j || j.level >= track(j.track).levels.length - 1 || j.atLevel < 2) return 0;
  const a = avg(j) - target(j); return a < 0 ? 0 : clamp(0.3 + a / 45 + (j.boss - 50) / (j.gaya === 'pilihkasih' ? 85 : 140) + j.atLevel * 0.04 - j.level * 0.05 + (punya(s, 'pemimpin') ? 0.1 : 0) + { mentor: 0.02, perfeksionis: 0, santai: -0.07, ambisius: 0.07, pilihkasih: 0 }[j.gaya], 0.03, 0.92);
}
export function promote(s: Life) {
  const j = s.job!, t = track(j.track); j.level++; j.atLevel = 0; j.salary = Math.round(Math.max(j.salary * 1.08, gajiLokal(s.country, t.levels[j.level][1]) * range(s, 0.95, 1.1))); j.kpi = j.kpi.map(v => clamp(v - 12)) as Job['kpi'];
  s.count['peak:' + j.track] = j.level; bump(s, 'promosi'); if (t.levels[j.level][0] === 'Presiden') { bump(s, 'presiden'); apply(s, { fame: 50 }); } if (t.levels[j.level][0] === 'CEO') bump(s, 'ceo');
  for (const r of j.rekan) if (r.sifat === 'ambisius') r.dekat = clamp(r.dekat - 10);
  apply(s, { happiness: 12, fame: ['atlet', 'model', 'politik', 'media'].includes(j.track) ? 9 : 0 }); log(s, 'karier', `Promosi! Kamu sekarang ${t.levels[j.level][0]} dengan gaji ${money(s, j.salary)}.`, 'big');
}
export function fire(s: Life, why: string) { if (!s.job) return; const c = s.job.company; tutupKerja(s, 'Diberhentikan'); bump(s, 'dipecat'); apply(s, { happiness: -14, stress: 10 }); log(s, 'karier', `Kamu diberhentikan dari ${c}. ${why}`, 'bad'); }
export function careerYear(s: Life): [string, number][] {
  const j = s.job; if (!j) return []; const t = track(j.track), rk = rataRekan(j), ritme = [-5, 0, 7][j.ritme];
  j.years++; j.atLevel++; s.jobYears++; j.bos.age++; for (const r of j.rekan) { r.age++; r.dekat = clamp(r.dekat + (48 - r.dekat) * 0.06 + gauss(s) * 2); }
  const base = 34 + s.stats.smarts * 0.22 + (t.talent === s.talent ? 10 : 0) + (100 - s.stress) * 0.08 + (t.looks ? (s.stats.looks - 60) * 0.4 : 0) + (t.health ? (s.stats.health - 60) * 0.3 : 0) + ritme * 1.4 + (rk - 48) * 0.1;
  j.kpi = j.kpi.map(v => clamp(v + (base - v) * 0.3 + gauss(s) * 4)) as Job['kpi'];
  apply(s, { stress: capek(s, t.stress * 0.8 + j.level * 0.6) + [-4, 0, 6][j.ritme] - (rk - 48) * 0.05 - (j.gaya === 'santai' ? 2 : 0), family: [1, 0, -2][j.ritme], health: j.ritme === 2 ? -1 : 0 }); j.boss = clamp(j.boss + (avg(j) - target(j)) * 0.1 + gauss(s) * 3);
  if (t.id === 'guru') apply(s, { karma: 1 });
  j.sehat = clamp(j.sehat + gauss(s) * 7 + { normal: 0.5, boom: 6, resesi: -11 }[s.market.regime] + (60 - j.sehat) * 0.06);
  const musuh = j.rekan.find(r => r.dekat < 20); if (musuh && chance(s, 0.35)) { apply(s, { kpi: -4, boss: -4 }); log(s, 'karier', `${musuh.name} diam-diam menyalahkanmu di rapat penting.`, 'bad'); }
  const pergi = j.rekan.findIndex(r => r.age > 64 || chance(s, 0.06)); if (pergi >= 0) { const r = j.rekan[pergi]; j.rekan[pergi] = rekanBaru(s); if (r.dekat > 55) log(s, 'karier', `${r.name} meninggalkan kantor. Mejanya kini ditempati ${j.rekan[pergi].name}.`); }
  const L: [string, number][] = [[`Gaji ${j.company}`, j.salary]]; const a = avg(j) - target(j);
  if (a > 12) L.push(['Bonus kinerja', Math.round(j.salary * clamp(a / 120, 0.05, 0.4) * (0.5 + j.sehat / 120))]); if (j.ritme === 2) L.push(['Uang lembur', Math.round(j.salary * 0.07)]); j.salary = Math.round(j.salary * 1.02);
  if (t.id === 'atlet' && s.age > 35) { fire(s, 'Tubuhmu tidak lagi kompetitif. Kamu gantung sepatu.'); return L; }
  if (promoOdds(s) > 0 && chance(s, promoOdds(s) * 0.55)) promote(s);
  else if (a < -22 || j.boss < 8) { if (j.warned && chance(s, 0.6)) fire(s, 'KPI-mu terlalu lama di bawah target.'); else { j.warned = true; log(s, 'karier', `Surat peringatan: KPI rata-rata ${Math.round(avg(j))}, target ${target(j)}.`, 'bad'); } }
  else j.warned = false;
  if (s.job && s.market.regime === 'resesi' && chance(s, j.sehat < 40 ? 0.09 : 0.03)) fire(s, 'Resesi memaksa perusahaan memangkas karyawan.');
  if (s.job && j.sehat < 12 && chance(s, 0.4)) fire(s, 'Perusahaannya tutup.');
  if (s.job) { j.tawaran = null; if (j.years >= 2 && chance(s, clamp(0.05 + a / 220 + (punya(s, 'jaringan') ? 0.1 : 0), 0.02, 0.3))) { tawari(s); log(s, 'karier', `${j.tawaran!.company} diam-diam menawarimu pekerjaan. Lihat di Karier, tab Kerja.`, 'good'); } }
  return L;
}
