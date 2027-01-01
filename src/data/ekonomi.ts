/**
 * Keadaan ekonomi nyata tiap negara, dasar semua harga di game.
 *
 * Uang di state memakai "unit". Satu unit = 1/22.000 upah setahun rata-rata di negara itu, jadi gaji, harga rumah, dan
 * ongkos di event otomatis sepadan dengan negaranya. Saat pindah negara, harta ditukar memakai kurs pasar (lihat tukarUang).
 *
 * upah  : upah kotor rata-rata setahun, mata uang setempat (Iran dalam toman)
 * kurs  : kira-kira mata uang setempat per 1 dolar AS, tahun 2025
 * ppp   : mata uang setempat per dolar daya beli (Bank Dunia, 2025)
 * gini  : ketimpangan (Bank Dunia, tahun terbaru yang ada)
 * resmi : true bila upah dari statistik resmi: OECD 2025 (Turki 2024), BPS Agustus 2025 untuk Indonesia.
 *         false berarti perkiraan dari laporan upah sektor formal; Korea Utara paling tidak pasti.
 */
export interface Eko { upah: number; kurs: number; ppp: number; gini: number; resmi: boolean }
const k = (upah: number, kurs: number, ppp: number, gini: number, resmi = false): Eko => ({ upah, kurs, ppp, gini, resmi });
export const EKO: Record<string, Eko> = {
  id: k(39_960_000, 16_500, 4721, 34.4, true), my: k(43_800, 4.25, 1.356, 40.7), sg: k(76_000, 1.3, 0.791, 38), ph: k(260_000, 57.5, 19.07, 39.3), th: k(192_000, 32.8, 10.09, 33.3), vn: k(100_000_000, 26_000, 6991, 36.1),
  kp: k(36_000_000, 72_000, 14_400, 40), jp: k(5_185_703, 150, 97.1, 32.3, true), kr: k(53_915_741, 1420, 816, 32.9, true), in: k(250_000, 87, 19.95, 35), cn: k(95_000, 7.2, 3.398, 36), sa: k(82_000, 3.75, 1.749, 40),
  tr: k(742_961, 40, 16.2, 43.7, true), ir: k(240_000_000, 90_000, 17_150, 35.9), gb: k(46_511, 0.76, 0.677, 32.4, true), nl: k(61_492, 0.89, 0.747, 25.7, true), fr: k(44_304, 0.89, 0.678, 31.8, true), de: k(54_840, 0.89, 0.71, 33.7, true),
  it: k(34_733, 0.89, 0.61, 34.3, true), es: k(35_121, 0.89, 0.571, 33.4, true), gr: k(18_801, 0.89, 0.527, 33.4, true), se: k(546_171, 9.8, 8.55, 29.3, true), ru: k(1_150_000, 83, 29.6, 33), us: k(86_977, 1, 1, 41.8, true),
  ca: k(85_588, 1.4, 1.167, 31.5, true), mx: k(276_648, 19, 10.33, 42.6, true), br: k(42_000, 5.6, 2.554, 50.3), ar: k(14_000_000, 1250, 568.5, 42.4), pe: k(21_600, 3.6, 1.836, 40.1), eg: k(108_000, 50, 7.58, 28.5),
  ma: k(60_000, 9.3, 3.93, 39.5), ng: k(1_100_000, 1530, 195, 33.9), ke: k(480_000, 129, 43.5, 38.5), za: k(320_000, 17.9, 7.51, 54.1), au: k(105_478, 1.55, 1.399, 33.8, true), nz: k(93_116, 1.72, 1.473, 34, true),
};
const eko = (co: string) => EKO[co] ?? EKO.id;
export const DASAR = 22_000;
/** Nilai satu unit dalam mata uang setempat. */
export const unit = (co: string) => eko(co).upah / DASAR;
/** Nilai satu unit dalam dolar AS: sekitar $0,11 di Indonesia dan $3,95 di Amerika Serikat. */
export const unitUsd = (co: string) => unit(co) / eko(co).kurs;
/** Upah rata-rata setahun dalam dolar daya beli, untuk membandingkan kemakmuran. */
export const upahPpp = (co: string) => eko(co).upah / eko(co).ppp;
/** Pengali harta saat pindah negara, memakai kurs pasar. */
export const tukarUang = (dari: string, ke: string) => unitUsd(dari) / unitUsd(ke);
/** Barang berharga dunia (mobil, emas, tiket, visa) terasa mahal di negara berupah rendah. Pangkat 0,7 melunakkan selisihnya supaya tetap bisa dikejar. */
export const hargaDunia = (co: string) => unitUsd(co) ** -0.7;
const jepit = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
/** Di negara berupah rendah, porsi pendapatan untuk kebutuhan pokok lebih besar. */
export const beban = (co: string) => jepit((45_000 / upahPpp(co)) ** 0.12, 0.9, 1.3);
/**
 * Gaji dari angka patokan di data/careers.ts. Di negara berupah rendah, upah terbawah tertahan upah minimum sehingga jaraknya ke
 * rata-rata lebih rapat; patokannya BPS 2025 (sektor terendah Rp1,97 juta, rata-rata Rp3,33 juta per bulan). Di negara berupah tinggi puncaknya sedikit dirapatkan.
 */
