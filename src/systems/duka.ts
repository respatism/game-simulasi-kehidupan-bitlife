/** Sakit, celaka, kepergian, dan duka. Kedekatan adalah yang terlihat; ikatan adalah yang diam-diam tertinggal. */
import type { Life, Person, Result } from '../core/types';
import { BATIN, CELAKA, DITINGGAL, ISI_HATI, KABAR, KENANG, MENDADAK, PULIH, PUSAKA, REAKSI, SAKIT, SEMBUH, TERBUKA, WALI, type Kenang, type Reaksi } from '../data/duka';
import { COUNTRIES } from '../data/world';
import { lore, loreToken } from '../data/lore';
import { act, apply, bump, has, log } from '../core/effects';
import { cap, chance, clamp, int, money, pick, rnd, usable, use, weighted } from '../core/util';
import { addPerson, adat, alive, first, label } from './people';

const INTI = ['ayah', 'ibu', 'saudara', 'anak', 'pasangan', 'tunangan', 'pacar'], DARAH = ['ayah', 'ibu', 'saudara', 'anak'];
const isi = (s: Life, p: Person, t: string, v: Record<string, string> = {}) => cap(t.replaceAll('{n}', first(p)).replaceAll('{N}', first(p)).replace(/\{(\w+)\}/g, (m, k) => v[k] ?? loreToken(s, k) ?? m));
/** Ikatan batin 0–100: tumbuh pelan, pudar jauh lebih pelan daripada kedekatan. */
const dasar = (p: Person) => p.ikatan ?? (DARAH.includes(p.kind) ? 22 + p.close * 0.45 : p.close * 0.65);
export const ikatan = (p: Person) => clamp(dasar(p) + (DARAH.includes(p.kind) ? (p.seed % 37) - 14 : (p.seed % 21) - 10));
export const eratkan = (p: Person, n: number) => { p.ikatan = clamp(dasar(p) + n); };
export function ikatanYear(s: Life, p: Person) {
  const a = dasar(p), serumah = s.age < 16 && DARAH.includes(p.kind);
  p.ikatan = clamp(a + (p.close - a) * (p.close > a ? (serumah ? 0.12 : 0.07) : 0.022) + (p.kind === 'musuh' && p.years < 25 ? 0.9 : 0));
}
/** Kalimat samar tentang perasaan pemain yang sebenarnya. */
export const isiHati = (s: Life, p: Person) => { const x = ISI_HATI.find(([f]) => f(p.close, ikatan(p), p, s))![1]; return x[p.seed % x.length]; };
/** Cukup penting untuk mendapat cerita sendiri, bukan hanya catatan. */
export const berarti = (p: Person) => INTI.includes(p.kind) || p.kind === 'musuh' && p.close < 30 || ikatan(p) >= (p.kind === 'teman' ? 38 : 48);

