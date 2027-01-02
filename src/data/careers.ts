import type { Life } from '../core/types';
export interface Track {
  id: string; name: string; desc: string; companies: string[]; levels: [string, number][];
  kpis: [string, string, string]; stress: number;
  edu?: 'sma' | 'd3' | 's1' | 's2'; majors?: string[]; smarts?: number; looks?: number; health?: number;
  clean?: boolean; fame?: number; karma?: number; minAge?: number; maxAge?: number; talent?: string;
}
export const MAJORS: Record<string, { name: string; min: number; cost: number }> = {
  bisnis: { name: 'Bisnis dan Manajemen', min: 40, cost: 1 }, informatika: { name: 'Informatika', min: 60, cost: 1.1 },
  teknik: { name: 'Teknik', min: 60, cost: 1.1 }, kedokteran: { name: 'Kedokteran', min: 78, cost: 2.4 },
  hukum: { name: 'Hukum', min: 58, cost: 1.2 }, pendidikan: { name: 'Pendidikan', min: 40, cost: 0.7 },
  seni: { name: 'Seni dan Desain', min: 30, cost: 1 }, komunikasi: { name: 'Komunikasi', min: 38, cost: 0.9 },
  sains: { name: 'Sains Murni', min: 65, cost: 0.9 }, politik: { name: 'Ilmu Politik', min: 45, cost: 0.9 },
  psikologi: { name: 'Psikologi', min: 52, cost: 1 }, pertanian: { name: 'Pertanian', min: 36, cost: 0.7 }, pariwisata: { name: 'Pariwisata dan Perhotelan', min: 32, cost: 0.8 },
};
export const TRACKS: Track[] = [
  { id: 'kurir', name: 'Kurir dan logistik', desc: 'Pintu masuk tanpa ijazah', companies: ['KilatJaya', 'Antar Kota', 'Paket Kita'], levels: [['Kurir', 9000], ['Kurir senior', 12500], ['Koordinator rute', 18000], ['Kepala gudang', 27000], ['Manajer logistik', 46000], ['Direktur operasional', 98000]], kpis: ['Tepat waktu', 'Paket utuh', 'Rating'], stress: 5, minAge: 16 },
  { id: 'ritel', name: 'Ritel', desc: 'Kasir sampai kepala wilayah', companies: ['Toko Sinar', 'MartKita', 'Serba Ada'], levels: [['Kasir', 8500], ['Pramuniaga senior', 12000], ['Supervisor toko', 19000], ['Kepala toko', 30000], ['Manajer wilayah', 55000], ['Direktur ritel', 110000]], kpis: ['Penjualan', 'Layanan', 'Stok'], stress: 5, minAge: 16 },
  { id: 'kuliner', name: 'Dapur profesional', desc: 'Panas, cepat, dan penuh teriakan', companies: ['Dapur Mbak Rum', 'Resto Pelataran', 'Hotel Arunika'], levels: [['Pencuci piring', 8000], ['Juru masak', 14000], ['Koki lini', 21000], ['Sous chef', 36000], ['Kepala koki', 68000], ['Koki berbintang', 150000]], kpis: ['Rasa', 'Kecepatan', 'Kebersihan'], stress: 8, minAge: 16 },
  { id: 'polisi', name: 'Kepolisian', desc: 'Catatan bersih wajib', companies: ['Kepolisian Kota'], levels: [['Petugas patroli', 17000], ['Penyidik muda', 24000], ['Penyidik', 34000], ['Kepala unit', 50000], ['Kepala kepolisian', 85000]], kpis: ['Kasus tuntas', 'Disiplin', 'Kepercayaan warga'], stress: 9, edu: 'sma', health: 55, clean: true, maxAge: 32 },
  { id: 'militer', name: 'Militer', desc: 'Disiplin baja, risiko nyata', companies: ['Angkatan Darat', 'Angkatan Laut', 'Angkatan Udara'], levels: [['Prajurit', 15000], ['Sersan', 22000], ['Letnan', 33000], ['Mayor', 48000], ['Kolonel', 72000], ['Jenderal', 125000]], kpis: ['Fisik', 'Disiplin', 'Kepemimpinan'], stress: 9, edu: 'sma', health: 65, clean: true, maxAge: 28 },
  { id: 'kantor', name: 'Korporat', desc: 'Dari staf ke kursi CEO', companies: ['Nusantara Group', 'Cakra Holdings', 'Bumi Raya'], levels: [['Staf administrasi', 16000], ['Analis', 26000], ['Asisten manajer', 42000], ['Manajer', 70000], ['Wakil direktur', 140000], ['CEO', 420000]], kpis: ['Target', 'Laporan', 'Kerja tim'], stress: 7, edu: 'd3', smarts: 40 },
  { id: 'tech', name: 'Teknologi', desc: 'Gaji besar, rilis malam Jumat', companies: ['Kodekita', 'Awan Digital', 'Piksel Labs'], levels: [['Programmer junior', 28000], ['Programmer', 45000], ['Programmer senior', 75000], ['Tech lead', 115000], ['VP Engineering', 210000], ['CTO', 450000]], kpis: ['Rilis', 'Kualitas kode', 'Kolaborasi'], stress: 7, edu: 's1', majors: ['informatika', 'teknik', 'sains'], smarts: 60 },
  { id: 'medis', name: 'Dokter', desc: 'Butuh gelar Kedokteran', companies: ['RS Harapan', 'RS Kasih Bunda', 'RSUD Kota'], levels: [['Dokter magang', 24000], ['Dokter umum', 55000], ['Dokter spesialis', 130000], ['Kepala bagian', 190000], ['Direktur rumah sakit', 300000]], kpis: ['Keselamatan', 'Pasien puas', 'Jam jaga'], stress: 11, edu: 's1', majors: ['kedokteran'], smarts: 72, clean: true, talent: 'sains' },
  { id: 'hukum', name: 'Hukum', desc: 'Butuh gelar Hukum', companies: ['Firma Adil & Rekan', 'Kantor Hukum Sabda'], levels: [['Paralegal', 20000], ['Pengacara junior', 42000], ['Pengacara', 80000], ['Partner', 190000], ['Partner senior', 380000]], kpis: ['Menang perkara', 'Jam tagih', 'Klien'], stress: 9, edu: 's1', majors: ['hukum'], smarts: 60, clean: true, talent: 'bicara' },
  { id: 'guru', name: 'Pendidikan', desc: 'Gaji tenang, karma naik', companies: ['SD Tunas Bangsa', 'SMA Negeri 5', 'Universitas Kota'], levels: [['Guru honorer', 10000], ['Guru tetap', 22000], ['Wakil kepala sekolah', 32000], ['Kepala sekolah', 46000], ['Kepala dinas', 75000]], kpis: ['Nilai siswa', 'Persiapan', 'Kesabaran'], stress: 5, edu: 's1', smarts: 48, clean: true },
  { id: 'riset', name: 'Riset dan akademia', desc: 'S2 dibutuhkan', companies: ['Institut Nalar', 'Lab Cakrawala'], levels: [['Asisten peneliti', 22000], ['Peneliti', 38000], ['Peneliti utama', 62000], ['Profesor', 98000], ['Peraih penghargaan dunia', 260000]], kpis: ['Publikasi', 'Hibah', 'Metode'], stress: 6, edu: 's2', smarts: 75, talent: 'sains' },
  { id: 'media', name: 'Jurnalistik', desc: 'Dekat dengan sorotan', companies: ['Harian Fajar', 'Kabar Kini', 'TV Lensa'], levels: [['Reporter magang', 13000], ['Reporter', 24000], ['Redaktur', 40000], ['Pembaca berita', 78000], ['Pemimpin redaksi', 130000]], kpis: ['Eksklusif', 'Akurasi', 'Tenggat'], stress: 8, edu: 's1', majors: ['komunikasi', 'politik', 'seni', 'hukum'], smarts: 48, talent: 'bicara' },
  { id: 'desain', name: 'Desain dan arsitektur', desc: 'Portofolio bicara', companies: ['Studio Garis', 'Biro Ruang'], levels: [['Desainer junior', 17000], ['Desainer', 30000], ['Desainer senior', 50000], ['Direktur kreatif', 98000], ['Pemilik studio ternama', 220000]], kpis: ['Portofolio', 'Klien', 'Orisinalitas'], stress: 6, edu: 's1', majors: ['seni', 'teknik'], smarts: 42 },
  { id: 'keuangan', name: 'Perbankan dan investasi', desc: 'Bonus tinggi, tidur sedikit', companies: ['Bank Makmur', 'Sekuritas Tiga Roda'], levels: [['Teller', 18000], ['Analis kredit', 36000], ['Manajer investasi', 88000], ['Direktur cabang', 165000], ['Mitra pengelola', 520000]], kpis: ['Imbal hasil', 'Risiko', 'Nasabah'], stress: 10, edu: 's1', majors: ['bisnis', 'sains', 'informatika'], smarts: 58, clean: true, talent: 'pasar' },
  { id: 'atlet', name: 'Atlet profesional', desc: 'Pensiun muda, puncaknya tinggi', companies: ['Garuda FC', 'Klub Samudra', 'Pelatnas'], levels: [['Pemain akademi', 12000], ['Pemain cadangan', 40000], ['Pemain inti', 160000], ['Bintang klub', 600000], ['Legenda', 2200000]], kpis: ['Fisik', 'Teknik', 'Mental'], stress: 8, health: 82, minAge: 16, maxAge: 26, talent: 'olahraga' },
  { id: 'model', name: 'Model', desc: 'Penampilan adalah modal', companies: ['Rupa Management', 'Agensi Lentik'], levels: [['Model katalog', 15000], ['Model runway', 38000], ['Wajah merek', 110000], ['Supermodel', 480000]], kpis: ['Penampilan', 'Pose', 'Jaringan'], stress: 7, looks: 78, minAge: 18, maxAge: 30 },
  { id: 'politik', name: 'Politik', desc: 'Dari dewan kota ke kursi presiden', companies: ['Partai Maju Bersama', 'Partai Rakyat Daulat'], levels: [['Relawan partai', 9000], ['Anggota dewan kota', 32000], ['Wali kota', 60000], ['Gubernur', 95000], ['Menteri', 140000], ['Presiden', 260000]], kpis: ['Elektabilitas', 'Program', 'Koalisi'], stress: 10, minAge: 21, smarts: 45, karma: 35, clean: true, talent: 'bicara' },
  { id: 'pilot', name: 'Penerbangan', desc: 'Melihat matahari terbit dua kali', companies: ['Cendrawasih Air', 'Lintas Awan'], levels: [['Awak kabin', 17000], ['Kopilot', 58000], ['Kapten', 135000], ['Kapten pelatih', 185000]], kpis: ['Keselamatan', 'Ketepatan', 'Layanan'], stress: 7, edu: 'd3', smarts: 50, health: 65, clean: true },
  { id: 'wisata', name: 'Pariwisata', desc: 'Tersenyum di empat zona waktu', companies: ['Langkah Tamasya', 'Hotel Arunika', 'Jelajah Timur'], levels: [['Pemandu magang', 9500], ['Pemandu wisata', 16000], ['Kepala tur', 27000], ['Manajer hotel', 58000], ['Direktur jaringan hotel', 160000]], kpis: ['Cerita', 'Promosi', 'Kerapian'], stress: 5, edu: 'sma', minAge: 17 },
  { id: 'teknisi', name: 'Teknisi', desc: 'Dunia berjalan karena kamu memperbaikinya', companies: ['Listrik Kota', 'Karya Mesin', 'Surya Terang'], levels: [['Magang bengkel', 10000], ['Teknisi', 19000], ['Teknisi ahli', 32000], ['Kepala teknik', 54000], ['Direktur teknik', 120000]], kpis: ['Ketepatan', 'Keselamatan', 'Kecepatan'], stress: 6, edu: 'sma', minAge: 17, health: 45 },
];
export const track = (id: string) => TRACKS.find(t => t.id === id)!;

