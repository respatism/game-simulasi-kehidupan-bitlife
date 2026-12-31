import type { Business, Job, Life } from '../core/types';
import { BUSINESSES, FREELANCE, MAJORS, TIERS, track, trackBlockers } from '../data/careers';
import { act, apply, bump, has, log } from '../core/effects';
import { chance, clamp, gauss, int, money, pick, range, uid, use } from '../core/util';
import { fname, lname } from './people';
import { kantorLokal, namaLokal } from './budaya';
import { loreToken } from '../data/lore';

/* ---------- sekolah ---------- */
const STAGE = { none: 'Tidak bersekolah', sd: 'SD', smp: 'SMP', sma: 'SMA', kuliah: 'Universitas (S1)', s2: 'Pascasarjana (S2)', vokasi: 'Vokasi (D3)', paketc: 'Paket C' };
/** Nama jenjang sekolah menurut negara tempat tinggal. */
export const stageName = (s: Life, k: keyof typeof STAGE = s.edu.stage) => k === 'paketc' && s.country !== 'id' ? 'ujian kesetaraan' : loreToken(s, k) ?? STAGE[k];
export const inSchool = (s: Life) => s.edu.stage !== 'none';
export const higher = (s: Life) => ['kuliah', 's2', 'vokasi'].includes(s.edu.stage);
export const CLUBS = ['Paduan suara', 'Futsal', 'Teater', 'Klub sains', 'Pramuka', 'Majalah sekolah', 'Klub debat'];
export const tuition = (s: Life, lvl: 'kuliah' | 's2' | 'vokasi', m: string) => Math.round(3800 * MAJORS[m].cost * { kuliah: 1, s2: 1.6, vokasi: 0.6 }[lvl] * ({ us: 3, gb: 2.2, sg: 1.8, jp: 1.4, kr: 1.4, nl: 1.2, au: 1.8, cn: 1.1, fr: 0.3, de: 0.1, it: 0.4, ar: 0.1, sa: 0.3, eg: 0.4, tr: 0.5 }[s.country] ?? 1));
export function enroll(s: Life, lvl: 'kuliah' | 's2' | 'vokasi', major: string, pay: 'self' | 'loan' | 'parents' | 'scholar') {
  use(s, 'daftar');
  return act(s, 'karier', undefined, () => {
    const need = MAJORS[major].min + (lvl === 's2' ? 8 : lvl === 'vokasi' ? -18 : 0); const score = s.stats.smarts * 0.65 + s.edu.grades * 0.35 + gauss(s) * 6;
    if (score < need) { apply(s, { happiness: -6 }); return { t: `Kamu tidak lolos seleksi ${MAJORS[major].name}.`, tone: 'bad' as const }; }
    if (pay === 'scholar' && score < need + 18) { apply(s, { happiness: -3 }); return { t: 'Permohonan beasiswamu ditolak. Coba cara bayar lain tahun depan.', tone: 'bad' as const }; }
    if (pay === 'parents') { const p = s.people.filter(q => q.alive && (q.kind === 'ayah' || q.kind === 'ibu')); const c = tuition(s, lvl, major) * 3; const rich = p.find(q => q.money > c && q.close > 45); if (!rich) return { t: 'Orang tuamu tidak sanggup membiayai kuliah ini.', tone: 'bad' as const }; rich.money -= c; }
    Object.assign(s.edu, { stage: lvl, yearsLeft: { kuliah: 4, s2: 2, vokasi: 3 }[lvl], grades: 65, popular: 45, major, pay, club: undefined });
    apply(s, { happiness: 8 }); return { t: `Kamu diterima di ${stageName(s, lvl)}, jurusan ${MAJORS[major].name}${pay === 'scholar' ? ' dengan beasiswa penuh' : ''}.`, tone: 'big' as const };
  });
}
export function study(s: Life) { use(s, 'belajar'); return act(s, null, undefined, () => { apply(s, { grades: int(s, 5, 11), smarts: int(s, 1, 3) * (s.talent === 'sains' || has(s, 'kutubuku') ? 2 : 1), stress: 5, happiness: -1 }); return 'Kamu belajar sungguh-sungguh sampai larut.'; }); }
export function skip(s: Life) { use(s, 'bolos'); return act(s, null, undefined, () => { apply(s, { grades: -int(s, 5, 11), happiness: 6, stress: -7, popular: 4 }); return chance(s, 0.3) ? (apply(s, { family: -5 }), { t: 'Kamu bolos, dan sekolah menelepon ke rumah.', tone: 'bad' as const }) : 'Kamu bolos seharian dan tidak ketahuan.'; }); }
export function joinClub(s: Life, c: string) { use(s, 'klub'); return act(s, 'karier', undefined, () => { s.edu.club = c; apply(s, { popular: 8, happiness: 5 }); if (c === 'Teater' || c === 'Paduan suara') apply(s, { skill: 6 }); if (c === 'Futsal') apply(s, { health: 4 }); return { t: `Kamu bergabung dengan ekskul ${c}.`, tone: 'good' as const }; }); }
export function dropout(s: Life) { return act(s, 'karier', undefined, () => { const n = stageName(s); s.edu.stage = 'none'; s.edu.yearsLeft = 0; s.edu.dropped = true; apply(s, { family: -12, stress: -8 }); return { t: `Kamu berhenti dari ${n}.`, tone: 'bad' as const }; }); }
export function paketC(s: Life) { use(s, 'daftar'); return act(s, 'karier', undefined, () => { s.edu.stage = 'paketc'; s.edu.yearsLeft = 1; apply(s, { cash: -200 }); return `Kamu mendaftar ${stageName(s, 'paketc')}.`; }); }
export function eduYear(s: Life): [string, number][] {
  const e = s.edu; const L: [string, number][] = []; const jail = s.crime.prison;
  if (s.age === 6 && !jail) { e.stage = 'sd'; e.yearsLeft = 6; e.grades = clamp(s.stats.smarts + 10); log(s, 'karier', `Hari pertama masuk ${stageName(s, 'sd')}. Tasmu lebih besar daripada punggungmu.`); return L; }
  if (e.stage === 'none') return L;
  if (jail) { e.stage = 'none'; e.dropped = true; return L; }
  e.grades = clamp(e.grades + (s.stats.smarts - e.grades) * 0.25 + gauss(s) * 4 - s.stress * 0.03); e.popular = clamp(e.popular + (s.stats.looks - 50) * 0.05 + gauss(s) * 3);
  apply(s, { smarts: e.grades > 55 ? 1 : 0 });
  if (higher(s) && e.major) {
    const c = tuition(s, e.stage as 'kuliah', e.major); if (e.pay === 'self') L.push(['Uang kuliah', -c]); else if (e.pay === 'loan') s.studentLoan += c;
    if (e.pay === 'scholar' && e.grades < 50) { e.pay = 'loan'; log(s, 'karier', 'Beasiswamu dicabut karena nilaimu turun. Sisanya memakai pinjaman kuliah.', 'bad'); }
  }
  if (--e.yearsLeft > 0) return L;
  if (e.grades < 28 && higher(s)) { e.yearsLeft = 1; log(s, 'karier', 'Nilaimu terlalu rendah, kelulusanmu ditunda setahun.', 'bad'); apply(s, { happiness: -8 }); return L; }
  const st = e.stage; e.stage = 'none';
  if (st === 'sd') { e.stage = 'smp'; e.yearsLeft = 3; e.club = undefined; log(s, 'karier', `Lulus ${stageName(s, 'sd')}, sekarang murid ${stageName(s, 'smp')}.`); }
  else if (st === 'smp') { e.stage = 'sma'; e.yearsLeft = 3; e.club = undefined; log(s, 'karier', `Lulus ${stageName(s, 'smp')}, sekarang murid ${stageName(s, 'sma')}.`); }
  else if (st === 'sma' || st === 'paketc') { e.hasSma = true; e.dropped = false; e.club = undefined; log(s, 'karier', `Kamu lulus ${stageName(s, st)} dengan nilai rata-rata ${Math.round(e.grades)}.`, 'good'); if (st === 'sma') s.pending.push({ id: 'lulus_sma', vars: {} }); }
  else { const lv = st === 'kuliah' ? 's1' : st === 's2' ? 's2' : 'd3'; e.degrees.push({ level: lv, major: e.major! }); apply(s, { happiness: 12, smarts: 4 }); bump(s, 'gelar'); log(s, 'karier', `Wisuda! Kamu meraih gelar ${lv.toUpperCase()} ${MAJORS[e.major!].name}.`, 'big'); }
  return L;
}

