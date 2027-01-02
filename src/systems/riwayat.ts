import type { Gender, Life, Tokoh } from '../core/types';
import { chance, int } from '../core/util';
import { track } from '../data/careers';
import { acakEtnis, seedWajah } from '../data/etnis';
import { fname, lname } from './people';
/** Orang baru di sekolah, kantor, usaha, atau panggung: nama setempat dan wajah yang tetap. */
export function tokohBaru(s: Life, a: number, b: number, gender?: Gender): Tokoh { const g = gender ?? (chance(s, 0.5) ? 'pria' : 'wanita'), e = acakEtnis(s, s.country), last = lname(s, e); return { name: `${fname(s, g, e, last)} ${last}`, gender: g, seed: seedWajah(s, e), age: int(s, a, b) }; }
/** Akhiri pekerjaan sekarang dan catat di CV. */
export function tutupKerja(s: Life, k: string) { const j = s.job; if (!j) return; s.riwayat.push({ t: track(j.track).levels[j.level][0], c: j.company, a: j.mulai, b: s.age, k }); s.job = null; }