export const gajiLokal = (co: string, patokan: number) => patokan >= DASAR ? Math.round(DASAR * (patokan / DASAR) ** jepit(1 - (upahPpp(co) - 20_000) / 400_000, 0.84, 1)) : Math.round(DASAR * (patokan / DASAR) ** jepit(0.65 + (upahPpp(co) - 8500) / 170_000, 0.65, 1));
/** Kuliah: pengali biaya terhadap 3.800 unit. Banyak negara Eropa hampir menggratiskannya. */
export const KULIAH: Record<string, number> = { us: 3, gb: 1.2, sg: 0.8, jp: 0.8, kr: 0.8, nl: 0.25, au: 0.7, ca: 0.5, nz: 0.5, cn: 0.4, fr: 0.05, de: 0.05, gr: 0.05, se: 0.05, it: 0.35, es: 0.3, ar: 0.05, sa: 0.1, eg: 0.3, tr: 0.2, kp: 0.1, ru: 0.6 };

/* ---------- kelas ekonomi keluarga ---------- */
export interface Kelas { nama: string; lahir: string; ket: string; /** rentang tabungan keluarga saat lahir */ harta: [number, number]; /** uang jajan setahun */ jajan: number; kerja: string[] }
/** Penghasilan patokan setahun tiap pekerjaan orang di sekitar pemain, skala yang sama dengan data/careers.ts. */
export const KERJA_NPC: Record<string, number> = {
  pemulung: 3000, 'buruh tani': 3800, 'asisten rumah tangga': 4500, 'pedagang keliling': 5000, 'kuli angkut': 5200, 'tukang cuci': 4000,
  nelayan: 6200, petani: 7000, penjahit: 7500, satpam: 8000, 'buruh bangunan': 7000, sopir: 9000, kurir: 9000, 'buruh pabrik': 9500, kasir: 8500,
  montir: 11000, pedagang: 13000, koki: 14000, 'guru honorer': 9500, guru: 21000, perawat: 21000, 'penata rambut': 12000, teknisi: 18000, 'pegawai negeri': 24000, polisi: 23000,
  desainer: 27000, akuntan: 33000, wartawan: 26000, programmer: 45000, insinyur: 43000, arsitek: 44000, dosen: 36000, 'pemilik toko': 40000, apoteker: 32000,
  dokter: 62000, pengacara: 75000, 'manajer bank': 80000, pilot: 110000, 'dokter spesialis': 130000, 'pemilik restoran': 90000, 'pejabat daerah': 85000,
  direktur: 220000, 'pemilik pabrik': 420000, 'juragan tanah': 260000, 'pemilik jaringan hotel': 1400000, 'pemilik grup media': 2200000, 'pemilik perusahaan tambang': 3200000,
};
export const KELAS: Kelas[] = [
  { nama: 'Miskin', lahir: 'yang hidup pas untuk hari ini', ket: 'Penghasilan hari ini habis untuk makan hari ini.', harta: [0, 350], jajan: 8, kerja: ['pemulung', 'buruh tani', 'asisten rumah tangga', 'pedagang keliling', 'kuli angkut', 'tukang cuci'] },
  { nama: 'Rentan', lahir: 'sederhana yang sering gali lubang tutup lubang', ket: 'Cukup makan, tapi satu musibah bisa menjatuhkan semuanya.', harta: [200, 3000], jajan: 20, kerja: ['nelayan', 'petani', 'penjahit', 'satpam', 'buruh bangunan', 'kurir', 'kasir', 'guru honorer'] },
  { nama: 'Menuju menengah', lahir: 'pekerja yang cukup, asal pandai berhemat', ket: 'Kebutuhan terpenuhi, tabungan tipis.', harta: [2000, 14000], jajan: 50, kerja: ['sopir', 'buruh pabrik', 'montir', 'pedagang', 'koki', 'penata rambut', 'teknisi', 'guru', 'perawat', 'polisi'] },
  { nama: 'Menengah', lahir: 'kelas menengah yang mapan', ket: 'Punya tabungan, liburan, dan sedikit cicilan.', harta: [14000, 90000], jajan: 160, kerja: ['pegawai negeri', 'desainer', 'akuntan', 'wartawan', 'programmer', 'insinyur', 'arsitek', 'dosen', 'pemilik toko', 'apoteker', 'guru', 'perawat'] },
  { nama: 'Kaya', lahir: 'kaya', ket: 'Uang jarang menjadi alasan untuk berkata tidak.', harta: [140000, 1100000], jajan: 900, kerja: ['dokter spesialis', 'pengacara', 'manajer bank', 'pilot', 'pemilik restoran', 'pejabat daerah', 'direktur', 'juragan tanah', 'dokter'] },
  { nama: 'Konglomerat', lahir: 'konglomerat yang namanya ada di gedung-gedung', ket: 'Nama keluargamu tertulis di gedung.', harta: [3e6, 2.2e7], jajan: 9000, kerja: ['pemilik pabrik', 'pemilik jaringan hotel', 'pemilik grup media', 'pemilik perusahaan tambang'] },
];
/**
 * Peluang lahir di tiap kelas. Titik awalnya susunan kelas Indonesia 2025 (miskin 8,5%, rentan 24%, menuju menengah 50%, menengah 17%,
 * atas 0,4%), lalu kelas atas diperbanyak supaya pemain sesekali merasakannya. Negara miskin dan timpang punya ujung yang lebih tebal.
 */
