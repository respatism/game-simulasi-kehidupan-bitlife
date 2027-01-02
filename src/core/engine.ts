import type { Choice, Delta, GameEvent, Life, Outcome, PendingEvent, Person } from './types';
import { EVENTS, EVENT_MAP } from '../data/events';
import { apply, bump, log, rollOutcome, track } from './effects';
import { cap, chance, clamp, money, sample, weighted } from './util';
import { label, partner, peopleYear } from '../systems/people';
import { bizYear, lepasYear, careerYear, eduYear, jobTitle } from '../systems/career';
import { fameYear } from '../systems/fame';
import { crimeYear } from '../systems/crime';
import { healthYear } from '../systems/health';
import { financeYear, worthYear } from '../systems/finance';
import { loreToken, lore } from '../data/lore';
import { dukaYear } from '../systems/duka';
import { relasiYear } from '../systems/reaksi';
import { keluargaYear } from '../systems/keluarga';
import { imigrasiYear } from '../systems/imigrasi';
import { sunyiEtnis, tokenEtnis } from '../data/etnis';
import { budayaYear } from '../systems/budaya';
import { checkChallenge } from '../data/challenges';

/* ---------- kelayakan & pemilihan event ---------- */
export function eligible(s: Life, e: GameEvent): boolean {
  if (e.manual) return false;
  const jail = !!s.crime.prison;
  if (jail ? !e.jail : e.jail === 'only') return false;
  if (s.age < (e.min ?? 0) || s.age > (e.max ?? 200)) return false;
  if (e.once && s.count['ev:' + e.id]) return false;
  if ((s.cooldown[e.id] ?? -1) > s.age) return false;
  return !e.if || e.if(s);
}
/** Event yang dilihat pemain di semua kehidupannya, terlama dulu. Diisi oleh tampilan; kosong berarti tanpa pengaruh. */
let ingatan = new Map<string, number>();
export const ingat = (ids: string[]) => { ingatan = new Map(ids.map((id, i) => [id, (ids.length - i) / ids.length])); };
/** Makin baru dilihat, makin kecil peluangnya keluar lagi: mendekati 0 untuk yang terbaru, naik sampai sekitar 0,6 untuk yang terlama. */
export const segar = (id: string) => { const a = ingatan.get(id); return a === undefined ? 1 : 0.008 + 0.59 * a ** 3; };
const weight = (s: Life, e: GameEvent) => segar(e.id) * (typeof e.w === 'function' ? e.w(s) : e.w ?? 3) / (1 + (s.count['ev:' + e.id] ?? 0) * 0.6);
export function queueEvent(s: Life, e: GameEvent): boolean {
  let person: Person | undefined;
  if (e.who) { person = e.who(s); if (!person) return false; }
  s.pending.push({ id: e.id, person: person?.id, vars: e.vars?.(s, person) ?? {} }); return true;
}
export function drawEvents(s: Life) {
  let n = s.age < 1 ? 0 : s.age < 5 ? (chance(s, 0.75) ? 1 : 0) : 1 + (chance(s, 0.4) ? 1 : 0);
  let pool = EVENTS.filter(e => eligible(s, e));
  while (n > 0 && pool.length) {
    const e = weighted(s, pool, x => weight(s, x)); if (!e) break; pool = pool.filter(x => x !== e);
    if (queueEvent(s, e)) { s.cooldown[e.id] = s.age + (e.cd ?? 8); bump(s, 'ev:' + e.id); n--; }
  }
}
/** Buang event antrean yang tidak lagi masuk akal setelah pilihan sebelumnya. */
export function prune(s: Life) {
  if (!s.alive) { s.pending = []; return; }
  s.pending = s.pending.filter(p => {
    const e = EVENT_MAP.get(p.id); if (!e) return false;
    if (p.person && !s.people.some(q => q.id === p.person && (q.alive || e.wafat))) return false;
    if (p.id === 'sidang') return !!s.crime.trial;
    if (p.id.startsWith('heist_') && !s.crime.heist) return false;
    if (s.crime.prison ? !e.jail : e.jail === 'only') return false;
    return e.manual || !e.if || e.if(s);
  });
}

