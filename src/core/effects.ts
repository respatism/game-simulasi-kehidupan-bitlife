import type { Cat, Delta, Fx, Life, Outcome, Person, Result, StatKey, Tone } from './types';
import { clamp, weighted } from './util';

export function log(s: Life, cat: Cat, text: string, tone: Tone = 'neutral') {
  s.log.push({ age: s.age, year: s.year, cat, tone, text });
}
export const has = (s: Life, t: string) => s.traits.includes(t);
export const bump = (s: Life, k: string, n = 1) => { s.count[k] = (s.count[k] ?? 0) + n; };
const STATS: StatKey[] = ['happiness', 'health', 'smarts', 'looks', 'karma'];
const FAMILY = ['ayah', 'ibu', 'saudara', 'anak', 'pasangan'];

export function apply(s: Life, fx: Fx, p?: Person) {
  for (const k of STATS) if (fx[k]) s.stats[k] = clamp(s.stats[k] + fx[k]!);
  if (fx.stress) s.stress = clamp(s.stress + fx.stress * (fx.stress > 0 && has(s, 'pencemas') ? 1.4 : 1));
  if (fx.cash) s.cash += fx.cash;
  if (fx.cashPct) s.cash += Math.max(0, s.cash) * fx.cashPct;
  if (fx.loan) s.loan = Math.max(0, s.loan + fx.loan);
  if (fx.rel && p) p.close = clamp(p.close + fx.rel * (fx.rel > 0 && has(s, 'karismatik') ? 1.3 : 1));
  if (fx.family) s.people.forEach(q => { if (q.alive && FAMILY.includes(q.kind)) q.close = clamp(q.close + fx.family!); });
  const f = s.fame;
  if (fx.fame) f.fame = clamp(f.fame + fx.fame);
  if (fx.fans) f.fans = Math.max(0, Math.round(f.fans * (1 + fx.fans)));
  if (fx.image) f.image = clamp(f.image + fx.image);
  if (fx.skill) f.skill = clamp(f.skill + fx.skill);
  if (fx.heat) s.crime.heat = clamp(s.crime.heat + fx.heat);
  if (fx.respect) {
    if (s.crime.prison) s.crime.prison.respect = clamp(s.crime.prison.respect + fx.respect);
    s.crime.respect = clamp(s.crime.respect + fx.respect);
  }
  if (fx.behave && s.crime.prison) s.crime.prison.behave = clamp(s.crime.prison.behave + fx.behave);
  if (s.job) {
    if (fx.kpi) s.job.kpi = s.job.kpi.map(v => clamp(v + fx.kpi!)) as [number, number, number];
    if (fx.boss) s.job.boss = clamp(s.job.boss + fx.boss);
  }
  if (fx.grades) s.edu.grades = clamp(s.edu.grades + fx.grades);
  if (fx.popular) s.edu.popular = clamp(s.edu.popular + fx.popular);
  if (fx.biz) s.businesses.forEach(b => { b.value = Math.max(0, b.value * (1 + fx.biz!)); });
  if (fx.xp && s.freelance) s.freelance.xp += fx.xp;
  if (fx.flag) s.flags[fx.flag] = s.age || 1;
  if (fx.unflag) delete s.flags[fx.unflag];
  if (fx.count) bump(s, fx.count);
  fx.run?.(s, p);
  settleCash(s);
}
/** Tagihan yang tak terbayar menjadi utang; di bawah 18 tahun ditanggung orang tua. */
export function settleCash(s: Life) { if (s.cash < 0) { if (s.age >= 18) s.loan -= s.cash; s.cash = 0; } }

type Probe = Record<string, number>;
const probe = (s: Life, p?: Person): Probe => ({
  Bahagia: s.stats.happiness, Sehat: s.stats.health, Cerdas: s.stats.smarts, Penampilan: s.stats.looks, Karma: s.stats.karma,
  Stres: s.stress, Uang: s.cash, Utang: s.loan + s.studentLoan, Hubungan: p?.close ?? 0,
  Fame: s.fame.fame, Citra: s.fame.image, Keahlian: s.fame.skill, Buron: s.crime.heat, Respek: s.crime.respect,
  Nilai: s.edu.grades, Populer: s.edu.popular, KPI: s.job ? (s.job.kpi[0] + s.job.kpi[1] + s.job.kpi[2]) / 3 : 0, Atasan: s.job?.boss ?? 0,
  Perilaku: s.crime.prison?.behave ?? 0,
});
/** Jalankan fungsi dan hitung perubahan yang terlihat pemain. */
export function track(s: Life, p: Person | undefined, fn: () => void): Delta[] {
  const a = probe(s, p); const job = s.job, jail = s.crime.prison, stage = s.edu.stage; fn(); const b = probe(s, p);
  return Object.keys(a).flatMap(k => {
    if ((k === 'KPI' || k === 'Atasan') && s.job !== job) return [];
    if (k === 'Perilaku' && s.crime.prison !== jail) return [];
    if ((k === 'Nilai' || k === 'Populer') && s.edu.stage !== stage) return [];
    const m = k === 'Uang' || k === 'Utang'; const v = b[k] - a[k];
    return Math.abs(v) >= (m ? 0.01 : 0.5) ? [{ k, v: m ? v : Math.round(v), money: m || undefined }] : [];
  });
}

export function rollOutcome(s: Life, outs: Outcome[], p?: Person): Outcome {
  return weighted(s, outs, o => (typeof o.w === 'function' ? o.w(s, p) : o.w ?? 1)) ?? outs[outs.length - 1];
}

/** Pembungkus standar untuk semua aksi pemain. */
export function act(s: Life, cat: Cat | null, p: Person | undefined, fn: () => string | { t: string; tone?: Tone; quiet?: boolean; rasa?: string }): Result {
  let r: ReturnType<typeof fn> = ''; const deltas = track(s, p, () => { r = fn(); });
  const o = typeof r === 'string' ? { t: r as string } : r as { t: string; tone?: Tone; quiet?: boolean; rasa?: string };
  if (cat && !o.quiet) log(s, cat, o.t, o.tone);
  return { t: o.t, tone: o.tone, rasa: o.rasa, deltas };
}
