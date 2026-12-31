import { expect, it } from 'vitest';
import { eligible, fill } from '../src/core/engine';
import { conformLife } from '../src/core/save';
import { EVENTS } from '../src/data/events';
import { EV_LORE, LORE, WILAYAH } from '../src/data/lore';
import { COUNTRIES } from '../src/data/world';
import { jalani, kantorLokal } from '../src/systems/budaya';
import { flee } from '../src/systems/crime';
import { live, mk } from './bot';
const KS = Object.keys(COUNTRIES);
const lokalDari = (k: string) => EV_LORE.filter(e => e.id.startsWith(k + '_'));

it('setiap negara punya profil, wilayah, dan minimal 4 event sendiri', () => {
  expect(Object.keys(LORE).sort()).toEqual([...KS].sort()); expect(WILAYAH.flatMap(w => w[1]).sort()).toEqual([...KS].sort());
  for (const k of KS) { expect(lokalDari(k).length, k).toBeGreaterThanOrEqual(4); expect(COUNTRIES[k].cities.length).toBeGreaterThan(k === 'sg' ? 0 : 2); }
});
it('event khas hanya muncul di negaranya', () => {
  for (const k of KS) for (let a = 5; a < 90; a += 4) { const s = mk(a, k); s.age = a; for (const e of EVENTS.filter(e => eligible(s, e) && EV_LORE.includes(e))) expect(e.id.startsWith(k + '_'), `${e.id} di ${k}`).toBe(true); }
});
it('teks umum memakai budaya setempat', () => {
  const jp = mk(1, 'jp'), id = mk(1, 'id'); expect(fill(jp, '{jajan} {warung} {sma} {osis}')).toBe('Onigiri konbini Kōkō ketua dewan siswa'); expect(fill(id, '{jajan} {warung} {sma} {osis}')).toBe('Gorengan warung SMA ketua OSIS');
  expect(LORE.jp.firma.some(f => kantorLokal(jp, 'kantor', ['X']).includes(f))).toBe(true); expect(kantorLokal(id, 'kantor', ['X'])).toBe('X');
});
it('perantau: rindu rumah, tradisi asal, dan simpanan lama', () => {
  const s = mk(3, 'id'); s.age = 30; s.cash = 1e5; flee(s, 'jp'); expect(s.origin).toBe('id'); expect(EVENTS.filter(e => eligible(s, e)).map(e => e.id)).toContain('rantau_rasa');
  jalani(s, 'jp'); jalani(s, 'id'); jalani(s, 'id'); expect(s.count.budaya).toBe(2);
  const lama = JSON.parse(JSON.stringify(mk(4, 'us'))); delete lama.origin; expect(conformLife(lama).origin).toBe('us');
});
it('seberapa sering budaya terasa dalam satu kehidupan', () => {
  const out: string[] = []; for (const k of KS) { let n = 0, kr = 0, yrs = 0; for (let i = 0; i < 6; i++) { const s = live(mk(700 + i * 7, k), false, new Set<string>()); yrs += s.age; n += Object.entries(s.count).filter(([c]) => c.startsWith(`ev:${s.country}_`) || c.startsWith(`ev:${k}_`)).reduce((a, [, v]) => a + v, 0); kr += s.stats.karma; } out.push(`${k}:${(n / 6).toFixed(1)}/${Math.round(yrs / 6)}th k${Math.round(kr / 6)}`); expect(n / 6, k).toBeGreaterThan(2); }
  console.log(out.join('  '));
}, 60000);
