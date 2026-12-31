import { describe, expect, it } from 'vitest';
import { heirs, continueAs, estate } from '../src/core/life';
import { mk, invariants, live } from './bot';
describe('dinasti', () => it('melanjutkan garis keturunan sampai beberapa generasi', () => {
  let max = 0; for (let i = 0; i < 40; i++) { let s = live(mk(i * 7 + 3), true); for (let g = 0; g < 5; g++) { const h = heirs(s); if (!h.length) break; const e = estate(s); expect(e.share(h[0].person?.id)).toBeLessThanOrEqual(e.rest + 1); const n = continueAs(s, h[0]); invariants(n); expect(n.year).toBe(s.year); expect(n.dynasty.past.length).toBe(g + 1); expect(n.age).toBe(n.year - n.born); s = live(n, true); max = Math.max(max, s.gen); } } expect(max).toBeGreaterThanOrEqual(4);
}, 120000));