const rank = { sma: 1, d3: 2, s1: 3, s2: 4 };
export function eduRank(s: Life) {
  return Math.max(s.edu.hasSma ? 1 : 0, ...s.edu.degrees.map(d => rank[d.level]), 0);
}
/** Alasan belum memenuhi syarat; kosong berarti boleh melamar. */
export function trackBlockers(s: Life, t: Track): string[] {
  const b: string[] = [];
  if (s.age < (t.minAge ?? 18)) b.push(`Usia ${t.minAge ?? 18}+`);
  if (t.maxAge && s.age > t.maxAge) b.push(`Maksimal usia ${t.maxAge}`);
  if (t.edu && eduRank(s) < rank[t.edu]) b.push({ sma: s.country === 'id' ? 'Ijazah SMA' : 'Ijazah sekolah menengah', d3: 'Ijazah D3', s1: 'Gelar S1', s2: 'Gelar S2' }[t.edu]);
  if (t.majors && !s.edu.degrees.some(d => t.majors!.includes(d.major))) b.push('Jurusan ' + t.majors.map(m => MAJORS[m].name).join(' / '));
  if (t.smarts && s.stats.smarts < t.smarts) b.push(`Cerdas ${t.smarts}+`);
  if (t.looks && s.stats.looks < t.looks) b.push(`Penampilan ${t.looks}+`);
  if (t.health && s.stats.health < t.health) b.push(`Sehat ${t.health}+`);
  if (t.karma && s.stats.karma < t.karma) b.push(`Karma ${t.karma}+`);
  if (t.clean && s.crime.record.length) b.push('Catatan bersih');
  return b;
}

