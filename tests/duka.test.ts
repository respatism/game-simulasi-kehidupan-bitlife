import { describe, expect, it } from 'vitest';
import { ageUp, resolve, viewEvent } from '../src/core/engine';
import { continueAs, heirs } from '../src/core/life';
import { conformLife } from '../src/core/save';
import { EVENT_MAP } from '../src/data/events';
import { BATIN, CELAKA, KABAR, PUSAKA, REAKSI, SAKIT, type Reaksi } from '../src/data/duka';
import * as D from '../src/systems/duka';
import { addPerson, label } from '../src/systems/people';
import { weighted } from '../src/core/util';
import type { Life, Person } from '../src/core/types';
import { drain, invariants, live, mk } from './bot';
const dewasa = (n: number) => { const s = mk(n, 'id'); s.age = 35; s.year += 35; for (const p of s.people) p.age += 35; return s; };
const ibu = (s: Life) => s.people.find(p => p.kind === 'ibu')!;
/** Sebaran reaksi untuk ibu dengan kedekatan dan ikatan tertentu. */
const sebar = (close: number, ikat: number, cara: D.Cara = 'sakit', x: Partial<Person> = {}) => { const n: Record<string, number> = {}; for (let i = 1; i <= 400; i++) { const s = dewasa(i), p = ibu(s); s.stress = 20; Object.assign(p, { close, ikatan: ikat, trait: 'setia', seed: 14 }, x); const r = weighted(s, D.bobotDuka(s, p, cara), y => y[1])![0]; n[r] = (n[r] ?? 0) + 1 / 400; } return n; };
describe('duka', () => {
  it('data lengkap', () => {
    for (const r of Object.keys(REAKSI)) { expect(BATIN[r]?.length, r).toBeGreaterThan(0); expect(EVENT_MAP.get('duka_' + r)?.wafat, r).toBe(true); }
    for (const k of ['tua', 'sakit', 'celaka', 'mendadak', 'jauh', 'penjara', 'rantau', 'pendahulu']) expect(KABAR[k].length).toBeGreaterThan(1); expect(PUSAKA.rahasia.length).toBeGreaterThan(3); expect(CELAKA.length).toBeGreaterThan(20); expect(Object.keys(SAKIT).length).toBeGreaterThan(7);
  });
  it('reaksi mengikuti hubungan: dekat, asing, dan musuh yang diam-diam disayang', () => {
    const dekat = sebar(92, 85, 'celaka'), asing = sebar(8, 10), rahasia = sebar(8, 72); console.log('dekat', dekat, '\nasing', asing, '\ndiam-diam sayang', rahasia, '\nlawan', sebar(5, 20, 'mendadak', { kind: 'musuh', years: 9 }), '\nsudah pamit', sebar(85, 80, 'sakit', { pamit: true, age: 82 }));
    expect((dekat.hancur ?? 0) + (dekat.sedih ?? 0) + (dekat.matirasa ?? 0) + (dekat.marah ?? 0)).toBeGreaterThan(0.95); expect(dekat.takpeduli ?? 0).toBe(0);
    expect(asing.takpeduli).toBeGreaterThan(0.5); expect(asing.hancur ?? 0).toBe(0); expect(rahasia.menyesal).toBeGreaterThan(0.5); expect(rahasia.takpeduli ?? 0).toBeLessThan(0.15);
  });
  it('tidak peduli tidak mengubah suasana hati, penyesalan memukul keras', () => {
    const coba = (r: Reaksi, close: number, ikat: number) => { const s = dewasa(4), p = ibu(s); s.stats.happiness = 80; Object.assign(p, { close, ikatan: ikat, seed: 14, alive: false, wafat: { th: s.year, sebab: 'kanker', rasa: r, berat: 0 } }); D.ubahRasa(s, p, r); return { b: 80 - s.stats.happiness, duka: s.duka.length }; };
    expect(coba('takpeduli', 8, 8)).toEqual({ b: 0, duka: 0 }); const m = coba('menyesal', 8, 75); expect(m.b).toBeGreaterThan(20); expect(m.duka).toBe(1); expect(coba('ikhlas', 80, 75).b).toBeLessThan(coba('hancur', 80, 75).b);
  });
  it('semua reaksi, hubungan, dan cara pergi bisa dijalani sampai pulih', () => {
    for (const r of Object.keys(REAKSI) as Reaksi[]) for (const kind of ['ibu', 'anak', 'teman', 'musuh', 'kenalan', 'mantan', 'pasangan'] as const) for (const penjara of [false, true]) { const s = dewasa(9), p = addPerson(s, kind, { age: 60, close: 50 }); if (penjara) s.crime.prison = { crime: 'Uji', sentence: 5, served: 2, behave: 50, respect: 20, gang: false, paroleTried: 0 }; D.wafatkan(s, p, 'kanker', 'sakit', true); p.wafat!.rasa = r; D.sampaikan(s, p, 'sakit'); const n = viewEvent(s)!.choices.length; expect(n).toBeGreaterThan(1); const v = viewEvent(s)!; expect(v.text).not.toMatch(/\{|undefined/); expect(resolve(s, v.choices[0].i)!.text).not.toMatch(/\{|undefined/); D.kenang(s, p, 'surat'); invariants(s); }
  });
  it('sakit, kritis, dan pamit: rawatan menaikkan peluang hidup', () => {
    const hidup = (rawat: boolean) => { let n = 0; for (let i = 1; i <= 400; i++) { const s = dewasa(i), p = ibu(s); p.age = 60; p.health = 60; p.close = 10; p.ikatan = 0; p.seed = 14; s.age = 5; D.jatuhSakit(s, p, 'kanker'); for (let y = 0; y < 6 && p.alive; y++) { if (p.sakit) p.sakit.rawat = rawat; D.ajalYear(s, p); } n += +p.alive; } return n; }; const a = hidup(false), b = hidup(true); console.log('hidup 6 tahun setelah kanker', a / 400, 'dirawat', b / 400); expect(b).toBeGreaterThan(a * 1.15);
    let mati = 0, selamat = 0; for (let i = 1; i < 60; i++) { const s = dewasa(i), p = ibu(s); s.cash = 1e6; p.close = 80; while (p.alive && !s.pending.length) D.celaka(s, p, 'tertabrak saat menyeberang'); if (s.pending[0].id !== 'kritis') continue; resolve(s, i % 4); if (p.alive) selamat++; else { mati++; expect(p.wafat!.sebab).toBe('tertabrak saat menyeberang'); expect(s.pending[0].id).toMatch(/^duka_/); } } expect(mati).toBeGreaterThan(5); expect(selamat).toBeGreaterThan(5);
  });
  it('tidak ada yang hilang tanpa jejak, dan teman lama bisa kembali', () => {
    for (let i = 0; i < 25; i++) { const s = mk(i * 3 + 1), kenal = new Map<string, string>(); while (s.alive) { if (!ageUp(s)) { drain(s); continue; } drain(s); for (const p of s.people) kenal.set(p.id, p.name); for (const [id, n] of kenal) expect(s.people.some(p => p.id === id), n).toBe(true); } for (const p of s.people) if (!p.alive) { expect(p.wafat?.sebab, p.name).toBeTruthy(); expect(s.log.some(l => l.text.includes(p.name) && l.text.includes('meninggal'))).toBe(true); } }
    const s = dewasa(3), t = addPerson(s, 'teman', { age: 30, close: 2 }); while (t.kind === 'teman' && t.alive) { s.pending = []; ageUp(s); } expect(t.kind === 'kenalan' || !t.alive).toBe(true);
  });
  it('kakak tetap kakak setelah tiada; penerus mengenang pendahulunya; simpanan lama terbaca', () => {
    const s = dewasa(5), k = addPerson(s, 'saudara', { age: 37, gender: 'pria' }); D.wafatkan(s, k, 'stroke', 'mendadak', true); s.age += 10; s.year += 10; expect(label(s, k)).toBe('Kakak laki-laki');
    let ok = 0; for (let i = 1; i < 30 && ok < 5; i++) { const a = live(mk(i), true), h = heirs(a)[0]; if (!h) continue; const b = continueAs(a, h), m = b.people.find(p => p.tree === a.treeId)!; expect(m.alive).toBe(false); expect(m.wafat!.rasa).toBeTruthy(); expect(b.pending[0].person).toBe(m.id); drain(b); ok++; } expect(ok).toBe(5);
    const o = JSON.parse(JSON.stringify(s)); delete o.duka; for (const p of o.people) { delete p.ikatan; delete p.wafat; delete p.sakit; } const l = conformLife(o); expect(l.duka).toEqual([]); for (let i = 0; i < 8 && l.alive; i++) { l.pending = []; ageUp(l); invariants(l); }
  });
  it('angka kematian masuk akal', () => {
    const ortu: number[] = [], sebab: Record<string, number> = {}; let yatim = 0, popup = 0, hidup = 0, total = 0; for (let i = 1; i <= 150; i++) { const s = mk(i * 5); while (s.alive) { ageUp(s); popup += s.pending.filter(p => /^duka_|sakit_orang|kritis|pamit|kenangan/.test(p.id)).length; drain(s); } hidup++; total += s.people.filter(p => !p.alive).length; for (const p of s.people) if (!p.alive) { sebab[p.wafat!.sebab] = (sebab[p.wafat!.sebab] ?? 0) + 1; if (p.kind === 'ayah' || p.kind === 'ibu') { ortu.push(p.age); if (p.wafat!.th - s.born < 18) yatim++; } } }
    ortu.sort((a, b) => a - b); console.log('usia orang tua wafat p10/50/90', ortu[ortu.length / 10 | 0], ortu[ortu.length / 2 | 0], ortu[ortu.length * 0.9 | 0], 'sebelum pemain 18:', yatim, '/', ortu.length, 'cerita/hidup', (popup / hidup).toFixed(1), 'wafat/hidup', (total / hidup).toFixed(1), Object.entries(sebab).sort((a, b) => b[1] - a[1]).slice(0, 16)); expect(ortu[ortu.length / 2 | 0]).toBeGreaterThan(66); expect(ortu[ortu.length / 2 | 0]).toBeLessThan(86);
  });
});