/* ---------- pekerjaan & KPI ---------- */
export const avg = (j: Job) => (j.kpi[0] + j.kpi[1] + j.kpi[2]) / 3;
export const target = (j: Job) => Math.min(82, 48 + j.level * 7);
export const jobTitle = (s: Life) => s.job ? track(s.job.track).levels[s.job.level][0] : s.crime.prison ? 'Narapidana' : inSchool(s) ? (s.edu.stage === 'paketc' ? `Peserta ${stageName(s)}` : higher(s) ? 'Mahasiswa' : `Murid ${stageName(s)}`) : s.retired ? 'Pensiunan' : s.businesses.length ? 'Pengusaha' : s.fame.path ? { aktor: 'Aktor', musisi: 'Musisi', kreator: 'Kreator konten' }[s.fame.path] : s.freelance ? 'Pekerja lepas' : s.age < 2 ? 'Bayi' : s.age < 6 ? 'Balita' : 'Tidak bekerja';
export function applyJob(s: Life, id: string) { use(s, 'lamar:' + id); s.pending.push({ id: 'wawancara', vars: { track: id, nama: track(id).name, kantor: kantorLokal(s, id, track(id).companies) } }); }
export function interviewOdds(s: Life, id: string) {
  const t = track(id); return clamp(0.42 + (s.stats.smarts - (t.smarts ?? 35)) / 150 + s.jobYears * 0.008 + (t.talent && t.talent === s.talent ? 0.18 : 0) + (s.talent === 'bicara' ? 0.1 : 0) - s.crime.record.length * 0.12 - (s.market.regime === 'resesi' ? 0.15 : 0) - Math.max(0, s.age - 55) * 0.02, 0.05, 0.95);
}
export function hire(s: Life, id: string, company: string) {
  const t = track(id); const lv = trackBlockers(s, t).length === 0 && (s.count['peak:' + id] ?? 0) > 1 ? s.count['peak:' + id] - 1 : 0;
  const g = chance(s, 0.5) ? 'pria' as const : 'wanita' as const;
  s.job = { track: id, level: lv, years: 0, atLevel: 0, salary: Math.round(t.levels[lv][1] * range(s, 0.94, 1.1)), kpi: [50, 50, 50], boss: int(s, 40, 65), bossName: `${fname(s, g)} ${lname(s)}`, company, warned: false, focus: 0 };
  s.retired = false; bump(s, 'kerja'); log(s, 'karier', `Diterima sebagai ${t.levels[lv][0]} di ${company}, gaji ${money(s, s.job.salary)} per tahun.`, 'big'); apply(s, { happiness: 10 });
}
export function focus(s: Life, i: number) {
  use(s, 'fokus');
  return act(s, null, undefined, () => { const j = s.job!; const t = track(j.track); const g = int(s, 8, 14) * (has(s, 'ambisius') ? 1.3 : has(s, 'santai') ? 0.85 : 1) * (t.talent === s.talent ? 1.2 : 1); j.kpi[i] = clamp(j.kpi[i] + g); apply(s, { stress: t.stress * 0.6 + (has(s, 'ambisius') ? 1 : 0) }); return `Kamu fokus pada "${t.kpis[i]}": +${Math.round(g)}.`; });
}
export function office(s: Life, k: 'atasan' | 'santai' | 'gaji' | 'promosi' | 'keluar' | 'pensiun') {
  use(s, 'kantor:' + k); const j = s.job!; const t = track(j.track);
  if (k === 'atasan') return act(s, null, undefined, () => { const ok = chance(s, 0.75); apply(s, { boss: ok ? int(s, 6, 14) : -6 }); return ok ? `Kamu makan siang bersama ${j.bossName}. Obrolannya cair.` : `${j.bossName} merasa kamu menjilat.`; });
  if (k === 'santai') return act(s, null, undefined, () => { apply(s, { stress: -14, happiness: 5, kpi: -7 }); return 'Kamu mengerjakan seperlunya dan pulang tepat waktu.'; });
  if (k === 'gaji') return act(s, 'karier', undefined, () => {
    if (chance(s, clamp((avg(j) - 45) / 70 + (j.boss - 50) / 150, 0.03, 0.9))) { const r = range(s, 1.05, 1.16); j.salary = Math.round(j.salary * r); return { t: `Gajimu naik ${Math.round((r - 1) * 100)}% menjadi ${money(s, j.salary)}.`, tone: 'good' as const }; }
    apply(s, { boss: -7 }); return { t: `${j.bossName} menolak kenaikan gajimu.`, tone: 'bad' as const };
  });
  if (k === 'promosi') return act(s, 'karier', undefined, () => { if (promoOdds(s) > 0 && chance(s, promoOdds(s) + 0.1)) { promote(s); return { t: '', quiet: true }; } apply(s, { boss: -5, happiness: -3 }); return { t: 'Permintaan promosimu belum disetujui.', tone: 'bad' as const }; });
  if (k === 'pensiun') return act(s, 'karier', undefined, () => { s.pension = Math.round(j.salary * clamp(s.jobYears * 0.014, 0.05, 0.6)); const n = t.levels[j.level][0]; s.job = null; s.retired = true; apply(s, { stress: -25, happiness: 10 }); return { t: `Kamu pensiun sebagai ${n} setelah ${s.jobYears} tahun bekerja. Pensiunmu ${money(s, s.pension)} per tahun.`, tone: 'big' as const }; });
  return act(s, 'karier', undefined, () => { s.job = null; apply(s, { stress: -15 }); return `Kamu mengundurkan diri dari ${j.company}.`; });
}
export function promoOdds(s: Life) {
  const j = s.job; if (!j || j.level >= track(j.track).levels.length - 1 || j.atLevel < 2) return 0;
  const a = avg(j) - target(j); return a < 0 ? 0 : clamp(0.3 + a / 45 + (j.boss - 50) / 140 + j.atLevel * 0.04 - j.level * 0.05, 0.03, 0.92);
}
export function promote(s: Life) {
  const j = s.job!, t = track(j.track); j.level++; j.atLevel = 0; j.salary = Math.round(Math.max(j.salary * 1.08, t.levels[j.level][1] * range(s, 0.95, 1.1))); j.kpi = j.kpi.map(v => clamp(v - 12)) as Job['kpi'];
  s.count['peak:' + j.track] = j.level; bump(s, 'promosi'); if (t.levels[j.level][0] === 'Presiden') { bump(s, 'presiden'); apply(s, { fame: 50 }); } if (t.levels[j.level][0] === 'CEO') bump(s, 'ceo');
  apply(s, { happiness: 12, fame: ['atlet', 'model', 'politik', 'media'].includes(j.track) ? 9 : 0 }); log(s, 'karier', `Promosi! Kamu sekarang ${t.levels[j.level][0]} dengan gaji ${money(s, j.salary)}.`, 'big');
}
export function fire(s: Life, why: string) { if (!s.job) return; const c = s.job.company; s.job = null; bump(s, 'dipecat'); apply(s, { happiness: -14, stress: 10 }); log(s, 'karier', `Kamu diberhentikan dari ${c}. ${why}`, 'bad'); }
export function careerYear(s: Life): [string, number][] {
  const j = s.job; if (!j) return []; const t = track(j.track);
  j.years++; j.atLevel++; s.jobYears++;
  const base = 34 + s.stats.smarts * 0.22 + (t.talent === s.talent ? 10 : 0) + (100 - s.stress) * 0.08 + (t.looks ? (s.stats.looks - 60) * 0.4 : 0) + (t.health ? (s.stats.health - 60) * 0.3 : 0);
  j.kpi = j.kpi.map(v => clamp(v + (base - v) * 0.3 + gauss(s) * 4)) as Job['kpi'];
  apply(s, { stress: t.stress * 0.8 + j.level * 0.6 }); j.boss = clamp(j.boss + (avg(j) - target(j)) * 0.1 + gauss(s) * 3);
  if (t.id === 'guru') apply(s, { karma: 1 });
  const L: [string, number][] = [[`Gaji ${j.company}`, j.salary]]; const a = avg(j) - target(j);
  if (a > 12) L.push(['Bonus kinerja', Math.round(j.salary * clamp(a / 120, 0.05, 0.4))]); j.salary = Math.round(j.salary * 1.02);
  if (t.id === 'atlet' && s.age > 35) { fire(s, 'Tubuhmu tidak lagi kompetitif. Kamu gantung sepatu.'); return L; }
  if (promoOdds(s) > 0 && chance(s, promoOdds(s) * 0.55)) promote(s);
  else if (a < -22 || j.boss < 8) { if (j.warned && chance(s, 0.6)) fire(s, 'KPI-mu terlalu lama di bawah target.'); else { j.warned = true; log(s, 'karier', `Surat peringatan: KPI rata-rata ${Math.round(avg(j))}, target ${target(j)}.`, 'bad'); } }
  else j.warned = false;
  if (s.job && s.market.regime === 'resesi' && chance(s, 0.05)) fire(s, 'Resesi memaksa perusahaan memangkas karyawan.');
  return L;
}

