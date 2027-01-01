import type { Choice, Fx, GameEvent, Life } from '../../core/types';
import type { Cat } from '../../core/types';
import { e } from '../events/dsl';
/** Profil budaya sebuah negara. Dipakai di teks event umum (token), menu Budaya, dan catatan tahunan. */
export interface Lore {
  /** kearifan lokal: nama, arti, efek kecil tiap tahun */
  nilai: [string, string, Fx]; pepatah: [string, string]; sapaan: string;
  makan: string; jajan: string; minum: string; warung: string; musik: string; ketua: string;
  /** sebutan sekolah untuk usia 6–11, 12–14, 15–17 */
  sekolah: [string, string, string];
  lahir: string; nikah: string; duka: string;
  rayakan: [string, string]; tradisi: [string, string, string, Fx];
  firma: string[];
  /** catatan sunyi: anak, dewasa, lansia */
  kecil: string[]; dewasa: string[]; tua: string[];
}
/** Event khas satu negara; hanya muncul bila pemain tinggal di sana. */
export const lokal = (co: string) => (id: string, cat: Cat, title: string, text: string, min: number, max: number, choices: Choice[], x: Partial<GameEvent> = {}): GameEvent =>
  e(`${co}_${id}`, cat, title, text, min, max, choices, { w: 22, cd: 12, ...x, if: (s: Life) => s.country === co && !s.crime.prison && (!x.if || x.if(s)) });
