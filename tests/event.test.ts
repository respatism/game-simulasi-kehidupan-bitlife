import { expect, it } from 'vitest';
import { resolve, viewEvent } from '../src/core/engine';
import { EVENTS } from '../src/data/events';
import { addChild, addPerson, marry } from '../src/systems/people';
import { hire, startFreelance, usahaBaru } from '../src/systems/career';
import { planHeist } from '../src/systems/crime';
import { invariants, mk } from './bot';

/** Setiap pilihan di setiap event dijalankan beberapa kali di atas kehidupan yang lengkap. */
it('semua pilihan di semua event bisa dijalankan', () => {
  let n = 0;
  for (const e of EVENTS) for (let c = 0; c < e.choices.length; c++) for (let k = 0; k < 6; k++) {
    const s = mk(k * 31 + c + 1); s.age = 40; s.year += 40; s.cash = 5e5; s.edu.hasSma = true;
    const jail = e.jail === 'only';
    const w = addPerson(s, 'pacar', { age: 38, gender: 'wanita' }); marry(s, w, false); addChild(s, w, { age: 8 });
    for (const kind of ['teman', 'musuh', 'mantan'] as const) addPerson(s, kind, { age: 65 });
    if (jail) s.crime.prison = { crime: 'Uji', sentence: 5, served: 2, behave: 50, respect: 20, gang: false, paroleTried: 0 };
    else { hire(s, 'kantor', 'PT Uji'); startFreelance(s, 'desain'); s.businesses.push(usahaBaru(s, 'warung', { value: 9e4, quality: 50, market: 50, staff: 4, age: 2 })); s.props.push({ ...s.listings[0], use: 'sewa' }); planHeist(s, 'emas'); }
    if (e.id === 'sidang') s.crime.trial = { crime: 'Uji', severity: 4 };
    const p = e.who?.(s) ?? (e.who ? s.people.find(q => q.kind === 'anak') : undefined);
    s.pending = [{ id: e.id, person: p?.id, vars: { track: 'kurir', nama: 'Kurir', kantor: 'PT', crime: 'Uji', severity: 4, target: 'Toko emas', bonus: 1 + k % 3, soal: 'Soal?', a: 'A', b: 'B', c: 'C', benar: 'A', kabar: 'Kabar.', batin: 'Batin.', pusaka: '', sebab: 'kecelakaan', sakit: 'kanker', gejala: 'Gejala.', lama: 2 } }];
    const v = viewEvent(s)!; expect(v.title + v.text + v.choices.map(x => x.label).join()).not.toMatch(/undefined|\{/);
    const r = resolve(s, c); expect(r, `${e.id}#${c}`).toBeTruthy(); expect(r!.text).not.toMatch(/undefined|\{/); invariants(s); n++;
  }
  console.log(EVENTS.length, 'event,', EVENTS.reduce((a, e) => a + e.choices.length, 0), 'pilihan,', EVENTS.reduce((a, e) => a + e.choices.reduce((x, c) => x + c.o.length, 0), 0), 'hasil,', n, 'percobaan');
});
