import type { Fx } from '../../core/types';
type Pilihan = [string, string, Fx?];
/**
 * Akar budaya keluarga. Sengaja tidak mengubah atribut lahir: etnis memberi nama, adat, dan kisah,
 * bukan kecerdasan atau watak.
 */
export interface Etnis {
  nama: string; /** peluang relatif muncul di negaranya */ w: number; male: string[]; female: string[]; last: string[];
  makan: string; /** pegangan hidup: istilah, arti */ pegangan: [string, string]; /** nama, penjelasan, hasil */ tradisi: [string, string, string]; nikah: string;
  kisah: [string, string, number, number, ...Pilihan[]]; /** rentang rona kulit 0–5 */ rona?: [number, number];
}
const s = (x: string) => (x ? x.split(' ').map(y => y.replace(/_/g, '\u00a0')) : []);
/** Nama kosong berarti memakai daftar nama negaranya. `_` menjadi spasi tak terputus, supaya "I Wayan" tetap satu nama depan. */
export const et = (nama: string, w: number, male: string, female: string, last: string, makan: string, pegangan: Etnis['pegangan'], tradisi: Etnis['tradisi'], nikah: string, kisah: Etnis['kisah'], rona?: [number, number]): Etnis => ({ nama, w, male: s(male), female: s(female), last: s(last), makan, pegangan, tradisi, nikah, kisah, rona });