/* ---------- sakit, celaka, dan ajal ---------- */
export function jatuhSakit(s: Life, p: Person, id?: string) {
  const k = id ?? weighted(s, Object.keys(SAKIT), x => { const d = SAKIT[x]; return p.age >= d.min && p.age <= (d.max ?? 200) ? d.w : 0; }); if (!k) return; const d = SAKIT[k]; p.sakit = { id: k, sev: 1, years: 0 }; if (!berarti(p)) return;
  if (!s.crime.prison && s.age >= 8 && !s.pending.some(x => x.id === 'sakit_orang')) s.pending.push({ id: 'sakit_orang', person: p.id, vars: { sakit: d.nama, gejala: isi(s, p, d.gejala) } });
  else log(s, 'relasi', `${siapa(s, p)} didiagnosis ${d.nama}.`, 'bad');
}
const siapa = (s: Life, p: Person) => `${first(p)}, ${label(s, p).toLowerCase()}mu,`;
/** Satu tahun nasib seseorang. */
export function ajalYear(s: Life, p: Person) {
  const rapuh = 1.7 - p.health / 100, obat = COUNTRIES[s.country].health, k = p.sakit;
  if (k) {
    const d = SAKIT[k.id]; k.years++; p.health = clamp(p.health - 3 * k.sev);
    if (chance(s, clamp(d.sembuh * obat * (k.rawat ? 1.9 : 1) * (p.age > 75 ? 0.5 : 1), 0, 0.95))) { delete p.sakit; p.health = clamp(p.health + 15); if (berarti(p)) { log(s, 'relasi', isi(s, p, pick(s, SEMBUH)), 'good'); apply(s, { happiness: p.close > 40 ? 6 : 1 }); } return; }
    if (chance(s, d.ganas * k.sev * (0.5 + rapuh * 0.5) * (k.rawat ? 0.55 : 1) * (p.age < 18 ? 0.35 : 1))) return wafatkan(s, p, d.nama, 'sakit');
    k.sev = Math.min(2.2, k.sev + 0.22); k.rawat = false;
    if (k.sev >= 1.4 && !p.pamit && berarti(p) && !s.crime.prison && s.age >= 8 && chance(s, 0.45) && !s.pending.some(x => x.id === 'pamit')) s.pending.push({ id: 'pamit', person: p.id, vars: { sakit: d.nama } });
  } else if (chance(s, (0.002 + Math.max(0, p.age - 42) * 0.0013) * rapuh)) jatuhSakit(s, p);
  const S = s.situasi?.jenis, risiko = 0.0019 * (p.age < 9 ? 0.25 : p.age < 30 && p.age > 16 ? 1.7 : p.age > 72 ? 2.6 : 1) * (/tambang|nelayan|prajurit|tentara|polisi|sopir|kurir|buruh/.test(p.job ?? '') ? 2 : 1) * (S === 'konflik' || S === 'wabah' ? 2.5 : 1);
  if (chance(s, risiko)) { const c = weighted(s, CELAKA, x => (p.age < x.min || p.age > x.max || x.situasi && x.situasi !== S || x.kerja && !x.kerja.test(p.job ?? '') ? 0 : x.w)); if (c) return celaka(s, p, c.t); }
  if (rnd(s) < 0.00002 * Math.exp(0.098 * p.age) * rapuh) { const tua = p.age >= 72 && chance(s, 0.55 + (p.age - 72) * 0.03); wafatkan(s, p, tua ? 'usia tua' : p.age < 25 ? 'kelainan jantung bawaan' : pick(s, MENDADAK), tua ? 'tua' : 'mendadak'); }
}
/** Sebagian kecelakaan memberi waktu: ia kritis, dan pemain bisa berbuat sesuatu. */
export function celaka(s: Life, p: Person, sebab: string) {
  if (berarti(p) && !s.crime.prison && s.age >= 10 && chance(s, 0.6)) { p.health = Math.min(p.health, 35); s.pending.push({ id: 'kritis', person: p.id, vars: { sebab } }); return; }
  if (chance(s, 0.55)) return wafatkan(s, p, sebab, 'celaka');
  p.health = clamp(p.health - 20); if (berarti(p)) log(s, 'relasi', `${siapa(s, p)} selamat dari ${sebab.startsWith('kecelakaan') ? sebab : `maut karena ${sebab}`}, dengan bekas luka dan cerita baru.`, 'bad');
}

export function rawatOrang(s: Life, p: Person): Result | void { if (!p.sakit || p.sakit.rawat || s.cash < 2500) return; return act(s, 'relasi', p, () => { p.sakit!.rawat = true; p.health = clamp(p.health + 6); eratkan(p, 3); apply(s, { cash: -2500, rel: 7, karma: 2 }, p); return { t: `Kamu membiayai perawatan ${first(p)} tahun ini. ${pick(s, ['Ia protes, lalu memelukmu.', 'Peluangnya untuk pulih kini lebih baik.', 'Ia berjanji akan menggantinya. Kalian tahu itu tidak perlu.'])}`, tone: 'good' as const }; }); }

