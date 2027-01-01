import { describe, expect, it } from 'vitest';
import { AKSI, BUKA_KECIL, RASA, TANGGAP, UMUM, BOCAH, WATAK, PERAN, TERIMA, type Aksi } from '../src/data/reaksi';
import { PERSON_TRAITS } from '../src/data/world';
import { aksiUntuk, askMoney, gift, interaksi, relasiYear } from '../src/systems/reaksi';
import { addPerson } from '../src/systems/people';
import { invariants, mk } from './bot';
const dewasa = (seed: number) => { const s = mk(seed, 'id'); s.age = 30; s.year += 30; s.cash = 1e5; return s; };
describe('reaksi orang lain', () => {
  it('data lengkap', () => {
    const R = Object.keys(RASA), T = { ...TANGGAP, ...TERIMA }; for (const [k, a] of Object.entries(AKSI)) { expect(a.buka.length, k).toBeGreaterThan(3); for (const r of Object.keys(a.w)) expect(T[`${k}.${r}`] ?? UMUM[r], `${k}.${r}`).toBeTruthy(); }
    for (const r of R) { expect(UMUM[r], r).toBeTruthy(); expect(BOCAH[r], r).toBeTruthy(); }
    for (const k of Object.keys(TANGGAP)) { const [a, r] = k.split('.'); expect(AKSI[a as Aksi]?.w, k).toHaveProperty(r); } for (const k of Object.keys(WATAK)) { const [w, r] = k.split('.'); expect(PERSON_TRAITS).toContain(w); expect(R).toContain(r); } for (const k of Object.keys(PERAN)) expect(R).toContain(k.split('.')[1]); expect(Object.keys(BUKA_KECIL).length).toBeGreaterThan(8);
  });
  it('satu aksi menghasilkan banyak reaksi dan kalimat', () => {
    for (const k of Object.keys(AKSI) as Aksi[]) {
      const rasa = new Map<string, number>(), teks = new Set<string>(); let n = 0;
      for (let i = 0; i < 400; i++) { const s = dewasa(i); const p = addPerson(s, k === 'rayu' ? 'pacar' : 'teman', { age: 30, close: 20 + i % 70 }); if (!aksiUntuk(s, p).includes(k)) continue; const r = interaksi(s, p, k)!; expect(r.t).not.toMatch(/[{}]|undefined/); rasa.set(r.rasa!, (rasa.get(r.rasa!) ?? 0) + 1); teks.add(r.t); n++; invariants(s); }
      console.log(k, n, 'teks', teks.size, [...rasa].sort((a, b) => b[1] - a[1]).map(x => x.join(' ')).join(', ')); expect(rasa.size, k).toBeGreaterThanOrEqual(7); expect(teks.size / n, k).toBeGreaterThan(0.25);
    }
  });
  it('kedekatan dan amarah mengubah peluang', () => {
    const senang = (close: number, rasa?: string) => { let n = 0; for (let i = 0; i < 300; i++) { const s = dewasa(i); const p = addPerson(s, 'teman', { age: 30, close, trait: 'setia' }); if (rasa) { p.rasa = rasa; p.rasaTh = s.age; } interaksi(s, p, 'canda'); if (RASA[p.rasa as 'marah'].baik > 0) n++; } return n / 300; };
    const a = senang(90), b = senang(15), c = senang(90, 'murka'); console.log('peluang senang: dekat', a, 'jauh', b, 'dekat tapi murka', c); expect(a).toBeGreaterThan(b + 0.15); expect(a).toBeGreaterThan(c + 0.15); expect(a).toBeLessThan(0.97);
  });
  it('anak kecil, hadiah, minta uang, dan inisiatif orang lain', () => {
    const kata = new Set<string>(); for (let i = 0; i < 200; i++) {
      const s = dewasa(i), a = addPerson(s, 'anak', { age: 3, close: 80 }); expect(aksiUntuk(s, a)).not.toContain('hina'); expect(aksiUntuk(s, a)).not.toContain('rayu'); expect(interaksi(s, a, 'canda')!.t).not.toMatch(/undefined/);
      const p = addPerson(s, 'teman', { age: 40, close: 60, money: 20000 }); kata.add(gift(s, p, i % 3).rasa!); const u = s.cash; kata.add(askMoney(s, p).rasa!); expect(s.cash).toBeGreaterThanOrEqual(u); for (let j = 0; j < 5; j++) relasiYear(s); invariants(s);
      const b = mk(i, 'id'); b.age = 7; for (const q of b.people) for (const k of aksiUntuk(b, q)) { b.used = {}; if (b.people.includes(q)) interaksi(b, q, k); } invariants(b);
    } console.log('hadiah & uang:', [...kata].join(', ')); expect(kata.size).toBeGreaterThan(9);
  });
});
