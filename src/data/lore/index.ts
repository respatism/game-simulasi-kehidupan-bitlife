import type { GameEvent, Life } from '../../core/types';
import { any, c, cx, e, o } from '../events/dsl';
import { addPerson } from '../../systems/people';
import { ASEAN, EV_ASEAN } from './asean';
import { ASIA, EV_ASIA } from './asia';
import { EROPA, EV_EROPA } from './eropa';
import { BENUA, EV_BENUA } from './benua';
import { EV_LANJUT, LANJUT } from './lanjut';
import { EV_UTARA, UTARA } from './utara';
import type { Lore } from './types';
export type { Lore };
export const LORE: Record<string, Lore> = { ...ASEAN, ...ASIA, ...EROPA, ...BENUA, ...LANJUT, ...UTARA };
export const lore = (s: Pick<Life, 'country'>): Lore => LORE[s.country] ?? LORE.id;
/** Token budaya untuk teks event: {makan}, {jajan}, {asal_makan}, dan seterusnya. */
export function loreToken(s: Life, k: string): string | undefined {
  const a = k.startsWith('asal_'); const l = a ? LORE[s.origin] ?? LORE.id : lore(s); const key = a ? k.slice(5) : k;
  switch (key) { case 'makan': case 'jajan': case 'minum': case 'warung': case 'musik': case 'ketua': case 'sapaan': return l[key]; case 'sd': return l.sekolah[0]; case 'smp': return l.sekolah[1]; case 'sma': return l.sekolah[2]; case 'pepatah': return l.pepatah[0]; case 'rayakan': return l.rayakan[0]; default: return undefined; }
}
const rantau = (s: Life) => s.origin !== s.country && !s.crime.prison;
/** Kisah perantau: muncul bila tinggal di luar negara asal. */
export const EV_RANTAU: GameEvent[] = [
  e('rantau_rasa', 'relasi', 'Rasa rumah', 'Di gang sempit {kota}, kamu mencium aroma {asal_makan}. Seperti di rumah.', 5, 95, [c('Masuk dan pesan', o('Suapan pertama membuat matamu basah. Pemiliknya mengerti.', { happiness: 13, stress: -8, cash: -12 })), c('<12+>Belajar memasaknya sendiri', o('Asapnya memicu alarm, tapi rasanya hampir tepat.', { happiness: 9, smarts: 1 })), c('Undang tetangga mencicipi', o('Mereka membalas dengan membawakan {makan}.', { karma: 6, happiness: 9, run: s => { addPerson(s, 'teman', { age: Math.max(5, s.age), close: 62 }); } }))], { w: 9, cd: 7, if: rantau }),
  e('rantau_bahasa', 'umum', 'Salah kata', 'Kamu mencoba bahasa setempat di {warung}. Seisi ruangan terdiam, lalu tertawa.', 6, 80, [c('Ikut tertawa', o('Mereka mengajarimu kata yang benar, dan tiga kata yang tidak sopan.', { smarts: 3, happiness: 7 })), cx('Ikut kursus', { cost: 200 }, o('Enam bulan kemudian kamu bermimpi dalam bahasa itu.', { smarts: 6 })), c('Pakai bahasa isyarat selamanya', o('Tanganmu jadi sangat ekspresif.', { happiness: 2, stress: 3 }))], { w: 9, cd: 9, if: rantau }),
  e('rantau_rindu', 'relasi', 'Panggilan jarak jauh', 'Di negaramu sedang {asal_rayakan}. {n} menelepon, suaranya putus-putus.', 10, 95, [c('Rayakan lewat layar', o('Kalian makan bersama, terpisah ribuan kilometer.', { rel: 11, happiness: 6 })), cx('<18+>Pulang mendadak', { cost: 1400 }, o('{n} membuka pintu dan menjatuhkan sendoknya.', { rel: 22, happiness: 15 })), c('Biarkan berdering', o('Layarnya padam. Kamarmu mendadak sangat sunyi.', { rel: -9, happiness: -7 }))], { w: 9, cd: 5, who: any('ibu', 'ayah', 'saudara', 'anak'), if: rantau }),
];
export const EV_LORE: GameEvent[] = [...EV_ASEAN, ...EV_ASIA, ...EV_EROPA, ...EV_BENUA, ...EV_LANJUT, ...EV_UTARA, ...EV_RANTAU];
export const WILAYAH: [string, string[]][] = [['Asia Tenggara', Object.keys(ASEAN)], ['Asia dan Timur Tengah', [...Object.keys(ASIA), 'kp', 'ir']], ['Eropa', [...Object.keys(EROPA), 'es', 'gr', 'se', 'ru']], ['Amerika', ['us', 'ca', 'mx', 'br', 'ar', 'pe']], ['Afrika', ['eg', 'ma', 'ng', 'ke', 'za']], ['Oseania', ['au', 'nz']]];