/* ---------- freelance ---------- */
export const tier = (xp: number) => TIERS.reduce((a, t, i) => (xp >= t[1] ? i : a), 0);
export function startFreelance(s: Life, k: string) { return act(s, 'karier', undefined, () => { s.freelance = { skill: k, xp: s.count['fl:' + k] ?? 0, rating: 50, jobs: 0 }; return { t: `Kamu mulai kerja lepas di bidang ${FREELANCE[k].name}.`, tone: 'good' as const }; }); }
export const GIGS = [{ l: 'Proyek kecil', m: 1, r: 0.1, x: 4, tier: 0 }, { l: 'Proyek besar', m: 2.6, r: 0.27, x: 8, tier: 1 }, { l: 'Klien elit', m: 8, r: 0.42, x: 14, tier: 2 }];
export function gig(s: Life, i: number) {
  use(s, 'gig'); const f = s.freelance!, d = FREELANCE[f.skill], g = GIGS[i], tr = tier(f.xp);
  return act(s, null, undefined, () => {
    f.jobs++; bump(s, 'gig'); const c = pick(s, d.clients); const ok = chance(s, clamp(1 - g.r + (s.stats[d.stat] - 50) / 200 + tr * 0.07, 0.15, 0.97)); apply(s, { stress: 3 + i * 3 });
    if (!ok) { f.xp += 2; f.rating = clamp(f.rating - 9); return { t: `Revisi tanpa akhir untuk ${c}. Klien pergi tanpa membayar.`, tone: 'bad' as const }; }
    const pay = d.base * g.m * (1 + tr * 0.75) * (0.7 + f.rating / 160) * range(s, 0.8, 1.25); f.xp += g.x; f.rating = clamp(f.rating + 4 + i * 2); s.count['fl:' + f.skill] = f.xp; s.cash += pay;
    if (tier(f.xp) > tr) log(s, 'karier', `Reputasi freelance naik: ${TIERS[tr + 1][0]} di bidang ${d.name}.`, 'good');
    return { t: `Proyek untuk ${c} selesai. Bayaran ${money(s, pay)}.`, tone: 'good' as const };
  });
}

