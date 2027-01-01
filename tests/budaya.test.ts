import { expect, it } from 'vitest';
import { eligible, fill } from '../src/core/engine';
import { conformLife } from '../src/core/save';
import { EVENTS } from '../src/data/events';
import { EV_LORE, LORE, WILAYAH } from '../src/data/lore';
import { COUNTRIES } from '../src/data/world';
import { jalani, kantorLokal } from '../src/systems/budaya';
import { pindahKe } from '../src/systems/imigrasi';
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
  const k = kantorLokal(jp, 'kantor', ['X']); expect(LORE.jp.firma.some(f => k.includes(f))).toBe(true); expect(kantorLokal(id, 'kantor', ['X'])).toBe('X');
});
it('perantau: rindu rumah, tradisi asal, dan simpanan lama', () => {
  const s = mk(3, 'id'); s.age = 30; s.cash = 1e5; pindahKe(s, 'jp'); expect(s.origin).toBe('id'); expect(EVENTS.filter(e => eligible(s, e)).map(e => e.id)).toContain('rantau_rasa');
  jalani(s, 'jp'); jalani(s, 'id'); jalani(s, 'id'); expect(s.count.budaya).toBe(2);
  const lama = JSON.parse(JSON.stringify(mk(4, 'us'))); delete lama.origin; expect(conformLife(lama).origin).toBe('us');
});
it('seberapa sering budaya terasa dalam satu kehidupan', () => {
  const out: string[] = []; for (const k of KS) { let n = 0, kr = 0, yrs = 0; for (let i = 0; i < 6; i++) { const s = live(mk(700 + i * 7, k), false, new Set<string>()); yrs += s.age; n += Object.entries(s.count).filter(([c]) => c.startsWith(`ev:${s.country}_`) || c.startsWith(`ev:${k}_`)).reduce((a, [, v]) => a + v, 0); kr += s.stats.karma; } out.push(`${k}:${(n / 6).toFixed(1)}/${Math.round(yrs / 6)}th k${Math.round(kr / 6)}`); }
  console.log(out.join('  '));
  for (const x of out) expect(+x.split(':')[1].split('/')[0], x).toBeGreaterThan(2);
}, 60000);
import { daftarEtnis, ETNIS, etnisDari, EV_KISAH, seedWajah } from '../src/data/etnis';
import { continueAs, heirs, newLife } from '../src/core/life';
import { addChild, namaUntuk, newPerson, wed } from '../src/systems/people';
it('setiap negara punya etnis yang lengkap dan unik', () => {
  expect(Object.keys(ETNIS).sort()).toEqual([...KS].sort()); const judul = new Set<string>();
  for (const k of KS) { const d = daftarEtnis(k); expect(d.length, k).toBeGreaterThanOrEqual(3); expect(new Set(d.map(x => x[1].nama)).size).toBe(d.length);
    for (const [id, e] of d) { const n = namaUntuk(k, id); for (const a of [n.pria, n.wanita, n.last]) { expect(a.length, id).toBeGreaterThanOrEqual(4); expect(new Set(a).size, `${id}: ${a}`).toBe(a.length); expect(a.join('')).not.toContain('_'); } expect(e.kisah.length, id).toBeGreaterThanOrEqual(6); expect(e.nikah, id).toMatch(/[.!]$/); judul.add(id + e.kisah[0]); } }
  expect(judul.size).toBe(EV_KISAH.length); console.log(EV_KISAH.length, 'etnis');
});
it('etnis menentukan nama keluarga, kisah, dan pernikahan, tanpa mengubah atribut', () => {
  const buat = (etnis: string) => newLifeEt(etnis); const a = buat('id:jawa'), b = buat('id:papua'); expect(a.stats).toEqual(b.stats); expect(a.talent).toBe(b.talent);
  const ayah = b.people.find(p => p.kind === 'ayah')!; expect(etnisDari('id:papua')!.male).toContain(ayah.name.split(' ')[0]);
  b.age = 20; const ok = EVENTS.filter(e => eligible(b, e)).map(e => e.id); expect(ok).toContain('et_id_papua'); expect(ok).not.toContain('et_id_jawa');
  const p = newPerson(b, 'tunangan', { etnis: 'id:bali', age: 22 }); b.people.push(p); const r = wed(b, p, 0, false) as { t: string }; expect(r.t).toContain('yosim pancar'); expect(r.t).toContain('adat Bali'); expect(p.name.split(' ')[0]).toMatch(/^(I|Ni|Putu|Kadek|Gede|Komang|Luh)/);
});
it('akar keluarga diwariskan dan simpanan lama tetap terbuka', () => {
  const s = newLifeEt('id:minang'); s.age = 40; s.year += 40; pindahKe(s, 'jp'); const k = addChild(s, undefined, { age: 20 }); expect(k.etnis).toBe('id:minang'); const n = continueAs(s, heirs(s).find(h => h.person?.id === k.id)!); expect(n.etnis).toBe('id:minang'); expect(n.country).toBe('jp');
  const lama = JSON.parse(JSON.stringify(s)); delete lama.etnis; for (const p of lama.people) delete p.etnis; const t = conformLife(lama); expect(t.etnis).toBe(''); live(t, true);
  const r = { rng: 5 }; for (let i = 0; i < 50; i++) expect(seedWajah(r, 'id:papua')).toBeGreaterThan(0);
});
const newLifeEt = (etnis: string) => newLife({ first: 'Uji', last: 'Coba', gender: 'pria', country: 'id', etnis, city: 'Jakarta', likes: 'wanita', seed: 9, year: 2026 });
