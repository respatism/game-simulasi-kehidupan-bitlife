import { expect, it } from 'vitest';
import { eligible, fill } from '../src/core/engine';
import { EVENTS } from '../src/data/events';
import { addChild, addPerson, marry } from '../src/systems/people';
import { mk } from './bot';
const hidup = (age: number, gender: 'pria' | 'wanita', seed = 5) => { const s = mk(seed); s.gender = gender; s.age = age; s.year += age; for (const p of s.people) p.age += age; return s; };
const id = (x: string) => EVENTS.find(e => e.id === x)!;
it('di setiap usia dan gender, tiap event punya pilihan yang wajar', () => {
  const buruk = new Set<string>();
  for (const g of ['pria', 'wanita'] as const) for (let u = 1; u <= 90; u++) { const s = hidup(u, g); if (u > 20) { const w = addPerson(s, 'pacar', { age: u }); marry(s, w, false); addChild(s, w, { age: Math.min(8, u - 18) }); }
    for (const k of ['teman', 'musuh', 'mantan'] as const) addPerson(s, k, { age: u });
    for (const e of EVENTS) { if (e.manual || u < (e.min ?? 0) || u > (e.max ?? 200)) continue; let ok = false; try { ok = !e.if || e.if(s); } catch { ok = false; } if (!ok) continue; const p = e.who?.(s); if (e.who && !p) continue;
      const n = e.choices.filter(c => !c.if || c.if(s, p)).length; if (n < Math.min(2, e.choices.length)) buruk.add(`${e.id} ${g} ${u}: ${n}`); } }
  expect([...buruk]).toEqual([]);
});
it('ronda dan panjat pinang mengikuti usia dan gender', () => {
  const cocok = (e: string, u: number, g: 'pria' | 'wanita') => { const s = hidup(u, g); s.country = 'id'; return eligible(s, id(e)); };
  const ronda = EVENTS.filter(e => /^id_ronda/.test(e.id)).map(e => e.id), agustus = EVENTS.filter(e => /^id_agustusan/.test(e.id)).map(e => e.id); expect(ronda.length).toBe(2); expect(agustus.length).toBe(3);
  for (const e of ronda) { expect(cocok(e, 10, 'pria') || cocok(e, 10, 'wanita') || cocok(e, 80, 'pria'), e).toBe(false); expect(cocok(e, 30, 'pria'), e).toBe(!/putri/.test(e)); expect(cocok(e, 30, 'wanita'), e).toBe(/putri/.test(e)); }
  for (const u of [4, 9, 14, 20, 40, 70]) for (const g of ['pria', 'wanita'] as const) { const s = hidup(u, g); s.country = 'id'; const ada = agustus.filter(e => cocok(e, u, g)); expect(ada.length, `${u}`).toBe(1); const panjat = id(ada[0]).choices.filter(c => (!c.if || c.if(s)) && /panjat pinang/i.test(c.l) && !/^Tonton/.test(c.l)); if (u < 15) expect(panjat.map(c => c.l), `${u} ${g}`).toEqual([]); }
});
it('teks menyesuaikan gender', () => {
  expect(fill(hidup(20, 'pria'), '{Hakama|Furisode}')).toBe('Hakama'); expect(fill(hidup(20, 'wanita'), '{Hakama|Furisode}')).toBe('Furisode');
});
it('event tentang anak menampilkan anak dengan usia yang cocok', () => {
  for (const u of [26, 35, 50]) { const s = hidup(u, 'wanita'); const w = addPerson(s, 'pacar', { age: u }); marry(s, w, false); for (const a of [1, 5, 10, 16]) if (u - a > 17) addChild(s, w, { age: a });
    for (const e of EVENTS) if (!e.manual && e.who && eligible(s, e)) { const p = e.who(s); if (p?.kind === 'anak') expect(p.alive, e.id).toBe(true); } }
});