/* ---------- teks & resolusi ---------- */
export const personOf = (s: Life, p?: PendingEvent) => p?.person ? s.people.find(q => q.id === p.person) : undefined;
export function fill(s: Life, t: string, p?: Person, vars: PendingEvent['vars'] = {}): string {
  return cap(t.replace(/\{([^{}|]+)\|([^{}|]+)\}/g, (_, a: string, b: string) => (s.gender === 'pria' ? a : b)).replace(/\{\$(\d+)\}/g, (_, n) => money(s, +n)).replace(/\{(\w+)\}/g, (m, k: string) => {
    if (k in vars) return String(vars[k]).toLowerCase() === String(vars[k]) || k !== 'crime' && k !== 'target' ? String(vars[k]) : String(vars[k]).toLowerCase();
    switch (k) {
      case 'n': return p ? p.name.split(' ')[0] : 'seseorang';
      case 'rel': return p ? label(s, p).toLowerCase() : '';
      case 'kota': return s.city; case 'bos': return s.job?.bossName.split(' ')[0] ?? 'Atasanmu'; case 'biz': return s.businesses[0]?.name ?? 'usahamu';
      case 'prop': return (s.props.find(x => x.use === 'sewa') ?? s.props.at(-1))?.name ?? 'propertimu';
      case 'osis': return s.country === 'id' ? 'ketua OSIS' : 'ketua dewan siswa'; default: return loreToken(s, k) ?? tokenEtnis(s, k, p) ?? m;
    }
  }));
}
export interface EventView { e: GameEvent; person?: Person; title: string; text: string; choices: { c: Choice; i: number; label: string; locked: boolean }[] }
export function viewEvent(s: Life): EventView | null {
  const p = s.pending[0]; const e = p && EVENT_MAP.get(p.id); if (!e) return null; const person = personOf(s, p);
  return { e, person, title: fill(s, e.title, person, p.vars), text: fill(s, e.text, person, p.vars), choices: e.choices.map((c, i) => ({ c, i, label: fill(s, c.l, person, p.vars), locked: !!c.cost && c.cost > s.cash })).filter(x => !x.c.if || x.c.if(s, person)) };
}
export interface Resolved { title: string; text: string; tone: Outcome['tone']; deltas: Delta[] }
export function resolve(s: Life, idx: number): Resolved | null {
  const p = s.pending[0]; const e = p && EVENT_MAP.get(p.id); const c = e?.choices[idx]; if (!p || !e || !c || (c.cost && c.cost > s.cash)) return null;
  const person = personOf(s, p); const title = fill(s, e.title, person, p.vars); let text = ''; let o!: Outcome;
  const q = fill(s, e.text, person, p.vars);
  s.flags.__v = Number(p.vars.bonus ?? 0);
  const at = s.log.length;
  const deltas = track(s, person, () => { if (c.cost) s.cash -= c.cost; o = rollOutcome(s, c.o, person); text = fill(s, o.t, person, p.vars); if (o.fx) apply(s, o.fx, person); });
  delete s.flags.__v; s.pending.splice(s.pending.indexOf(p), 1);
  const good = deltas.reduce((a, d) => a + (d.money || ['Stres', 'Buron', 'Utang'].includes(d.k) ? 0 : d.v), 0);
  const tone = o.tone ?? (good >= 6 ? 'good' : good <= -8 ? 'bad' : 'neutral');
  // catat keputusan sebelum catatan turunannya (vonis, promosi, dan seterusnya)
  const entry = { age: s.age, year: s.year, cat: e.cat, tone, text: `${e.manual ? title + '. ' : q.length < 90 ? q + ' ' : title + '. '}${text}` };
  s.log.splice(at, 0, entry);
  if (s.stats.health <= 0 && !s.immortal && s.alive) die(s, e.id === 'kecelakaan' ? 'Kecelakaan lalu lintas' : 'Luka yang tak tertolong');
  prune(s); checkChallenge(s); return { title, text, tone, deltas };
}