/* ---------- reaksi batin ---------- */
export type Cara = 'tua' | 'sakit' | 'celaka' | 'mendadak' | 'pendahulu';
/** Bobot tiap reaksi: gabungan yang terlihat, yang terpendam, cara perginya, dan watak pemain. */
export function bobotDuka(s: Life, p: Person, cara: Cara): [Reaksi, number][] {
  if (s.age < 8) return [['kecil', 1]];
  const A = p.close, B = ikatan(p), K = p.kind, inti = INTI.includes(K), lama = p.sakit?.years ?? 0, tiba = cara === 'celaka' || cara === 'mendadak', rata = (A + B) / 2;
  const w: Record<Reaksi, number> = {
    hancur: Math.max(0, (A + B - 110) / 24) * (tiba ? 1.5 : cara === 'tua' ? 0.5 : 0.9) * (K === 'anak' ? 2.6 : K === 'pasangan' ? 1.6 : K === 'ibu' ? 1.2 : inti ? 1 : 0.4) * (p.pamit ? 0.6 : 1),
    sedih: clamp((rata - 26) / 22, 0, 1.6), ikhlas: A > 45 && !tiba && K !== 'anak' ? (p.pamit ? 2.6 : p.age > 78 ? 1.3 : 0.4) : 0,
    // dimusuhi atau dijauhi, tetapi ikatannya dalam
    menyesal: A < 48 && B > 34 ? clamp((B - A - 8) / 14, 0, 3.2) * clamp(B / 48, 0.5, 1.6) * (has(s, 'pencemas') ? 1.3 : 1) * (s.stats.karma > 65 ? 1.2 : 1) * (p.pamit ? 0.25 : 1) : 0,
    matirasa: (A > 55 ? 0.6 : B > 45 ? 0.45 : 0) * (s.stress > 65 ? 1.9 : 1) * (inti ? 1 : 0.3), marah: A > 38 ? (cara === 'celaka' ? 0.8 : lama < 2 && cara === 'sakit' ? 0.35 : 0.1) * (inti ? 1 : 0.4) : 0,
    lega: (lama >= 3 && A > 30 ? 0.9 : 0) + (A < 22 && B < 48 && inti && s.age >= 14 ? 0.7 : 0),
    takpeduli: A < 46 ? clamp((50 - B) / 15, 0, 2.6) * (A < 25 ? 1.25 : 0.7) * (has(s, 'licik') || s.stats.karma < 30 ? 1.5 : 1) : 0,
    puas: (K === 'musuh' || K === 'mantan' || A < 8) && B < 45 && s.age >= 14 ? (K === 'musuh' ? 1 : 0.35) * (s.stats.karma < 35 ? 2.4 : s.stats.karma > 65 ? 0.3 : 1) : 0,
    senyum: p.trait === 'humoris' && A > 48 && K !== 'anak' ? 1.5 : 0, lawan: K === 'musuh' && p.years >= 4 ? 1.3 : 0, kecil: 0,
  };
  const ada = (Object.entries(w) as [Reaksi, number][]).filter(x => x[1] > 0); return ada.length ? ada : [[B > 30 ? 'sedih' : 'takpeduli', 1]];
}
const BERAT: Record<Person['kind'], number> = { anak: 1.35, pasangan: 1.2, ibu: 1.05, ayah: 1, tunangan: 1.05, pacar: 0.85, saudara: 0.9, teman: 0.65, kenalan: 0.5, mantan: 0.5, musuh: 0.5, kerabat: 0.5 };
const beratDuka = (p: Person, r: Reaksi) => Math.round((r === 'menyesal' ? ikatan(p) : r === 'hancur' || r === 'matirasa' ? Math.max(p.close, ikatan(p)) : (p.close + ikatan(p)) / 2) * BERAT[p.kind]);
const teks = (D: Record<string, string[]>, k: string, ...x: string[]) => { const a = x.flatMap(y => D[`${k}.${y}`] ?? []); return [...a, ...a, ...(D[k] ?? [])]; };
/** Rasakan kehilangan: `kali` memperkuat atau meringankan saat ini, `bekas` mengatur berapa lama tinggalnya. */
export function rasakanDuka(s: Life, p: Person | undefined, kali = 1, bekas = 1, r = p?.wafat?.rasa as Reaksi | undefined) {
  if (!p?.wafat || !r || !REAKSI[r]) return; const R = REAKSI[r], b = p.wafat.berat ?? 40; apply(s, { happiness: R.b * b * kali, stress: R.t * b * kali }); if (r === 'puas') apply(s, { karma: -5 });
  const d = b * R.duka * bekas; s.duka = s.duka.filter(x => x.id !== p.id); if (d >= 6) s.duka.push({ id: p.id, nama: first(p), jenis: r, berat: Math.round(d), mulai: s.age });
}
/** Ganti reaksi setelah pilihan pemain membuka sesuatu yang lain. */
export const ubahRasa = (s: Life, p: Person | undefined, r: Reaksi, kali = 1, bekas = 1) => { if (p?.wafat) { p.wafat.rasa = r; p.wafat.berat = beratDuka(p, r); rasakanDuka(s, p, kali, bekas); } };

