import { describe, expect, it } from 'vitest';
import { eligible } from '../src/core/engine';
import { EVENTS } from '../src/data/events';
import * as X from '../src/systems/crime';
import * as F from '../src/systems/finance';
import type { Life } from '../src/core/types';
import { mk, live } from './bot';
describe('simulasi kehidupan', () => {
  const seen = new Set<string>();
  it('200 kehidupan aktif tanpa state mustahil', () => {
    const ls = Array.from({ length: 200 }, (_, i) => live(mk(i + 1), true, seen)); const ages = ls.map(l => l.age).sort((a, b) => a - b); const w = ls.map(F.netWorth).sort((a, b) => a - b);
    const q = (a: number[], p: number) => Math.round(a[Math.floor(a.length * p)]);
    console.log('usia p10/p50/p90', q(ages, .1), q(ages, .5), q(ages, .9), '| kekayaan p10/p50/p90/max', q(w, .1), q(w, .5), q(w, .9), Math.round(w.at(-1)!), '| nikah', ls.filter(l => l.count.nikah).length, 'penjara', ls.filter(l => l.count.dipenjara).length, 'bangkrut', ls.filter(l => l.count.bangkrut).length, 'promosi rata2', (ls.reduce((a, l) => a + (l.count.promosi ?? 0), 0) / 200).toFixed(1), 'fame>50', ls.filter(l => l.fame.fame > 50).length, 'heist', ls.filter(l => l.count.heist).length, 'rank5', ls.filter(l => l.crime.rank >= 5).length);
    expect(q(ages, .5)).toBeGreaterThan(60); expect(q(ages, .5)).toBeLessThan(92);
  }, 120000);
  it('400 kehidupan pasif', () => { const a = Array.from({ length: 400 }, (_, i) => live(mk(i + 9000), false, seen).age).sort((x, y) => x - y); console.log('pasif p50', a[200]); expect(a[200]).toBeGreaterThan(60); }, 60000);
  it('hampir semua event pernah muncul', () => { const miss = EVENTS.filter(e => !seen.has(e.id)).map(e => e.id); console.log(EVENTS.length, 'event; belum muncul:', miss.join(', ') || '-'); expect(miss.length).toBeLessThan(EVENTS.length * 0.12); });
  it('id event unik & konteks dipatuhi', () => {
    expect(new Set(EVENTS.map(e => e.id)).size).toBe(EVENTS.length); const s = mk(5); s.age = 30; s.edu.stage = 'none';
    const id = (l: Life) => EVENTS.filter(e => eligible(l, e)).map(e => e.id);
    expect(id(s)).not.toContain('atasan_marah'); expect(id(s)).not.toContain('jail_kantin'); expect(id(s)).not.toContain('nyontek'); expect(id(s)).not.toContain('paparazi');
    X.imprison(s, 'Uji', 5); expect(EVENTS.filter(e => eligible(s, e)).every(e => e.jail)).toBe(true);
  });
});
