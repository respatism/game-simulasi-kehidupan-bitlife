import { describe, expect, it } from 'vitest';
import { addSibling } from '../src/core/life';
import { ageUp, fill } from '../src/core/engine';
import { conformLife, parseImport, rewind, snapshot, type SaveFile } from '../src/core/save';
import { CHALLENGES, progress } from '../src/data/challenges';
import { makeMaze, solve } from '../src/minigame/maze';
import { unit } from '../src/data/ekonomi';
import { money } from '../src/core/util';
import { mk, invariants, drain } from './bot';
describe('simpanan & mesin waktu', () => {
  const file = (): SaveFile => { const f: SaveFile = { app: 'lakon', v: 1, savedAt: 0, life: mk(11), snaps: [] }; for (let i = 0; i < 40 && f.life.alive; i++) { snapshot(f); ageUp(f.life); drain(f.life); } return f; };
  it('mundur memulihkan log & usia', () => { const f = file(); const s = f.snaps.at(-5)!; const log = f.life.log.slice(0, s.logLen); rewind(f, s); expect(f.life.age).toBe(s.age); expect(f.life.log).toEqual(log); expect(f.life.assisted).toBe(true); expect(f.snaps.every(x => x.year < s.year)).toBe(true); });
  it('checkpoint manual membawa log sendiri', () => { const f = file(); snapshot(f, true, 'A'); const n = f.life.log.length; const age = f.life.age; ageUp(f.life); rewind(f, f.snaps.find(s => s.manual)!); expect(f.life.log.length).toBe(n); expect(f.life.age).toBe(age); });
  it('ekspor-impor utuh; berkas rusak ditolak', () => { const f = file(); const t = JSON.stringify(f); expect(t.length).toBeLessThan(900000); console.log('ukuran simpanan', Math.round(t.length / 1024), 'KB'); expect(parseImport(t)[0]!.life).toEqual(f.life); expect(() => parseImport('{oops')).toThrow(); expect(() => parseImport('{"app":"lain"}')).toThrow(); const b = JSON.parse(t); delete b.life.market; b.life.stats.health = 'x'; invariants(conformLife(b.life)); });
});
describe('lain-lain', () => {
  it('labirin selalu bisa diselesaikan', () => { for (let i = 0; i < 60; i++) { const m = makeMaze(i * 991, i % 3); expect(solve(m)?.length).toBe(m.best); } });
  it('misi memakai progres yang valid', () => { const s = mk(3); for (const c of CHALLENGES) for (const p of progress(s, c)) expect(Number.isFinite(p.cur) && p.max > 0).toBe(true); });
  it('format uang', () => { expect(money({ country: 'id' }, 1000)).toBe('Rp1,82 juta'); expect(money({ country: 'us' }, 1e6 / unit('us') - 1)).toBe('$1 juta'); expect(money({ country: 'us' }, -50 / unit('us'))).toBe('−$50'); });
  it('event teks terisi', () => { const s = mk(1); expect(fill(s, 'halo {kota} {$5}')).toContain(s.city); addSibling(s, 1); });
});