/* ---------- kepergian ---------- */
export function wafatkan(s: Life, p: Person, sebab: string, cara: Cara, diam = false) {
  if (!p.alive) return; const lama = label(s, p), inti = INTI.includes(p.kind), penting = berarti(p);
  const r = weighted(s, bobotDuka(s, p, cara), x => x[1])![0];
  p.alive = false; p.wafat = { th: s.year, sebab, rasa: r, berat: beratDuka(p, r) }; if (p.tree && s.dynasty.tree[p.tree]) s.dynasty.tree[p.tree].died = s.year; bump(s, 'ditinggal');
  if (p.pregnant && p.gender === 'wanita') { p.pregnant = false; delete s.flags.hamil; }
  const dingin = p.close < 38 && ikatan(p) >= 46, K = p.kind; let waris = '';
  if ((K === 'ayah' || K === 'ibu') && p.money > 500 && s.age >= 18) { const v = Math.round(p.money * 0.85 * (Math.max(p.close, dingin ? ikatan(p) : 0) / 100) / (1 + alive(s, 'saudara').length)); if (v > 100) { s.cash += v; waris = ` Kamu menerima warisan ${money(s, v)}.`; } }
  else if (K === 'pasangan' && p.money > 500) { s.cash += p.money * 0.8; waris = ` Warisannya untukmu ${money(s, p.money * 0.8)}.`; }
  if (penting && s.age >= 6 && K !== 'kenalan') { const a = dingin && K !== 'musuh' ? PUSAKA.rahasia : [...(PUSAKA[K] ?? []), ...(p.age >= 18 && p.close > 35 ? PUSAKA[p.trait] ?? [] : [])]; if (a.length) p.wafat.pusaka = pick(s, a); }
  log(s, 'relasi', `${lama}mu, ${p.name}, meninggal di usia ${p.age} tahun karena ${sebab}.${waris}`, 'bad');
  if (inti && !s.crime.prison && !diam) adat(s, lore(s).duka);
  // orang lain di rumah juga kehilangan
  const sisa = s.people.find(q => q.alive && (K === 'ayah' ? q.kind === 'ibu' : K === 'ibu' ? q.kind === 'ayah' : K === 'anak' ? q.kind === 'pasangan' : false));
  if (sisa) { sisa.health = clamp(sisa.health - int(s, 3, 9)); sisa.rasa = 'sedih'; sisa.rasaTh = s.age; if (chance(s, 0.7)) log(s, 'relasi', pick(s, DITINGGAL[sisa.kind])); }
  if (s.will.heir === p.id) delete s.will.heir;
  if (diam) return; if (!penting) { rasakanDuka(s, p); return; }
  sampaikan(s, p, cara);
}
/** Antrekan cerita kehilangan sesuai reaksinya. */
export function sampaikan(s: Life, p: Person, cara: Cara) {
  const w = p.wafat!, jauh = !INTI.includes(p.kind) && p.kind !== 'teman' || p.close < 18, k = cara === 'pendahulu' ? 'pendahulu' : s.crime.prison ? 'penjara' : s.country !== s.origin && DARAH.includes(p.kind) && p.kind !== 'anak' && chance(s, 0.6) ? 'rantau' : jauh && chance(s, 0.75) ? 'jauh' : cara;
  const sakit = p.sakit ? SAKIT[p.sakit.id].nama : w.sebab, v = { sebab: w.sebab, sakit };
  s.pending.push({ id: 'duka_' + w.rasa, person: p.id, vars: { kabar: isi(s, p, pick(s, KABAR[k]).replace(/\{n\}(?= [a-z])/, `{n}, ${label(s, p).toLowerCase()}mu,`), v), batin: isi(s, p, pick(s, teks(BATIN, w.rasa!, p.kind, cara))), pusaka: w.pusaka ? `Ia meninggalkan ${w.pusaka}.` : '' } });
}