export const FREELANCE: Record<string, { name: string; base: number; stat: 'smarts' | 'looks' | 'health'; clients: string[] }> = {
  desain: { name: 'Desain grafis', base: 900, stat: 'smarts', clients: ['kedai kopi baru', 'panitia festival', 'merek sepatu lokal'] },
  tulis: { name: 'Penulisan', base: 700, stat: 'smarts', clients: ['majalah wisata', 'startup finansial', 'tokoh yang ingin memoar'] },
  koding: { name: 'Pemrograman', base: 1600, stat: 'smarts', clients: ['toko daring', 'klinik gigi', 'perusahaan logistik'] },
  foto: { name: 'Fotografi', base: 1000, stat: 'looks', clients: ['pasangan pengantin', 'restoran seafood', 'klub sepeda'] },
  les: { name: 'Les privat', base: 600, stat: 'smarts', clients: ['murid yang panik', 'keluarga ekspatriat', 'calon mahasiswa'] },
  ojek: { name: 'Pengemudi daring', base: 650, stat: 'health', clients: ['penumpang subuh', 'pelanggan katering', 'turis tersesat'] },
  video: { name: 'Penyuntingan video', base: 1200, stat: 'smarts', clients: ['band indie', 'kantor pariwisata', 'keluarga besar'] },
  ilustrasi: { name: 'Ilustrasi', base: 950, stat: 'smarts', clients: ['penerbit buku anak', 'kafe di sudut jalan', 'perancang permainan'] },
  terjemah: { name: 'Penerjemahan', base: 850, stat: 'smarts', clients: ['penerbit novel', 'kantor notaris', 'rumah produksi'] },
  tukang: { name: 'Pertukangan', base: 900, stat: 'health', clients: ['tetangga lantai bawah', 'pemilik kos', 'sekolah dekat rumah'] },
  rias: { name: 'Tata rias', base: 850, stat: 'looks', clients: ['calon pengantin', 'rombongan wisuda', 'kelompok teater'] },
  musik: { name: 'Komposisi musik', base: 1000, stat: 'smarts', clients: ['studio gim kecil', 'sutradara muda', 'pasangan pengantin'] },
};
export const TIERS = [['Pemula', 0], ['Menengah', 20], ['Ahli', 55], ['Pakar', 110], ['Legenda', 200]] as const;