/* ---------- bisnis ---------- */
export function startBiz(s: Life, k: string) { const d = BUSINESSES[k]; use(s, 'biz'); return act(s, 'karier', undefined, () => { s.cash -= d.cost; const b: Business = { id: uid(s, 'b'), type: k, name: namaLokal(s, d.name, d.names), value: d.cost * 0.8, quality: int(s, 35, 55), market: int(s, 15, 30), staff: 2, age: 0, lastProfit: 0, manager: false, debt: 0 }; s.businesses.push(b); bump(s, 'usaha'); return { t: `Kamu membuka ${d.name.toLowerCase()} bernama ${b.name}.`, tone: 'big' as const }; }); }
export const bizCost = (b: Business) => Math.round(b.value * 0.08 + 300);
export function bizAct(s: Life, b: Business, k: 'mutu' | 'iklan' | 'rekrut' | 'manajer' | 'jual') {
  use(s, `biz:${b.id}:${k}`); const c = bizCost(b);
  return act(s, k === 'jual' || k === 'manajer' ? 'karier' : null, undefined, () => {
    if (k === 'jual') { const v = b.value * range(s, 0.9, 1.25); s.cash += v; s.businesses = s.businesses.filter(x => x.id !== b.id); if (v > 1e6) bump(s, 'exit'); return { t: `Kamu menjual ${b.name} seharga ${money(s, v)}.`, tone: 'big' as const }; }
    if (k === 'manajer') { b.manager = !b.manager; return b.manager ? `Kamu mempekerjakan manajer untuk ${b.name}. Labamu berkurang 15%, tapi stresmu ikut turun.` : `Kamu kembali mengurus ${b.name} sendiri.`; }
    s.cash -= c; if (k === 'mutu') b.quality = clamp(b.quality + int(s, 6, 13)); if (k === 'iklan') b.market = clamp(b.market + int(s, 6, 14) + s.fame.fame * 0.08); if (k === 'rekrut') { b.staff += Math.max(1, Math.round(b.staff * 0.3)); b.value *= 1.06; }
    return { mutu: `Mutu ${b.name} meningkat.`, iklan: `Kampanye iklan ${b.name} berjalan.`, rekrut: `${b.name} kini punya ${b.staff} karyawan.` }[k];
  });
}
export function bizYear(s: Life): [string, number][] {
  const L: [string, number][] = [];
  for (const b of [...s.businesses]) {
    const d = BUSINESSES[b.type]; b.age++; const reg = { normal: 0, boom: 0.12, resesi: -0.22 }[s.market.regime];
    const perf = (b.quality * 0.5 + b.market * 0.5) / 100 + reg + (d.major && s.edu.degrees.some(x => x.major === d.major) ? 0.05 : 0) + (s.edu.degrees.some(x => x.major === 'bisnis') ? 0.04 : 0) + gauss(s) * d.vol * 0.32 - 0.3;
    const profit = b.value * d.margin * 0.7 * perf * (s.talent === 'bisnis' ? 1.25 : 1) * (b.manager ? 0.85 : 1); b.lastProfit = Math.round(profit); L.push([`Laba ${b.name}`, profit]);
    const room = clamp(1 - Math.log10(Math.max(1, b.value / d.cost)) / 2, 0, 1); // makin besar, makin sulit tumbuh
    b.value = Math.max(200, b.value * (1 + clamp(perf * 0.55, -0.45, 0.6) * (perf > 0 ? room : 1))); b.quality = clamp(b.quality - int(s, 2, 6)); b.market = clamp(b.market - int(s, 2, 6)); if (!b.manager) apply(s, { stress: 5 });
    if (b.value < d.cost * 0.12) { s.businesses = s.businesses.filter(x => x !== b); bump(s, 'tutup'); apply(s, { happiness: -12 }); log(s, 'karier', `${b.name} gulung tikar.`, 'bad'); }
  }
  return L;
}
