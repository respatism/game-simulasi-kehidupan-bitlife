import type { Gender, KunciRupa, Rupa } from '../core/types';
/**
 * Rupa karakter. Yang disimpan hanya ciri yang dipilih pemain atau diwariskan; sisanya diturunkan dari seed,
 * jadi simpanan lama tetap punya wajah. Semua ciri hanya soal gambar dan tidak memengaruhi atribut atau peluang.
 */
export const KULIT = ['#f6d3b3', '#eabf95', '#d9a273', '#c08552', '#99643b', '#704526', '#fde4cf', '#4e2f1a'];
/** Urutan terang ke gelap. Indeks 0–5 dipakai rentang rona etnis, jadi dua warna tambahan ditaruh di belakang. */
export const URUT_KULIT = [6, 0, 1, 2, 3, 4, 5, 7];
export const RAMBUT = ['#1c1413', '#2b1b14', '#3e2618', '#5b3820', '#171420', '#8a5a2b', '#d3a85c', '#b5532a', '#8f8a86', '#2f6fb0', '#c2477f', '#5a3f8f'];
export const IRIS = ['#3b2314', '#5b3a1e', '#7d5c2a', '#4f7a4a', '#4a7fa8', '#75828f'];
export const KAIN = ['#0f7f78', '#d9552b', '#3d5a9e', '#b0305c', '#5b7a32', '#7b4fa0', '#c98a12', '#f1ece2', '#2c2f38', '#e39aa9'];
export interface Ciri { nama: string; grup: 'Wajah' | 'Mata' | 'Rambut' | 'Hiasan' | 'Busana'; /** warna contoh, bila pilihannya berupa warna */ warna?: string[]; urut?: number[]; pilih: string[] }
const warna = (w: string[], n: string[]) => ({ warna: w, pilih: n });
export const CIRI: Record<KunciRupa, Ciri> = {
  kulit: { nama: 'Warna kulit', grup: 'Wajah', urut: URUT_KULIT, ...warna(KULIT, ['Gading', 'Kuning langsat', 'Sawo muda', 'Sawo matang', 'Cokelat', 'Cokelat tua', 'Porselen', 'Gelap pekat']) },
  muka: { nama: 'Bentuk muka', grup: 'Wajah', pilih: ['Oval', 'Bulat', 'Kotak', 'Bentuk hati', 'Panjang'] },
  hidung: { nama: 'Hidung', grup: 'Wajah', pilih: ['Mungil', 'Mancung', 'Lebar', 'Bulat', 'Bangir'] },
  bibir: { nama: 'Bibir', grup: 'Wajah', pilih: ['Tipis', 'Sedang', 'Penuh', 'Busur'] },
  ciri: { nama: 'Ciri khas', grup: 'Wajah', pilih: ['Tanpa', 'Bintik matahari', 'Tahi lalat', 'Lesung pipi', 'Bekas luka', 'Tanda lahir'] },
  mata: { nama: 'Bentuk mata', grup: 'Mata', pilih: ['Bulat', 'Almond', 'Sipit', 'Sayu', 'Lentik'] },
  iris: { nama: 'Warna mata', grup: 'Mata', ...warna(IRIS, ['Cokelat tua', 'Cokelat', 'Madu', 'Hijau', 'Biru', 'Abu-abu']) },
  alis: { nama: 'Alis', grup: 'Mata', pilih: ['Alami', 'Tebal', 'Tipis', 'Lurus', 'Melengkung'] },
  kaca: { nama: 'Kacamata', grup: 'Mata', pilih: ['Menurut usia', 'Tanpa', 'Bulat', 'Kotak', 'Kacamata hitam'] },
  rambut: { nama: 'Gaya rambut', grup: 'Rambut', pilih: ['Cepak', 'Belah samping', 'Jambul', 'Keriting pendek', 'Acak-acakan', 'Poni Korea', 'Gondrong', 'Plontos', 'Menipis', 'Lurus panjang', 'Bob berponi', 'Ekor kuda', 'Sanggul', 'Kuncir dua', 'Kepang', 'Ikal panjang', 'Kribo', 'Pixie', 'Gimbal'] },
  warna: { nama: 'Warna rambut', grup: 'Rambut', ...warna(RAMBUT, ['Hitam', 'Hitam kecokelatan', 'Cokelat tua', 'Cokelat', 'Hitam kebiruan', 'Cokelat muda', 'Pirang', 'Merah tembaga', 'Abu-abu', 'Biru', 'Merah muda', 'Ungu']) },
  uban: { nama: 'Uban', grup: 'Rambut', pilih: ['Menurut usia', 'Selalu disemir', 'Datang lebih awal'] },
  bulu: { nama: 'Kumis dan janggut', grup: 'Rambut', pilih: ['Bersih', 'Tipis', 'Kumis', 'Janggut kambing', 'Lebat'] },
  kepala: { nama: 'Penutup kepala', grup: 'Hiasan', pilih: ['Tanpa', 'Hijab', 'Peci', 'Sorban', 'Topi', 'Kupluk', 'Bando', 'Bunga', 'Topi jerami'] },
  kain: { nama: 'Warna penutup kepala', grup: 'Hiasan', ...warna(KAIN, ['Toska', 'Jingga', 'Biru', 'Merah delima', 'Hijau', 'Ungu', 'Kunyit', 'Gading', 'Hitam', 'Merah muda']) },
  anting: { nama: 'Anting', grup: 'Hiasan', pilih: ['Tanpa', 'Titik emas', 'Lingkar', 'Juntai'] },
  baju: { nama: 'Busana', grup: 'Busana', pilih: ['Menurut usia dan kerja', 'Kaus', 'Kemeja', 'Jas', 'Hoodie', 'Batik', 'Kebaya', 'Sweter', 'Jaket kulit', 'Kerah tinggi'] },
  warnaBaju: { nama: 'Warna busana', grup: 'Busana', ...warna(KAIN, ['Toska', 'Jingga', 'Biru', 'Merah delima', 'Hijau', 'Ungu', 'Kunyit', 'Gading', 'Hitam', 'Merah muda']) },
};
export const KUNCI_RUPA = Object.keys(CIRI) as KunciRupa[];
/** Angka acak yang selalu sama untuk seed yang sama. */
export const urai = (seed: number, n: number, m: number) => Math.floor(Math.abs(Math.sin(seed * (n + 1) * 0.7131) * 1e4)) % m;
const TERANG = /^(gb|nl|fr|de|it|es|gr|se|ru|us|ca|au|nz|ar|br):/, GELAP = /asia|nikkei|vietnam|punjabi|desi|inuit|indo|suriname|turki|maghribi|afri|afro|navajo|guarani|kolla|mapuche|maori|samoa|yolngu|buryat|india|latino|gitano/;
const HIJAB = /^(id:(jawa|sunda|betawi|minang|melayu|bugis|madura|banjar|aceh)|my:melayu|sg:melayu|ph:maranao|sa:|eg:(arab|nubia)|ma:|ir:|ng:hausa)/;
const pria = [0, 1, 1, 2, 2, 3, 4, 5, 5, 6], wanita = [9, 9, 10, 11, 12, 13, 14, 15, 15, 17], keriting = [3, 16, 18, 0];
export type RupaPenuh = Record<KunciRupa, number>;
/** Lengkapi rupa. `npc` memberi penutup kepala yang lazim di keluarga tertentu; karakter pemain hanya memakai pilihannya sendiri. */
export function rupaPenuh(seed: number, gender: Gender, rupa?: Rupa, etnis = '', npc = false): RupaPenuh {
  const r = (n: number, m: number) => urai(seed, n, m), kulit = rupa?.kulit ?? r(1, 6), terang = [0, 6, 1].includes(kulit) && TERANG.test(etnis) && !GELAP.test(etnis), f = gender === 'wanita';
  const d: RupaPenuh = {
    kulit, muka: r(11, 5), hidung: r(12, 5), bibir: r(13, 4), ciri: [0, 0, 0, 0, 1, 2, 2, 3, 3, 5][r(14, 10)], mata: r(15, 5), iris: terang ? r(16, 6) : r(16, 3) % 2, alis: r(17, 5),
    kaca: r(5, 7) === 0 ? 2 + r(18, 2) : 0, rambut: kulit >= 4 && kulit !== 6 && r(19, 3) ? keriting[r(20, 4)] : (f ? wanita : pria)[r(4, 10)], warna: terang ? [2, 3, 5, 5, 6, 6, 7, 0][r(2, 8)] : r(2, 5), uban: 0,
    bulu: f ? 0 : [0, 0, 0, 1, 1, 2, 3, 4][r(6, 8)], kepala: npc && HIJAB.test(etnis) ? (f ? (r(21, 10) < 5 ? 1 : 0) : r(21, 10) < 1 ? 2 : 0) : 0, kain: r(22, 10), anting: f ? [0, 1, 1, 2, 3][r(23, 5)] : 0, baju: 0, warnaBaju: r(3, 7),
  };
  for (const k of KUNCI_RUPA) { const v = rupa?.[k]; if (v !== undefined) d[k] = v; }
  return d;
}
const TURUN: KunciRupa[] = ['muka', 'hidung', 'bibir', 'mata', 'iris', 'alis', 'warna'];
const asli = (w: number, seed: number) => (w > 7 ? urai(seed, 2, 5) : w); // cat rambut tidak diwariskan
/** Wajah anak: tiap ciri dari ayah, ibu, atau miliknya sendiri; warna kulit di antara keduanya. */
export function warisi(seed: number, a: RupaPenuh, b?: RupaPenuh): Rupa {
  const o: Rupa = {}; TURUN.forEach((k, i) => { const u = urai(seed, 31 + i, 10); const x = u < 4 ? a : u < 8 ? b ?? a : undefined; if (x) o[k] = k === 'warna' ? asli(x[k], seed) : x[k]; });
  const p = URUT_KULIT.indexOf(a.kulit), q = URUT_KULIT.indexOf((b ?? a).kulit), lo = Math.min(p, q); o.kulit = URUT_KULIT[lo + urai(seed, 40, Math.abs(p - q) + 1)]; return o;
}
/** Kebalikannya: orang tua yang mirip dengan karakter yang dirancang pemain. */
export function mirip(seed: number, anak: RupaPenuh, sisi: 0 | 1, rona = true): Rupa {
  const o: Rupa = {}; TURUN.forEach((k, i) => { if (i % 2 === sisi) o[k] = k === 'warna' ? asli(anak[k], seed) : anak[k]; }); if (rona) o.kulit = anak.kulit; return o;
}
/** Buang nilai yang tidak dikenal dari simpanan atau impor. */
export function rapikanRupa(x: unknown): Rupa | undefined {
  if (!x || typeof x !== 'object') return undefined; const o: Rupa = {}; for (const k of KUNCI_RUPA) { const v = (x as Record<string, unknown>)[k]; if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < CIRI[k].pilih.length) o[k] = v; } return o;
}
/** Rupa acak penuh gaya untuk tombol "Acak". */
export function rupaAcak(acak: () => number, gender: Gender, kulit: number): Rupa {
  const n = (m: number) => Math.floor(acak() * m), f = gender === 'wanita';
  return { kulit, muka: n(5), hidung: n(5), bibir: n(4), ciri: n(3) ? 0 : n(6), mata: n(5), iris: n(4) ? n(2) : n(6), alis: n(5), kaca: n(5) ? 0 : 2 + n(3), rambut: f ? 9 + n(10) : [0, 1, 2, 3, 4, 5, 6, 16, 18][n(9)], warna: n(4) ? n(8) : 9 + n(3), bulu: f ? 0 : n(2) ? 0 : n(5), kepala: n(4) ? 0 : n(9), kain: n(10), anting: f ? n(4) : 0, baju: n(3) ? 0 : 1 + n(9), warnaBaju: n(10) };
}