/* ---------- siklus tahunan ---------- */
export function die(s: Life, cause: string) {
  s.alive = false; s.cause = cause; s.pending = []; const n = s.dynasty.tree[s.treeId]; if (n) { n.died = s.year; n.worth = s.worth.at(-1); n.note = jobTitle(s); }
  log(s, 'umum', `${s.first} ${s.last} wafat di usia ${s.age} tahun. Penyebab: ${cause.toLowerCase()}.`, 'big');
}
const QUIET: [number, number, string[]][] = [
  [0, 4, ['Kamu belajar berjalan sambil berpegangan pada kursi.', 'Kamu menolak semua sayur berwarna hijau.', 'Kamu tertawa setiap kali melihat kipas angin.', 'Kamu punya teman khayalan bernama Pak Bubu.']],
  [5, 12, ['Kamu mengumpulkan tutup botol dalam stoples.', 'Gigi susumu tanggal dan dilempar ke atap.', 'Kamu bercita-cita jadi astronaut minggu ini.']],
  [13, 17, ['{Suaramu|Tinggi badanmu} mulai berubah, begitu juga selera musikmu.', 'Kamu menghabiskan sore di lapangan dekat rumah.', 'Kamu menulis puisi yang tak akan kamu tunjukkan pada siapa pun.']],
  [18, 40, ['Kamu akhirnya paham cara kerja mesin cuci.', 'Tahun ini lewat secepat akhir pekan.', 'Kamu mengganti kasur. Hidup terasa lebih baik.', 'Kamu berlangganan tiga aplikasi dan lupa membatalkannya.', 'Kamu belajar memarkir mundur dalam satu kali coba.', 'Tanaman hiasmu bertahan hidup setahun penuh.', 'Kamu menghafal semua jalan tikus di kota ini.', 'Kamu mencoba bangun pagi. Bertahan sembilan hari.']],
  [41, 64, ['Kamu mulai suka bangun pagi.', 'Kacamata baca pertamamu tiba.', 'Kamu mengeluhkan musik zaman sekarang.', 'Punggungmu kini bisa meramal hujan.', 'Kamu menyimpan kantong plastik di dalam kantong plastik.', 'Lagu masa mudamu kini diputar di radio nostalgia.', 'Kamu memperbaiki keran sendiri dan menceritakannya ke semua orang.']],
  [65, 200, ['Kamu memberi makan burung setiap pagi.', 'Kamu bercerita kisah yang sama tiga kali, dan semua tetap mendengarkan.', 'Teh sore di teras jadi acara utama hari ini.', 'Kamu mengetik pesan dengan satu jari dan huruf besar semua.', 'Kamu tertidur di depan televisi dan menyangkalnya.', 'Semua orang di pasar kini memanggilmu dengan hormat.']],
];
export function ageUp(s: Life): boolean {
  if (!s.alive || s.pending.length) return false;
  // eduYear & sistem lain membaca pemakaian aksi tahun lalu, jadi `used` dikosongkan paling akhir
  s.age++; s.year++;
  const start = s.log.length;
  peopleYear(s);
  keluargaYear(s); relasiYear(s);
  const L = [...eduYear(s), ...careerYear(s), ...bizYear(s), ...fameYear(s), ...crimeYear(s)];
  lepasYear(s); financeYear(s, L);
  budayaYear(s);
  imigrasiYear(s);
  const cause = healthYear(s);
  dukaYear(s); worthYear(s); s.used = {};
  if (cause) { die(s, cause); checkChallenge(s); return true; }
  if (s.age === 18) log(s, 'umum', 'Kamu resmi dewasa. Tagihan pun mulai mengenal namamu.');
  if (s.age === 60 && s.job) log(s, 'karier', 'Kamu sudah bisa mengajukan pensiun dari menu Karier.');
  if (s.log.length === start || chance(s, 0.25)) { const q = QUIET.find(x => s.age >= x[0] && s.age <= x[1]); if (q && !s.crime.prison) { const seen = new Set(s.log.slice(-40).map(e => e.text)); const l = lore(s); const khas = [...(s.age < 5 ? [] : s.age < 13 ? l.kecil : s.age < 18 ? [] : s.age < 65 ? l.dewasa : l.tua), ...sunyiEtnis(s)]; const segar = khas.filter(t => !seen.has(t)); const fresh = segar.length && chance(s, 0.4) ? segar : q[2].filter(t => !seen.has(fill(s, t))); if (fresh.length) log(s, 'umum', fill(s, sample(s, fresh, 1)[0])); } else if (s.crime.prison) log(s, 'hukum', `Tahun ke-${s.crime.prison.served} dari ${s.crime.prison.sentence} di penjara.`); }
  drawEvents(s); prune(s); checkChallenge(s);
  if (partner(s)?.kind === 'pasangan') s.count.maxNikah = Math.max(s.count.maxNikah ?? 0, partner(s)!.years);
  s.stress = clamp(s.stress); return true;
}
