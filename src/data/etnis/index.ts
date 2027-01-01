import type { GameEvent, Life, Person } from '../../core/types';
import { chance, int, weighted } from '../../core/util';
import { any, c, cx, e, o } from '../events/dsl';
import { ASIA_ET } from './asia';
import { BARAT_ET } from './barat';
import { NUSANTARA } from './nusantara';
import type { Etnis } from './types';
export type { Etnis };
/** Negara → kunci → etnis. Id lengkapnya `negara:kunci`, misalnya `id:sunda`. */
export const ETNIS: Record<string, Record<string, Etnis>> = { ...NUSANTARA, ...ASIA_ET, ...BARAT_ET };
export const daftarEtnis = (co: string): [string, Etnis][] => Object.entries(ETNIS[co] ?? {}).map(([k, v]) => [`${co}:${k}`, v]);
export const etnisDari = (id?: string): Etnis | undefined => { const [co, k] = (id ?? '').split(':'); return ETNIS[co]?.[k]; };
export const negeriEtnis = (id: string) => id.split(':')[0];
export const acakEtnis = (s: { rng: number }, co: string): string => weighted(s, daftarEtnis(co), x => x[1].w)?.[0] ?? '';
/** Pasangan orang tua biasanya seetnis, kadang campuran. */
export const etnisLain = (s: Life, id: string): string => (chance(s, 0.78) ? id : acakEtnis(s, s.country));
const rona = (seed: number) => Math.floor(Math.abs(Math.sin(seed * 2 * 0.7131) * 1e4)) % 6; // sama dengan rumus kulit di ui/art.tsx
/** Seed wajah yang ronanya wajar untuk etnis itu. Rentangnya sengaja lebar. */
export function seedWajah(s: { rng: number }, id?: string): number {
  const [a, b] = etnisDari(id)?.rona ?? [1, 4]; let n = int(s, 1, 1e9); if (etnisDari(id)) for (let i = 0; i < 40 && (rona(n) < a || rona(n) > b); i++) n = int(s, 1, 1e9); return n;
}
export function tokenEtnis(s: Life, k: string, p?: Person): string | undefined {
  const a = etnisDari(s.etnis); const b = etnisDari(p?.etnis);
  switch (k) { case 'etnis': return a?.nama ?? 'keluargamu'; case 'etnis_n': return b?.nama ?? 'lain'; case 'akar_makan': return a?.makan ?? 'masakan rumah'; case 'akar_makan_n': return b?.makan ?? 'masakan keluarganya'; case 'akar_tradisi': return a?.tradisi[0] ?? 'tradisi keluarga'; case 'pegangan': return a?.pegangan[0] ?? 'Jujur dan tekun'; case 'arti': return a?.pegangan[1] ?? 'Itu sudah cukup.'; default: return undefined; }
}
/** Catatan sunyi yang berakar pada keluarga, untuk semua usia. */
export const sunyiEtnis = (s: Life): string[] => { const a = etnisDari(s.etnis); return !a || s.age < 4 ? [] : s.age < 18 ? [`Dapur rumahmu wangi ${a.makan} sepanjang sore.`, `"${a.pegangan[0]}," kata orang tuamu. ${a.pegangan[1]}`] : [`Kamu memasak ${a.makan} dan rumah terasa penuh lagi.`, `Kamu mendengar dirimu berkata, "${a.pegangan[0]}." Persis seperti orang tuamu dulu.`]; };

