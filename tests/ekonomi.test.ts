import { describe, expect, it } from 'vitest';
import { continueAs, heirs } from '../src/core/life';
import { conformLife } from '../src/core/save';
import { ageUp } from '../src/core/engine';
import { money } from '../src/core/util';
import { CHALLENGES } from '../src/data/challenges';
import { beban, DASAR, EKO, gajiLokal, KELAS, kerjaKelas, KERJA_NPC, peluangKelas, tukarUang, unit, unitUsd } from '../src/data/ekonomi';
import { COUNTRIES } from '../src/data/world';
import { netWorth } from '../src/systems/finance';
import { pindahKe } from '../src/systems/imigrasi';
import { kelasKeluarga, orangTua, pendapatanKeluarga, tetapkanKeluarga } from '../src/systems/keluarga';
import { addPerson, addChild } from '../src/systems/people';
import { drain, invariants, mk } from './bot';
const C = Object.keys(COUNTRIES), bulan = (c: string, p: number) => gajiLokal(c, p) * unit(c) / 12;
describe('ekonomi negara', () => {
  it('semua negara punya data yang masuk akal', () => { expect(Object.keys(EKO).sort()).toEqual([...C].sort()); for (const c of C) { expect(unit(c), c).toBeGreaterThan(0); expect(peluangKelas(c).reduce((a, b) => a + b, 0)).toBeCloseTo(1); for (let k = 0; k < 6; k++) for (const j of kerjaKelas(c, k)) expect(KERJA_NPC[j], j).toBeGreaterThan(0); } });
  it('gaji Indonesia sesuai kisaran nyata dan jauh di bawah negara maju', () => {
    const J = (p: number) => bulan('id', p) / 1e6; console.log('ID juta/bln: kasir', J(8500).toFixed(2), 'guru', J(22000).toFixed(2), 'programmer', J(45000).toFixed(2), 'dokter', J(55000).toFixed(2), 'spesialis', J(130000).toFixed(2), '| US $/bln kasir', bulan('us', 8500).toFixed(0), 'programmer', bulan('us', 45000).toFixed(0));
    expect(J(8500)).toBeGreaterThan(1.5); expect(J(8500)).toBeLessThan(2.6); expect(J(55000)).toBeGreaterThan(7); expect(J(55000)).toBeLessThan(11.5);
    const usd = C.map(c => [c, Math.round(unitUsd(c) * DASAR / 12)] as const).sort((a, b) => b[1] - a[1]); console.log('upah $/bln', usd.map(x => x.join(' ')).join(', '));
    expect(unitUsd('us') / unitUsd('id')).toBeGreaterThan(20); expect(unitUsd('sg')).toBeGreaterThan(unitUsd('my')); expect(unitUsd('my')).toBeGreaterThan(unitUsd('id')); expect(beban('id')).toBeGreaterThan(beban('us'));
  });
  it('pindah negara menukar harta dengan kurs, bolak-balik tanpa untung', () => {
    const s = mk(4, 'id'); s.age = 30; s.cash = 1e5; s.loan = 5000; s.holdings.IDXK = { qty: 10, avg: 20 }; const a = s.cash * unitUsd('id'), w = netWorth(s); pindahKe(s, 'us');
    expect(s.cash * unitUsd('us')).toBeCloseTo(a, 3); expect(netWorth(s)).toBeCloseTo(w * tukarUang('id', 'us'), 3); pindahKe(s, 'id'); expect(s.cash).toBeCloseTo(1e5, 3); expect(netWorth(s)).toBeCloseTo(w, 3);
  });
});
describe('keluarga', () => {
  it('kelas lahir beragam, cocok dengan pekerjaan orang tua, dan berubah', () => {
    for (const c of ['id', 'se', 'za', 'kp']) {
      const n = [0, 0, 0, 0, 0, 0], gaji: number[][] = [[], [], [], [], [], []]; let ubah = 0; const N = 200;
      for (let i = 0; i < N; i++) { const s = mk(i * 31 + 7, c), k = kelasKeluarga(s); n[k]++; gaji[k].push(pendapatanKeluarga(s)); expect(s.log[0].text).toContain(KELAS[k].lahir); while (s.alive && s.age < 18) { ageUp(s); drain(s); } if (kelasKeluarga(s) !== k) ubah++; }
      const r = gaji.map(x => x.length ? Math.round(x.reduce((a, b) => a + b, 0) / x.length) : 0); console.log(c, 'kelas', n.join('/'), 'gaji', r.join('/'), 'berubah sebelum 18:', ubah);
      expect(n.filter(x => x > 0).length).toBeGreaterThanOrEqual(5); expect(ubah).toBeGreaterThan(N * 0.15); expect(ubah).toBeLessThan(N * 0.75); expect(r[3]).toBeGreaterThan(r[1]);
    }
  }, 60000);
  it('misi keluarga miskin, penerus kaya, dan simpanan lama', () => {
    for (let i = 0; i < 40; i++) { const s = mk(i, 'id'); CHALLENGES.find(c => c.id === 'nol')!.setup!(s); expect(kelasKeluarga(s)).toBe(0); expect(s.log[0].text).toContain(KELAS[0].lahir); expect(s.log.some(l => l.text.includes(orangTua(s)[0].job!))).toBe(true); }
    const s = mk(8, 'id'); tetapkanKeluarga(s, 3); s.age = 50; s.year += 50; s.cash = 2e7; addChild(s, undefined, { age: 20 }); s.alive = false; expect(kelasKeluarga(continueAs(s, heirs(s)[0]))).toBe(5);
    const t = JSON.parse(JSON.stringify(mk(9, 'id'))); delete t.flags.ekonomi; t.flags.kelas = 3; t.people.forEach((p: { job?: string }) => { p.job = 'petani'; }); const l = conformLife(t); expect(kelasKeluarga(l)).toBe(4); ageUp(l); invariants(l); expect(l.flags.ekonomi).toBeDefined();
    const u = mk(10, 'us'); addPerson(u, 'teman', { age: 30 }); expect(money(u, 1000)).toMatch(/^\$/);
  });
});
