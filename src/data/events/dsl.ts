import type { Cat, Choice, Fx, GameEvent, Life, Outcome, Person, Tone } from '../../core/types';
import { clamp, pick } from '../../core/util';
type W = Outcome['w'];
/** outcome: teks, efek, bobot, nada */
export const o = (t: string, fx: Fx = {}, w: W = 1, tone?: Tone): Outcome => ({ t, fx, w, tone });
/** Awalan label membatasi pilihan: `<18+>`, `<6-12>`, `<-65>` (usia), `<pria>`, `<wanita>`, atau gabungan seperti `<wanita 18+>`. */
export function syaratLabel(l: string): Pick<Choice, 'l' | 'if'> {
  const m = /^<([^>]+)>(.+)$/.exec(l); if (!m) return { l }; let a = 0, b = 200, g = '';
  for (const x of m[1].split(' ')) { const u = /^(\d*)(-|\+)(\d*)$/.exec(x); if (x === 'pria' || x === 'wanita') g = x; else if (u) { a = +u[1] || 0; b = +u[3] || 200; } else throw new Error(`Syarat pilihan tidak dikenal: ${l}`); }
  return { l: m[2], if: s => s.age >= a && s.age <= b && (!g || s.gender === g) };
}
export const c = (l: string, ...os: Outcome[]): Choice => ({ ...syaratLabel(l), o: os });
export const cx = (l: string, x: Partial<Choice>, ...os: Outcome[]): Choice => ({ ...syaratLabel(l), o: os, ...x });
export const pria = (s: Life) => s.gender === 'pria', wanita = (s: Life) => s.gender === 'wanita';
export const e = (id: string, cat: Cat, title: string, text: string, min: number, max: number, choices: Choice[], x: Partial<GameEvent> = {}): GameEvent => ({ id, cat, title, text, min, max, choices, ...x });
/** bobot sukses berdasarkan stat: 0.2 – 1.8 */
export const by = (k: 'smarts' | 'looks' | 'health' | 'karma' | 'happiness', m = 1) => (s: Life) => clamp(0.2 + (s.stats[k] / 100) * 1.6, 0.05, 2) * m;
export const any = (...k: Person['kind'][]) => (s: Life) => { const a = s.people.filter(p => p.alive && k.includes(p.kind)); return a.length ? pick(s, a) : undefined; };
