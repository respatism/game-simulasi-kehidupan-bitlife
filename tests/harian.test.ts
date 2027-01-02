import { afterAll, describe, expect, it } from 'vitest';
import { EVENTS } from '../src/data/events';
import { DUKA } from '../src/data/events/duka';
import { HARIAN } from '../src/data/events/harian';
import { ageUp, eligible, ingat, segar } from '../src/core/engine';
import { catatLihat, readProfile } from '../src/core/save';
import { COUNTRIES } from '../src/data/world';
import { drain, mk } from './bot';
afterAll(() => ingat([]));
/** Cerita duka mengikuti orang yang pergi, jadi memang boleh berulang. */
const KISAH = new Set(DUKA.map(e => e.id));
/** Main beberapa kehidupan berurutan; hasil: id event per kehidupan. */
const main = (n: number, pakai: boolean, sampai: number, benih = 1) => { const p = { ...readProfile(), lihat: [] as string[] }; ingat([]); const out: string[][] = []; for (let i = 0; i < n; i++) { const s = mk(benih * 1000 + i * 37, 'id'); const ids: string[] = []; while (s.alive && s.age < sampai) { ageUp(s); const a = s.pending.map(x => x.id).filter(x => !KISAH.has(x)); ids.push(...a); if (pakai) { catatLihat(p, a); ingat(p.lihat); } drain(s); } out.push(ids); } return out; };
const ulang = (L: string[][], jendela = 3) => { let u = 0, t = 0; L.forEach((a, i) => a.forEach(x => { t++; if (L.slice(Math.max(0, i - jendela), i).some(b => b.includes(x))) u++; })); return u / t; };
describe('event sehari-hari', () => {
  it('setiap usia punya banyak pilihan di setiap negara', () => {
    const min: string[] = []; for (const k of Object.keys(COUNTRIES)) for (let a = 1; a <= 90; a++) { const s = mk(4, k); s.age = a; s.edu.stage = a < 6 || a >= 18 ? 'none' : a < 12 ? 'sd' : a < 15 ? 'smp' : 'sma'; const n = EVENTS.filter(e => eligible(s, e)).length; if (k === 'id' && (a < 13 || a % 10 === 0)) min.push(`${a}:${n}`); expect(n, `${k} usia ${a}`).toBeGreaterThanOrEqual(25); } console.log(HARIAN.length, 'event harian,', EVENTS.length, 'total | per usia', min.join(' '));
  });
  it('kehidupan berurutan tidak mengulang event yang sama', () => {
    const tanpa = ulang(main(24, false, 13)), dengan = ulang(main(24, true, 13)), P = main(25, true, 80, 2), penuh = ulang(P, 1), polos = ulang(main(25, false, 80, 2), 1), dalam = P.reduce((a, x) => a + 1 - new Set(x).size / x.length, 0) / P.length; console.log('dalam satu hidup', dalam.toFixed(2), 'event/hidup', Math.round(P.flat().length / P.length), 'terulang dalam 3 kehidupan terakhir: tanpa ingatan', tanpa.toFixed(2), '| dengan', dengan.toFixed(2), '| satu hidup penuh dibanding hidup sebelumnya: tanpa', polos.toFixed(2), 'dengan', penuh.toFixed(2)); expect(dengan).toBeLessThan(0.05); expect(dengan).toBeLessThan(tanpa); expect(penuh).toBeLessThan(polos * 0.6); expect(dalam).toBeLessThan(0.05);
  }, 60000);
  it('yang baru dilihat paling jarang keluar', () => { ingat(['a', 'b', 'c']); expect(segar('a')).toBeGreaterThan(segar('b')); expect(segar('b')).toBeGreaterThan(segar('c')); expect(segar('z')).toBe(1); });
  it('teks tidak menyisakan format', () => { for (const e of HARIAN) for (const t of [e.title, e.text, ...e.choices.flatMap(c => [c.l, ...c.o.map(o => o.t)])]) { expect(t, e.id).not.toMatch(/[[\]~;=]/); expect(t.length, e.id).toBeGreaterThan(1); if (/\{n\}/.test(t)) expect(e.who, e.id).toBeTruthy(); } });
});