export function peluangKelas(co: string): number[] {
  const g = (eko(co).gini - 34) / 10, m = jepit((8500 / upahPpp(co)) ** 0.35, 0.45, 1.5), u = Math.max(0.5, 1 + g * 0.4);
  const w = co === 'kp' ? [38, 36, 19, 5, 1.6, 0.4] : [10 * m * u, 22 * m, 36, 21 / m ** 0.6, 8 * u, 2 * u]; const t = w.reduce((a, b) => a + b, 0); return w.map(x => x / t);
}
/** Di Korea Utara pekerjaan swasta besar tidak ada; yang berada adalah lingkaran partai. */
const KERJA_KP: string[][] = [['buruh tani', 'kuli angkut', 'buruh tambang'], ['petani', 'buruh pabrik', 'penjahit', 'prajurit'], ['sopir', 'guru', 'perawat', 'pedagang pasar'], ['insinyur', 'dosen', 'pedagang lintas batas'], ['pejabat partai', 'diplomat'], ['pejabat tinggi partai']];
Object.assign(KERJA_NPC, { 'buruh tambang': 5000, prajurit: 7000, 'pedagang pasar': 14000, 'pedagang lintas batas': 60000, 'pejabat partai': 130000, diplomat: 150000, 'pejabat tinggi partai': 900000 });
export const kerjaKelas = (co: string, k: number) => (co === 'kp' ? KERJA_KP : KELAS.map(x => x.kerja))[k];
