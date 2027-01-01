import { h } from 'preact';
import { expect, it } from 'vitest';
import type { Rupa } from '../src/core/types';
import { continueAs, heirs, newLife } from '../src/core/life';
import { conformLife } from '../src/core/save';
import { CIRI, KULIT, KUNCI_RUPA, rapikanRupa, rupaAcak, rupaPenuh, URUT_KULIT, warisi } from '../src/data/rupa';
import { god } from '../src/systems/god';
import { addChild, addPerson } from '../src/systems/people';
import { Face } from '../src/ui/wajah';
import { mk } from './bot';
/** Jalankan komponen murni menjadi teks untuk memeriksa angka rusak. */
const teks = (v: any): string => v == null || typeof v === 'boolean' ? '' : Array.isArray(v) ? v.map(teks).join('') : typeof v !== 'object' ? String(v) : typeof v.type === 'function' ? teks(v.type(v.props)) : `<${String(v.type)} ${Object.entries(v.props ?? {}).filter(([k, x]) => k !== 'children' && x !== undefined).map(([k, x]) => `${k}=${x}`).join(' ')}>${teks(v.props?.children)}`;
const nama = { first: 'Uji', last: 'Coba', city: 'Bandung', likes: 'pria' as const };
const gambar = (p: Parameters<typeof Face>[0]) => teks(h(Face as any, p as any));
it('daftar ciri lengkap dan rupa selalu dalam rentang', () => {
  expect([...URUT_KULIT].sort()).toEqual(KULIT.map((_, i) => i)); for (const k of KUNCI_RUPA) if (CIRI[k].warna) expect(CIRI[k].warna!.length, k).toBe(CIRI[k].pilih.length);
  for (let s = 1; s < 400; s++) for (const g of ['pria', 'wanita'] as const) for (const e of ['id:jawa', 'gb:inggris', 'ng:hausa']) { const r = rupaPenuh(s, g, undefined, e, true); for (const k of KUNCI_RUPA) { expect(Number.isInteger(r[k]), k).toBe(true); expect(r[k]).toBeLessThan(CIRI[k].pilih.length); } if (g === 'wanita') expect(r.bulu).toBe(0); }
});
it('potret valid untuk semua usia, pilihan, dan suasana, serta berubah seiring usia', () => {
  for (let u = 0; u <= 110; u++) for (const g of ['pria', 'wanita'] as const) expect(gambar({ seed: u * 7 + 1, gender: g, age: u, looks: (u * 13) % 101, mood: (u * 29) % 101, health: (u * 17) % 101 })).not.toMatch(/NaN|undefined|Infinity/);
  for (const k of KUNCI_RUPA) CIRI[k].pilih.forEach((_, i) => expect(gambar({ seed: 9, gender: 'pria', age: 30, rupa: { [k]: i } as Rupa }), `${k} ${i}`).not.toMatch(/NaN|undefined/));
  const u = [1, 6, 15, 25, 50, 75].map(age => gambar({ seed: 9, gender: 'wanita', age })); expect(new Set(u).size).toBe(6);
});
it('penampilan hanya mengubah potret orang dewasa', () => {
  for (const age of [3, 9, 16]) expect(gambar({ seed: 9, gender: 'wanita', age, looks: 5 })).toBe(gambar({ seed: 9, gender: 'wanita', age, looks: 98 })); expect(gambar({ seed: 9, gender: 'wanita', age: 25, looks: 5 })).not.toBe(gambar({ seed: 9, gender: 'wanita', age: 25, looks: 98 }));
});
it('pemain tidak diberi penutup kepala tanpa memilihnya', () => { for (let s = 1; s < 200; s++) expect(rupaPenuh(s, 'wanita', undefined, 'id:aceh').kepala).toBe(0); });
it('rupa diwariskan, ikut ahli waris, dan tidak mengubah atribut', () => {
  const rupa: Rupa = { kulit: 2, hidung: 4, rambut: 15, warna: 9, kaca: 2 }, a = newLife({ ...nama, seed: 77, country: 'id', gender: 'wanita', rupa }), b = newLife({ ...nama, seed: 77, country: 'id', gender: 'wanita' }); expect(a.rupa).toEqual(rupa); expect(a.stats).toEqual(b.stats); expect(a.talent).toBe(b.talent); expect(a.dynasty.tree[a.treeId].rupa).toEqual(rupa); expect(a.people.find(p => p.kind === 'ayah')!.rupa!.kulit).toBe(2);
  a.age = 45; a.year += 45; const w = addPerson(a, 'pacar', { age: 45 }), k = addChild(a, w, { age: 20 }); expect(k.rupa).toBeTruthy(); expect(k.rupa!.rambut).toBeUndefined(); expect(k.rupa!.warna ?? 0).toBeLessThan(8); expect(a.dynasty.tree[k.tree!].rupa).toEqual(k.rupa);
  god.rupa(a, { hidung: 1 }, k); expect(a.dynasty.tree[k.tree!].rupa).toEqual({ hidung: 1 }); const n = continueAs(a, heirs(a).find(x => x.person?.id === k.id)!); expect(n.rupa).toEqual({ hidung: 1 });
  const x = rupaPenuh(1, 'pria', { kulit: 6 }), y = rupaPenuh(2, 'wanita', { kulit: 2 }); for (let s = 1; s < 50; s++) expect([6, 0, 1, 2]).toContain(warisi(s, x, y).kulit);
});
it('simpanan lama tanpa rupa tetap terbuka dan nilai asing dibuang', () => {
  const s = JSON.parse(JSON.stringify(mk(3))); delete s.rupa; for (const p of s.people) delete p.rupa; s.people[0].rupa = { hidung: 99, mata: 2, jahat: 1 }; const t = conformLife(s); expect(t.rupa).toEqual({}); expect(t.people[0].rupa).toEqual({ mata: 2 }); expect(t.people[1].rupa).toBeUndefined();
  expect(rapikanRupa('x')).toBeUndefined(); for (let i = 0; i < 200; i++) { const r = rupaAcak(Math.random, i % 2 ? 'pria' : 'wanita', 3); expect(rapikanRupa(r)).toEqual(r); }
});
