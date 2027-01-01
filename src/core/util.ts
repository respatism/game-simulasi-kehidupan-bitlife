import type { Life } from './types';
import { COUNTRIES } from '../data/world';
import { EKO, unit } from '../data/ekonomi';

export const clamp = (n: number, a = 0, b = 100) => Math.max(a, Math.min(b, n));

/** mulberry32: status RNG tersimpan di state, jadi hasil bisa direproduksi saat pengujian. */
export function rnd(s: { rng: number }): number {
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const chance = (s: Life, p: number) => rnd(s) < p;
export const range = (s: { rng: number }, a: number, b: number) => a + rnd(s) * (b - a);
export const int = (s: { rng: number }, a: number, b: number) => Math.floor(range(s, a, b + 1));
export const pick = <T,>(s: { rng: number }, xs: readonly T[]): T => xs[Math.floor(rnd(s) * xs.length)];
export function weighted<T>(s: { rng: number }, xs: readonly T[], w: (x: T) => number): T | undefined {
  const total = xs.reduce((a, x) => a + Math.max(0, w(x)), 0);
  if (total <= 0) return undefined;
  let r = rnd(s) * total;
  for (const x of xs) { const k = Math.max(0, w(x)); if (k > 0 && (r -= k) < 0) return x; }
  return undefined;
}
export function sample<T>(s: { rng: number }, xs: readonly T[], n: number): T[] {
  const a = [...xs]; const out: T[] = [];
  while (a.length && out.length < n) out.push(a.splice(Math.floor(rnd(s) * a.length), 1)[0]);
  return out;
}
/** distribusi mendekati normal, rata-rata 0, simpangan ±1 */
export const gauss = (s: { rng: number }) => (rnd(s) + rnd(s) + rnd(s) + rnd(s) - 2) * 1.73;
export const uid = (s: { uid: number }, p = 'x') => `${p}${++s.uid}`;

/** Batas 'n' kali per tahun untuk sebuah aksi. */
export const usable = (s: Life, id: string, max = 1) => (s.used[id] ?? 0) < max;
export const use = (s: Life, id: string) => { s.used[id] = (s.used[id] ?? 0) + 1; };

const UNITS: [number, string][] = [[1e15, ' kuadriliun'], [1e12, ' triliun'], [1e9, ' miliar'], [1e6, ' juta'], [1e3, ' ribu']];
export function money(s: Pick<Life, 'country'>, v: number): string {
  const c = COUNTRIES[s.country] ?? COUNTRIES.id;
  let n = Math.abs(v * unit(EKO[s.country] ? s.country : 'id')); const neg = v < 0 && n >= 1 ? '−' : '';
  // naikkan ke satuan berikutnya bila pembulatan menghasilkan "1.000 juta"
  for (const [u, l] of UNITS) if (n >= u * 0.9995) {
    n /= u; const d = n >= 100 ? 0 : n >= 10 ? 1 : 2;
    return `${neg}${c.cur}${n.toLocaleString('id-ID', { maximumFractionDigits: d })}${l}`;
  }
  return `${neg}${c.cur}${Math.round(n).toLocaleString('id-ID')}`;
}
export const num = (n: number) => {
  for (const [u, l] of UNITS) if (n >= u * 0.9995 && u >= 1e6) return (n / u).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + l;
  return Math.round(n).toLocaleString('id-ID');
};
export const pct = (n: number) => `${Math.round(n * 100)}%`;
export const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const full = (s: Pick<Life, 'first' | 'last'>) => `${s.first} ${s.last}`.trim();