/** Tokoh yang baru saja dimainkan, dilihat dari mata penerusnya. */
export function berpulang(s: Life, p: Person) { const r = weighted(s, bobotDuka(s, p, 'pendahulu'), x => x[1])![0]; p.wafat = { ...p.wafat!, rasa: r, berat: beratDuka(p, r) }; if (s.age >= 6) p.wafat.pusaka = pick(s, p.close < 38 && ikatan(p) >= 46 ? PUSAKA.rahasia : PUSAKA[p.kind] ?? PUSAKA.bijak); sampaikan(s, p, 'pendahulu'); }

/* ---------- tahun-tahun sesudahnya ---------- */
export function dukaYear(s: Life) {
  for (const d of [...s.duka]) {
    const p = s.people.find(q => q.id === d.id);
    if (d.jenis === 'matirasa') { if (s.age > d.mulai && p && s.age >= 8 && (chance(s, 0.6) || s.age - d.mulai > 2)) { d.jenis = 'sedih'; s.pending.push({ id: 'duka_tunda', person: p.id, vars: {} }); } continue; }
    apply(s, { happiness: -d.berat * 0.05, stress: d.berat * 0.035 }); d.berat *= REAKSI[d.jenis as Reaksi]?.pudar ?? 0.5;
    if (d.berat < 7) { s.duka = s.duka.filter(x => x !== d); if (p) log(s, 'relasi', isi(s, p, pick(s, PULIH)), 'good'); }
  }
  // anak yang kehilangan kedua orang tuanya tidak dibiarkan sendirian
  if (s.age < 18 && !alive(s, 'ayah', 'ibu').length && !s.flags.wali) { const w = alive(s, 'saudara').find(q => q.age >= 21) ?? addPerson(s, 'kerabat', { age: int(s, 32, 58), close: int(s, 40, 65) }); s.flags.wali = s.age || 1; log(s, 'relasi', isi(s, w, pick(s, WALI)), 'big'); }
  if (s.age >= 10 && !s.crime.prison && (s.cooldown.kenangan ?? -1) <= s.age) { const a = s.people.filter(p => !p.alive && p.wafat && p.wafat.th < s.year && ikatan(p) >= 42); if (a.length && chance(s, 0.11)) { const p = weighted(s, a, q => ikatan(q) / (1 + s.year - q.wafat!.th) + 2)!; s.cooldown.kenangan = s.age + 5; s.pending.push({ id: 'kenangan', person: p.id, vars: { lama: s.year - p.wafat!.th, pusaka: p.wafat!.pusaka ? `Di tanganmu ada ${p.wafat!.pusaka}.` : 'Di tanganmu ada foto lama yang ujungnya terlipat.' } }); } }
}
export function kenang(s: Life, p: Person, k: Kenang): Result | void {
  const id = `kenang:${p.id}`, K = KENANG[k]; if (p.alive || !usable(s, id) || s.age < K.min || K.bebas && s.crime.prison) return; use(s, id); bump(s, 'kenang');
  return act(s, 'relasi', undefined, () => {
    const d = s.duka.find(x => x.id === p.id), r = p.wafat?.rasa, dingin = ['takpeduli', 'puas', 'lega'].includes(r ?? '');
    if (dingin && k === 'ziarah' && p.close < 35 && DARAH.includes(p.kind) && chance(s, 0.3)) { ubahRasa(s, p, 'menyesal', 0.5, 0.7); return { t: `${pick(s, TERBUKA)} Kamu duduk di samping makam ${first(p)} sampai gelap.`, tone: 'bad' as const }; }
    if (d) { d.berat *= d.jenis === 'menyesal' ? 0.55 : 0.65; if (d.berat < 7) s.duka = s.duka.filter(x => x !== d); }
    apply(s, dingin ? {} : { stress: -5, happiness: d ? 3 : 2, karma: 1 }); return { t: isi(s, p, pick(s, dingin ? K.dingin : K.t)), tone: dingin ? 'neutral' as const : 'good' as const };
  });
}
export const sebutSebab = (p: Person) => cap(p.wafat?.sebab || 'sebab tidak tercatat');