export const BUSINESSES: Record<string, { name: string; cost: number; margin: number; vol: number; major?: string; /** tidak dijual bebas; dibuka lewat jalur lain */ khusus?: boolean; names: string[] }> = {
  warung: { name: 'Warung makan', cost: 8000, margin: 0.42, vol: 0.25, names: ['Warung Bu Tini', 'Pojok Rasa', 'Dapur Kampung'] },
  kopi: { name: 'Kedai kopi', cost: 25000, margin: 0.34, vol: 0.35, names: ['Kopi Teduh', 'Seduh Pagi', 'Titik Didih'] },
  fashion: { name: 'Merek pakaian', cost: 40000, margin: 0.36, vol: 0.5, names: ['Benang Kota', 'Lurik & Co', 'Kala Senja'] },
  bengkel: { name: 'Bengkel', cost: 35000, margin: 0.3, vol: 0.2, names: ['Bengkel Roda Jaya', 'Mesin Prima'] },
  game: { name: 'Studio game', cost: 90000, margin: 0.38, vol: 0.85, major: 'informatika', names: ['Naga Kecil Games', 'Piksel Purba'] },
  startup: { name: 'Startup teknologi', cost: 150000, margin: 0.4, vol: 1, major: 'informatika', names: ['Gerakin', 'Titipin', 'Langkah AI'] },
  hotel: { name: 'Hotel butik', cost: 600000, margin: 0.24, vol: 0.35, names: ['Hotel Senandika', 'Griya Cempaka'] },
  laundry: { name: 'Binatu', cost: 15000, margin: 0.36, vol: 0.15, names: ['Cuci Bersih Jaya', 'Wangi Kilat'] },
  salon: { name: 'Salon', cost: 22000, margin: 0.36, vol: 0.28, names: ['Salon Melati', 'Gunting Emas'] },
  tani: { name: 'Kebun modern', cost: 30000, margin: 0.33, vol: 0.45, major: 'pertanian', names: ['Kebun Daun Muda', 'Tani Makmur'] },
  toko: { name: 'Toko daring', cost: 12000, margin: 0.38, vol: 0.6, names: ['Lapak Kilat', 'Kotak Coklat'] },
  bimbel: { name: 'Bimbingan belajar', cost: 28000, margin: 0.35, vol: 0.22, major: 'pendidikan', names: ['Bimbel Cerdas Ceria', 'Rumah Paham'] },
  klinik: { name: 'Klinik', cost: 220000, margin: 0.3, vol: 0.2, major: 'kedokteran', names: ['Klinik Sehat Selalu', 'Klinik Harapan'] },
  film: { name: 'Rumah produksi', cost: 130000, margin: 0.38, vol: 0.9, major: 'seni', names: ['Layar Ketiga', 'Gulung Film'] },
  agensi: { name: 'Agensi kreatif', cost: 30000, margin: 0.4, vol: 0.4, khusus: true, names: ['Agensi Meja Panjang', 'Kolektif Siang'] },
  pabrik: { name: 'Pabrik', cost: 1500000, margin: 0.22, vol: 0.3, names: ['Pabrik Karya Baja', 'Tenun Sentosa'] },
};