const bebas = (s: Life) => !s.crime.prison; const punya = (s: Life) => !!etnisDari(s.etnis) && bebas(s);
/** Satu kisah khas per etnis, dibentuk dari datanya. */
export const EV_KISAH: GameEvent[] = Object.keys(ETNIS).flatMap(co => daftarEtnis(co).map(([id, x]) => {
  const [title, text, min, max, ...p] = x.kisah;
  return e(`et_${id.replace(':', '_')}`, 'umum', title, text, min, max, p.map(([l, t, fx]) => c(l, o(t, fx))), { w: 11, cd: 16, if: s => s.etnis === id && bebas(s), ...(text.includes('{n}') ? { who: any('saudara') } : {}) });
}));
/** Kisah bersama: satu teks, dibaca lewat akar keluarga masing-masing. */
export const EV_AKAR: GameEvent[] = [
  e('akar_resep', 'relasi', 'Resep tanpa takaran', '{n} akhirnya mengajarimu memasak {akar_makan}. "Takarannya? Secukupnya."', 8, 60, [c('Catat diam-diam', o('"Secukupnya" ternyata tiga sendok dan satu doa.', { smarts: 2, rel: 9, happiness: 6 })), c('Pakai perasaan', o('Percobaan pertama asin. Ia tetap menghabiskannya.', { rel: 12, happiness: 7 })), c('Tambahkan idemu sendiri', o('Hening sejenak. Lalu ia menyodorkan piringnya lagi.', { rel: 7, happiness: 9 }))], { w: 7, cd: 30, who: any('ibu', 'ayah'), if: punya }),
  e('akar_kelas', 'umum', 'Hari budaya', 'Semua murid diminta membawa sesuatu dari rumah. Kamu memilih cerita tentang keluarga {etnis}.', 7, 16, [c('Peragakan: {akar_tradisi}', o('Dua menit gugup, lalu seisi kelas ikut mencoba.', { popular: 8, happiness: 9, skill: 3 })), c('Bawa {akar_makan}', o('Habis sebelum bel. Gurumu minta resepnya.', { popular: 7, happiness: 7, family: 3 })), c('Tukar cerita dengan teman sebangku', o('Keluarga kalian jauh berbeda, dan lucunya sama-sama cerewet.', { smarts: 2, happiness: 6, run: s => { s.edu.popular = Math.min(100, s.edu.popular + 3); } }))], { w: 9, cd: 20, if: s => punya(s) && s.edu.stage !== 'none' }),
  e('akar_bahasa', 'relasi', 'Kata yang hilang', '{n} memakai sebuah kata lama yang tidak kamu pahami. "Tak ada terjemahannya," katanya.', 9, 55, [c('Minta diajari', o('Kalian membuat daftar: satu kata setiap Minggu.', { rel: 12, smarts: 3 })), c('Rekam suaranya', o('Bertahun-tahun lagi, rekaman itu tak ternilai.', { rel: 8, karma: 3 })), c('Karang artinya sendiri', o('Ia tertawa sampai batuk, lalu setuju dengan artimu.', { rel: 9, happiness: 8 }))], { w: 7, cd: 30, who: any('ayah', 'ibu'), if: punya }),
  e('akar_album', 'relasi', 'Album di laci bawah', 'Kamu menemukan foto buyutmu. Matanya persis matamu.', 12, 90, [c('Telusuri siapa namanya', o('Namanya punya arti: {pegangan}. Setidaknya begitulah hidupnya dikenang.', { family: 9, smarts: 3, happiness: 6 })), c('Pajang di ruang tamu', o('Setiap tamu bertanya, dan setiap kali ceritanya bertambah panjang.', { family: 7, happiness: 6 })), c('Tirukan posenya', o('Dua foto bersebelahan, seabad jaraknya.', { happiness: 9, family: 5 }))], { w: 6, cd: 40, if: punya }),
  e('akar_beda', 'relasi', 'Dua dapur', 'Keluargamu {etnis}, keluarga {n} {etnis_n}. Hari raya ini kalian harus memilih makan di mana.', 18, 75, [c('Masak {akar_makan} dan {akar_makan_n}', o('Meja itu penuh sesak. Kedua ibu bertukar resep.', { rel: 13, family: 7, happiness: 9, stress: 3 })), c('Ke keluarganya dulu', o('Kamu disambut seperti anak sendiri, termasuk dimarahi.', { rel: 11, karma: 3 })), c('Ciptakan tradisi kalian sendiri', o('Piama, sisa kue, dan film lama. Sempurna.', { rel: 10, happiness: 10, stress: -6 }))], { w: 10, cd: 9, who: s => s.people.find(p => p.alive && ['pasangan', 'tunangan', 'pacar'].includes(p.kind) && !!p.etnis && p.etnis !== s.etnis), if: punya }),
  e('akar_anak', 'relasi', 'Kita ini dari mana?', '{n} pulang membawa tugas sekolah: gambar pohon keluargamu.', 24, 75, [c('Ceritakan semuanya', o('Kertasnya kurang. Kalian menempel tiga lembar lagi.', { rel: 13, family: 5, happiness: 8 })), c('Ajak: {akar_tradisi}', o('Sekarang ia tahu, dengan tangannya sendiri.', { rel: 15, happiness: 9 })), c('Telepon kakek dan neneknya', o('Panggilan tiga menit menjadi dua jam.', { rel: 9, family: 9 }))], { w: 9, cd: 14, who: s => s.people.find(p => p.alive && p.kind === 'anak' && p.age >= 6 && p.age <= 15), if: punya }),
  e('akar_warisan', 'umum', 'Yang hampir hilang', 'Di {kota}, tinggal sedikit orang yang masih menjalani tradisi keluargamu: {akar_tradisi}.', 30, 85, [cx('Buka kelas untuk anak-anak', { cost: 250 }, o('Minggu pertama dua anak. Bulan ketiga, dua puluh.', { karma: 12, happiness: 10, family: 3 })), c('Tulis dan unggah kisahnya', o('Seseorang dari benua lain membalas: "Nenekku juga begitu."', { smarts: 3, karma: 6, happiness: 6 })), c('Jalani saja di rumah', o('"{pegangan}." Kamu mengajarkannya tanpa banyak bicara.', { family: 8, stress: -5 }))], { w: 6, cd: 25, if: punya }),
];
export const EV_ETNIS: GameEvent[] = [...EV_KISAH, ...EV_AKAR];
