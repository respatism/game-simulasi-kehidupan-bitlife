/** Kondisi perbatasan tiap negara. Disederhanakan untuk permainan; bukan nasihat imigrasi. */
export interface Batas {
  /** 0 bebas keluar, 1 berliku, 2 ketat, 3 tertutup */ keluar: 0 | 1 | 2 | 3;
  /** kekuatan paspor 0–1 */ paspor: number;
  /** seberapa pilih-pilih menerima pendatang 0–1; 1 berarti tidak menerima */ pilih: number;
  /** peluang konflik per tahun */ rawan: number;
  /** usia wajib militer bagi laki-laki */ wamil?: [number, number];
  catatan: string;
}
const b = (keluar: Batas['keluar'], paspor: number, pilih: number, rawan: number, catatan: string, wamil?: [number, number]): Batas => ({ keluar, paspor, pilih, rawan, catatan, wamil });
export const BATAS: Record<string, Batas> = {
  id: b(0, 0.42, 0.45, 0.002, 'Warganya bebas pergi, tapi banyak negara meminta visa dan bukti tabungan.'),
  my: b(0, 0.9, 0.5, 0.001, 'Paspornya diterima luas, jadi kepergian jarang dipersulit.'),
  sg: b(0, 1, 0.8, 0.0005, 'Paspornya sangat kuat. Laki-laki harus menuntaskan dinas nasional dulu.', [18, 23]),
  ph: b(0, 0.4, 0.4, 0.004, 'Jutaan warganya bekerja di luar negeri, lewat jalur penempatan yang panjang.'),
  th: b(0, 0.45, 0.4, 0.004, 'Bebas pergi. Laki-laki bisa terpanggil undian militer.', [21, 22]),
  vn: b(0, 0.32, 0.45, 0.001, 'Bebas pergi, tapi paspornya butuh visa hampir di mana-mana.', [18, 25]),
  kp: b(3, 0.1, 1, 0.002, 'Warga biasa tidak bisa pergi tanpa izin negara, dan izin itu hampir tidak pernah keluar. Yang tertangkap menyeberang dihukum berat.', [17, 27]),
  jp: b(0, 0.99, 0.75, 0.0005, 'Paspornya salah satu yang terkuat di dunia.'),
  kr: b(0, 0.98, 0.7, 0.002, 'Paspornya sangat kuat. Laki-laki butuh izin selama wajib militernya belum selesai.', [18, 28]),
  in: b(0, 0.35, 0.5, 0.003, 'Diasporanya besar, tapi antrean visanya juga.'),
  cn: b(1, 0.45, 0.75, 0.001, 'Bisa pergi, tapi sebagian profesi dan orang dalam pengawasan dipersulit mendapat paspor.'),
  sa: b(0, 0.45, 0.6, 0.002, 'Bebas pergi, dengan visa untuk banyak tujuan.'),
  tr: b(0, 0.6, 0.4, 0.004, 'Bebas pergi. Kewajiban militer laki-laki ikut diperiksa.', [20, 30]),
  ir: b(1, 0.2, 0.6, 0.01, 'Bisa pergi, tapi sanksi, wajib militer, dan visa membuatnya berliku.', [18, 30]),
  gb: b(0, 0.95, 0.75, 0.0005, 'Paspornya kuat, tetapi tidak lagi berlaku bebas untuk menetap di Uni Eropa.'),
  nl: b(0, 0.98, 0.6, 0.0005, 'Warganya bebas menetap di seluruh Uni Eropa.'), fr: b(0, 0.98, 0.6, 0.0005, 'Warganya bebas menetap di seluruh Uni Eropa.'), de: b(0, 0.98, 0.5, 0.0005, 'Warganya bebas menetap di seluruh Uni Eropa.'), it: b(0, 0.98, 0.5, 0.0005, 'Warganya bebas menetap di seluruh Uni Eropa.'), es: b(0, 0.98, 0.45, 0.0005, 'Warganya bebas menetap di seluruh Uni Eropa.'),
  gr: b(0, 0.95, 0.5, 0.001, 'Bebas menetap di seluruh Uni Eropa. Laki-laki punya kewajiban militer.', [19, 30]), se: b(0, 0.98, 0.6, 0.0005, 'Warganya bebas menetap di seluruh Uni Eropa.'),
  ru: b(1, 0.5, 0.5, 0.012, 'Bisa pergi, tetapi yang menerima panggilan militer bisa dilarang keluar, dan banyak rute tertutup.', [18, 30]),
  us: b(0, 0.93, 0.85, 0.0005, 'Paspornya kuat. Sebaliknya, masuk ke sini termasuk yang paling sulit.'), ca: b(0, 0.94, 0.5, 0.0003, 'Paspornya kuat, dan pintunya terbuka bagi pekerja terampil.'), mx: b(0, 0.8, 0.35, 0.004, 'Bebas pergi, kecuali ke utara yang penuh antrean.'),
  br: b(0, 0.85, 0.3, 0.001, 'Warganya mudah menetap di negara tetangga Amerika Selatan.'), ar: b(0, 0.85, 0.25, 0.001, 'Mudah menetap di negara tetangga, dan ramah pada pendatang.'), pe: b(0, 0.7, 0.3, 0.002, 'Mudah menetap di negara tetangga Amerika Selatan.'),
  eg: b(1, 0.3, 0.45, 0.006, 'Bisa pergi, tetapi laki-laki butuh izin selama urusan militernya belum beres.', [18, 30]), ma: b(0, 0.42, 0.45, 0.002, 'Bebas pergi, tetapi visa Eropa sulit didapat.'),
  ng: b(0, 0.25, 0.4, 0.01, 'Bebas pergi, tetapi permohonan visanya sering ditolak.'), ke: b(0, 0.42, 0.35, 0.004, 'Bebas pergi, dengan visa untuk banyak tujuan.'), za: b(0, 0.55, 0.5, 0.002, 'Bebas pergi, dengan visa untuk banyak tujuan.'),
  au: b(0, 0.95, 0.8, 0.0003, 'Paspornya kuat, dan warganya bebas menetap di Selandia Baru.'), nz: b(0, 0.95, 0.65, 0.0003, 'Paspornya kuat, dan warganya bebas menetap di Australia.'),
};
/** Kelompok negara yang warganya boleh saling menetap dengan mudah. */
export const BLOK = [['nl', 'fr', 'de', 'it', 'es', 'gr', 'se'], ['au', 'nz'], ['br', 'ar', 'pe']];
export const seblok = (a: string, c: string) => BLOK.some(x => x.includes(a) && x.includes(c));
export const KELUAR = ['Bebas bepergian', 'Berliku', 'Ketat', 'Tertutup'] as const;
