/** Bahan isi tab Karier: mata pelajaran, kuis, kursus, proyek kantor, strategi usaha, pesanan lepas, dan dunia panggung. */
import type { Life } from '../core/types';

/* ---------- sekolah ---------- */
export const MAPEL = ['Sains', 'Bahasa', 'Seni', 'Olahraga'] as const;
/** Pelajaran yang paling diperhatikan seleksi tiap jurusan (indeks MAPEL). */
export const MAPEL_JURUSAN: Record<string, number> = { bisnis: 1, informatika: 0, teknik: 0, kedokteran: 0, hukum: 1, pendidikan: 1, seni: 2, komunikasi: 1, sains: 0, politik: 1, psikologi: 1, pertanian: 0, pariwisata: 1 };
export interface Klub { mapel: number; talent?: string; lomba: string; fx: 'skill' | 'health' | 'smarts' | 'popular' }
export const KLUB: Record<string, Klub> = {
  'Paduan suara': { mapel: 2, talent: 'musik', lomba: 'Festival paduan suara', fx: 'skill' }, Futsal: { mapel: 3, talent: 'olahraga', lomba: 'Liga futsal pelajar', fx: 'health' }, Basket: { mapel: 3, talent: 'olahraga', lomba: 'Turnamen basket antarsekolah', fx: 'health' },
  Teater: { mapel: 2, talent: 'akting', lomba: 'Festival drama pelajar', fx: 'skill' }, 'Klub sains': { mapel: 0, talent: 'sains', lomba: 'Olimpiade sains', fx: 'smarts' }, 'Klub robotik': { mapel: 0, talent: 'sains', lomba: 'Kontes robot', fx: 'smarts' },
  Pramuka: { mapel: 3, lomba: 'Jambore', fx: 'health' }, 'Majalah sekolah': { mapel: 1, lomba: 'Lomba menulis', fx: 'smarts' }, 'Klub debat': { mapel: 1, talent: 'bicara', lomba: 'Kejuaraan debat', fx: 'popular' }, Band: { mapel: 2, talent: 'musik', lomba: 'Festival band', fx: 'skill' },
};
export const JABATAN_KLUB = [[0, 'Anggota baru'], [25, 'Anggota inti'], [55, 'Pengurus'], [80, 'Ketua']] as const;
export const SEKOLAH = {
  negeri: { nama: 'Sekolah umum', ket: 'Seimbang dan ramah di kantong', biaya: 0, nilai: 0, stres: 0, min: 0 },
  unggulan: { nama: 'Sekolah unggulan', ket: 'Nilai dan kecerdasan cepat naik, tekanannya juga', biaya: 0, nilai: 3, stres: 5, min: 68 },
  swasta: { nama: 'Sekolah swasta elite', ket: 'Fasilitas lengkap dan pergaulan luas, biayanya besar', biaya: 2600, nilai: 2, stres: 1, min: 45 },
  alam: { nama: 'Sekolah alam', ket: 'Bahagia, sehat, dan minim PR', biaya: 500, nilai: -1, stres: -5, min: 0 },
} as const;
export const GURU_SIFAT = ['sabar', 'galak tapi adil', 'suka bercanda', 'hafal nama semua murid', 'selalu membawa termos kopi', 'tidak pernah telat'];
/** jenjang;soal;jawaban benar;salah;salah. Jenjang 1 SD, 2 SMP, 3 SMA, 4 kuliah. */
export const KUIS = `1;Planet terbesar di tata surya?;Jupiter;Saturnus;Bumi
1;Berapa hasil 7 × 8?;56;54;64
1;Hewan yang bernapas dengan insang?;Ikan;Paus;Katak dewasa
1;Berapa sisi segi enam?;Enam;Lima;Delapan
1;Ibu kota Jepang?;Tokyo;Osaka;Kyoto
1;Tumbuhan membuat makanan lewat proses apa?;Fotosintesis;Fermentasi;Evaporasi
1;Benua paling luas?;Asia;Afrika;Amerika
1;Berapa menit dalam dua setengah jam?;150;120;180
1;Air mendidih di permukaan laut pada suhu berapa?;100 °C;90 °C;120 °C
1;Hewan darat tercepat?;Cheetah;Singa;Kuda
1;Setengah dari setengah adalah?;Seperempat;Satu;Seperdelapan
1;Serangga punya berapa kaki?;Enam;Delapan;Empat
2;Lambang kimia emas?;Au;Ag;Fe
2;Akar kuadrat dari 144?;12;14;11
2;Gas yang paling banyak di udara?;Nitrogen;Oksigen;Karbon dioksida
2;Organ yang memompa darah?;Jantung;Paru-paru;Hati
2;Jumlah sudut dalam segitiga?;180°;360°;90°
2;Sungai terpanjang di Afrika?;Nil;Kongo;Niger
2;Bagian sel yang menyimpan DNA?;Inti sel;Membran;Vakuola
2;Berapa persen 30 dari 120?;25%;30%;40%
2;Lapisan udara tempat cuaca terjadi?;Troposfer;Stratosfer;Mesosfer
2;Samudra terluas di dunia?;Pasifik;Atlantik;Hindia
2;Bilangan prima setelah 13?;17;15;19
2;Tulang terpanjang manusia ada di mana?;Paha;Lengan;Betis
3;Turunan dari x²?;2x;x;x³
3;pH larutan netral?;7;0;14
3;Satuan gaya dalam SI?;Newton;Joule;Watt
3;Penulis "Romeo dan Juliet"?;Shakespeare;Dickens;Tolstoy
3;Nilai sin 30°?;0,5;1;0,87
3;Revolusi Prancis dimulai tahun?;1789;1689;1889
3;Organel penghasil energi sel?;Mitokondria;Ribosom;Lisosom
3;Permintaan naik, pasokan tetap. Harga cenderung?;Naik;Turun;Tetap
3;Partikel bermuatan negatif?;Elektron;Proton;Neutron
3;Logaritma basis 10 dari 1000?;3;10;100
3;Siapa perumus teori evolusi lewat seleksi alam?;Darwin;Mendel;Pasteur
3;Golongan darah donor universal?;O;AB;A
4;Korelasi tinggi berarti?;Belum tentu sebab-akibat;Pasti sebab-akibat;Data salah
4;Notasi untuk pencarian biner?;O(log n);O(n);O(n²)
4;Biaya dari pilihan yang dikorbankan disebut?;Biaya peluang;Biaya tetap;Biaya hangus
4;Nilai p 0,03 dengan batas 0,05 berarti?;Signifikan;Tidak signifikan;Salah hitung
4;Hukum termodinamika kedua bicara soal?;Entropi;Gravitasi;Momentum
4;Inflasi berarti?;Harga umum naik;Gaji turun;Pajak naik
4;Filsuf dari kalimat "Aku berpikir, maka aku ada"?;Descartes;Plato;Kant
4;Integral dari 2x?;x² + C;2x² + C;x + C
4;Mengutip tanpa menyebut sumber disebut?;Plagiarisme;Parafrasa;Anotasi
4;Model bisnis "gratis dulu, bayar untuk lebih"?;Freemium;Waralaba;Monopoli`.split('\n').map(x => { const [l, q, a, b, c] = x.split(';'); return { l: +l, q, a, b, c }; });
export interface Kursus { nama: string; biaya: number; stat: 'smarts' | 'health' | 'looks'; jalur: string[]; lepas: string[]; usaha: string[]; min: number }
/** Kursus dewasa. Sertifikat menambah peluang lamaran, mutu pesanan lepas, dan usaha yang sejenis. */
export const KURSUS: Record<string, Kursus> = {
  bahasa: { nama: 'Bahasa asing', biaya: 700, stat: 'smarts', jalur: ['pilot', 'kantor', 'media', 'riset', 'wisata'], lepas: ['terjemah', 'tulis', 'les'], usaha: ['hotel'], min: 13 },
  presentasi: { nama: 'Bicara di depan umum', biaya: 500, stat: 'looks', jalur: ['politik', 'hukum', 'kantor', 'media', 'guru'], lepas: ['les', 'rias'], usaha: ['startup', 'bimbel'], min: 13 },
  akuntansi: { nama: 'Pembukuan dan pajak', biaya: 800, stat: 'smarts', jalur: ['keuangan', 'kantor', 'ritel', 'kurir'], lepas: ['terjemah'], usaha: ['warung', 'kopi', 'fashion', 'bengkel', 'pabrik', 'laundry', 'salon', 'tani', 'hotel', 'klinik'], min: 16 },
  koding: { nama: 'Pemrograman terapan', biaya: 1200, stat: 'smarts', jalur: ['tech', 'riset', 'keuangan'], lepas: ['koding'], usaha: ['game', 'startup', 'toko'], min: 13 },
  kamera: { nama: 'Kamera dan penyuntingan', biaya: 900, stat: 'looks', jalur: ['media', 'model', 'desain'], lepas: ['foto', 'video'], usaha: ['film'], min: 13 },
  desain: { nama: 'Desain produk', biaya: 900, stat: 'smarts', jalur: ['desain', 'tech'], lepas: ['desain', 'ilustrasi'], usaha: ['fashion', 'game'], min: 13 },
  masak: { nama: 'Sertifikat juru masak', biaya: 750, stat: 'health', jalur: ['kuliner', 'wisata'], lepas: [], usaha: ['warung', 'kopi', 'hotel'], min: 15 },
  medis: { nama: 'Pertolongan pertama', biaya: 350, stat: 'health', jalur: ['medis', 'polisi', 'militer', 'pilot', 'atlet', 'guru'], lepas: ['ojek'], usaha: ['klinik'], min: 15 },
  teknik: { nama: 'Las, listrik, dan mesin', biaya: 800, stat: 'health', jalur: ['militer', 'kurir', 'teknisi'], lepas: ['tukang', 'ojek'], usaha: ['bengkel', 'pabrik', 'laundry', 'tani'], min: 16 },
  pimpin: { nama: 'Kepemimpinan', biaya: 1600, stat: 'smarts', jalur: ['kantor', 'militer', 'polisi', 'politik', 'ritel', 'kuliner', 'medis', 'teknisi'], lepas: [], usaha: ['agensi', 'startup', 'bimbel', 'salon'], min: 20 },
};

/* ---------- kerja ---------- */
export interface Proyek { nama: string; kpi: number; sulit: number; ya: string; tidak: string }
const P = (t: string): Proyek[] => t.trim().split('\n').map((x, i) => { const [nama, kpi, ya, tidak] = x.split(';'); return { nama, kpi: +kpi, sulit: i, ya, tidak }; });
/** Empat proyek tiap jalur: aman, sedang, berat, dan satu taruhan besar. */
export const PROYEK: Record<string, Proyek[]> = {
  kurir: P(`Rapikan rute harian;0;Rutemu hemat empat puluh menit sehari.;Rute barumu melewati pasar. Setiap hari.
Antar barang antik;1;Vas itu tiba utuh, dan kamu baru berani bernapas.;Vas itu kini berupa teka-teki.
Musim belanja akhir tahun;0;Dua ribu paket, nol keluhan.;Gudang penuh, teleponmu lebih penuh.
Buka jalur ke pulau terpencil;2;Warga pulau menamai dermaganya dengan namamu.;Ombak menang telak melawan jadwalmu.`),
  ritel: P(`Tata ulang rak depan;0;Cokelat di dekat kasir laris manis.;Tak ada yang menemukan sabun selama seminggu.
Program pelanggan setia;1;Nenek-nenek kini berlomba mengumpulkan stempel.;Kartunya selalu tertinggal di rumah.
Diskon tengah malam;0;Antrean mengular, kasir tersenyum lelah.;Dua orang berebut penanak nasi.
Buka toko percontohan;2;Toko percontohanmu ditiru satu wilayah.;Toko itu megah, sepi, dan mahal.`),
  kuliner: P(`Menu sarapan baru;0;Bubur racikanmu habis sebelum pukul sembilan.;Hanya kucing dapur yang menyukainya.
Layani pesta pernikahan;1;Tiga ratus piring keluar tepat waktu.;Sup tumpah tepat di sebelah kue pengantin.
Inspeksi kebersihan mendadak;2;Petugas memotret dapurmu sebagai contoh.;Petugas menemukan sesuatu di balik kulkas.
Undang kritikus makanan;0;"Saya menangis di suapan ketiga," tulisnya.;Ia menulis satu kata: "Asin."`),
  polisi: P(`Patroli lingkungan rawan;2;Warga mulai berani menyalakan lampu teras.;Warga mengira kamu tersesat.
Tertibkan balap liar;1;Jalanan kembali tenang pukul sebelas malam.;Mereka lebih cepat. Jauh lebih cepat.
Kasus pencurian berantai;0;Petunjuknya ternyata remah biskuit.;Kamu menangkap orang yang salah dan meminta maaf.
Bongkar jaringan penipuan;0;Tiga puluh korban menerima uangnya kembali.;Mereka pindah sehari sebelum penggerebekan.`),
  militer: P(`Latihan fisik gabungan;0;Peletonmu finis pertama sambil bernyanyi.;Peletonmu salah jalan dan menemukan warung.
Pelatihan rekrutan baru;2;Anak-anak itu kini berbaris seperti satu orang.;Mereka lebih takut pada lumpur daripada padamu.
Evakuasi banjir;1;Seratus warga selamat, termasuk seekor kambing.;Perahu karetmu bocor di tengah jalan.
Misi perdamaian;2;Dua desa berjabat tangan di depanmu.;Kamu pulang dengan luka dan banyak pertanyaan.`),
  kantor: P(`Rapikan laporan bulanan;1;Untuk pertama kali, orang membacanya sampai selesai.;Angkanya benar, kolomnya tertukar.
Hemat biaya kantor;0;Kamu menemukan langganan yang tak pernah dipakai.;Kamu memotong anggaran kopi. Kantor berduka.
Gabungkan dua divisi;2;Mereka berhenti saling menyalin email ke atasan.;Kini ada tiga divisi.
Rebut klien raksasa;0;Tanda tangan itu masuk majalah bisnis.;Mereka memilih pesaing, lalu mengirim bunga.`),
  tech: P(`Bereskan kutu lama;1;Kutu berumur enam tahun itu akhirnya pergi.;Kamu memperbaiki satu, lahir tiga.
Fitur pencarian baru;0;Orang akhirnya menemukan apa yang mereka cari.;Semua pencarian berakhir di halaman bantuan.
Pindahkan server tanpa mati;2;Tak ada yang sadar apa pun terjadi. Itulah kemenangannya.;Mati tiga jam, tepat saat promo.
Bangun produk dari nol;0;Peluncurannya menembus sejuta pengguna.;Peluncurannya dihadiri timmu sendiri.`),
  medis: P(`Posko kesehatan gratis;1;Antreannya panjang, ucapan terima kasihnya lebih panjang.;Hujan deras, dan obatnya salah kirim.
Kurangi waktu tunggu IGD;2;Waktu tunggu turun separuh.;Papan nomor antreannya rusak di hari pertama.
Operasi langka;0;Sembilan jam, lalu garis di monitor itu stabil.;Pasien selamat, tapi harus dioperasi ulang.
Uji terapi baru;0;Hasilnya dimuat jurnal dunia.;Hasilnya sama saja dengan plasebo.`),
  hukum: P(`Bantuan hukum gratis;2;Seorang nenek mempertahankan rumahnya.;Berkasnya kurang satu stempel.
Susun kontrak rumit;1;Tak ada satu celah pun tersisa.;Ada satu celah. Mereka menemukannya.
Gugatan kelompok;0;Empat ratus warga menang bersamamu.;Sidang ditunda untuk ketujuh kalinya.
Bela kasus paling disorot;0;Palu diketuk, ruang sidang bergemuruh.;Kalimatmu dipotong media jadi judul buruk.`),
  guru: P(`Pojok baca kelas;1;Buku-bukunya lusuh karena terus dipinjam.;Pojok baca menjadi pojok tidur.
Kelas tambahan;0;Anak yang dulu diam kini mengangkat tangan.;Yang datang hanya kamu dan kipas angin.
Siapkan tim olimpiade;0;Dua medali pulang bersama bus sekolah.;Mereka kalah, lalu meminta berlatih lagi.
Ubah sekolah tertinggal;2;Tahun ini, semua murid lulus.;Atapnya bocor lebih cepat daripada rencanamu.`),
  riset: P(`Ulangi percobaan lama;2;Hasilnya sama. Ilmu pengetahuan lega.;Hasilnya berbeda, dan tak ada yang tahu kenapa.
Tulis proposal hibah;1;Dananya cair, lengkap dengan jabat tangan.;Ditolak karena salah ukuran margin.
Terbit di jurnal besar;0;Makalahmu dikutip ratusan kali.;Penelaah nomor dua membencinya.
Kejar terobosan;0;Namamu kini menjadi nama sebuah efek.;Alatnya meledak kecil. Kecil sekali.`),
  media: P(`Liputan pasar pagi;0;Penjual cabai itu kini jadi narasumber favorit.;Rekamannya tertutup suara ayam.
Cek fakta pemilu;1;Tiga hoaks tumbang sebelum makan siang.;Koreksimu sendiri perlu dikoreksi.
Siaran langsung badai;2;Kamu melapor miring 45 derajat, dan semua menonton.;Payungmu terbang membawa mikrofon.
Investigasi besar;0;Dua pejabat mundur setelah laporanmu.;Narasumbermu menghilang, pengacaranya tidak.`),
  desain: P(`Segarkan logo lama;1;Kliennya menangis haru.;Kliennya minta logonya dibesarkan.
Rancang taman kecil;2;Anak-anak langsung tahu harus berlari ke mana.;Bangkunya menghadap tembok.
Pameran karya;0;Karyamu difoto lebih banyak daripada makanannya.;Lampunya padam di malam pembukaan.
Menangkan sayembara gedung;2;Cakrawala kota kini punya tanda tanganmu.;Juri memilih bentuk telur.`),
  keuangan: P(`Edukasi nasabah baru;2;Antrean bertanya kini lebih panjang dari antrean tarik tunai.;Mereka hanya datang untuk kalendernya.
Bersihkan kredit macet;1;Kamu menemukan jalan damai untuk semua pihak.;Semua pihak memblokir nomormu.
Kelola dana pensiun;0;Ribuan guru tidur lebih nyenyak.;Pasar turun di hari pertamamu.
Taruhan melawan pasar;0;Semua menertawakanmu, lalu menelepon minta saran.;Pasar tidak peduli pada keyakinanmu.`),
  atlet: P(`Latihan pagi ekstra;0;Napasmu kini lebih panjang dari peluitnya.;Hamstringmu protes keras.
Laga persahabatan;1;Gol indahmu diputar ulang semalaman.;Gol indahmu masuk ke gawang sendiri.
Babak penyisihan;2;Kamu menang di menit terakhir.;Kamu pulang lebih awal dari rencana.
Final kejuaraan;2;Piala itu lebih berat dari dugaanmu.;Kamu melihat orang lain mengangkatnya.`),
  model: P(`Pemotretan katalog;1;Semua foto dipakai, termasuk yang kamu bersin.;Cahayanya menangkap sisi yang salah.
Jalan di pekan mode;0;Langkahmu jadi bahan pembicaraan.;Hak sepatumu menyerah lebih dulu.
Kampanye merek dunia;2;Wajahmu setinggi dua belas lantai.;Mereka mengganti wajahmu dengan seekor anjing.
Sampul majalah edisi khusus;1;Edisinya habis dalam sehari.;Judulnya menutupi wajahmu.`),
  politik: P(`Dengar keluhan warga;1;Jalan berlubang itu akhirnya ditambal.;Keluhannya panjang, pulpenmu habis.
Debat terbuka;0;Satu kalimatmu jadi stiker di mana-mana.;Mikrofonmu masih menyala saat kamu mengeluh.
Galang koalisi;2;Dua kubu yang bermusuhan duduk di meja yang sama.;Mereka bersatu, melawanmu.
Reformasi besar;1;Undang-undang itu lolos dengan selisih satu suara.;Undang-undang itu gagal dengan selisih satu suara.`),
  pilot: P(`Rute wisata pagi;2;Penumpang bertepuk tangan saat mendarat.;Kopi penumpang mendarat lebih dulu.
Simulator darurat;0;Kamu lulus tanpa satu kesalahan.;Kamu menabrak menara. Virtual, untungnya.
Terbang menembus badai;0;Dua ratus orang turun sambil memelukmu.;Kamu berbalik arah dan terlambat enam jam.
Buka rute antarbenua;1;Penerbangan perdana tiba dua menit lebih awal.;Koper semua orang berlibur ke negara lain.`),
  wisata: P(`Tur jalan kaki kota tua;0;Mereka lupa makan siang karena ceritamu.;Setengah rombongan hilang di toko suvenir.
Rombongan tujuh puluh orang;2;Hitunganmu pas dari awal sampai akhir.;Hitunganmu kurang satu. Ia tertidur di bus.
Festival budaya daerah;1;Penari desa itu kini diundang ke luar negeri.;Panggungnya roboh pelan-pelan.
Hidupkan desa wisata;1;Homestay penuh sampai tahun depan.;Pengunjung pertama mengeluh soal suara jangkrik.`),
  teknisi: P(`Perawatan mesin rutin;1;Mesinnya kini mendengkur seperti kucing.;Ada satu baut tersisa. Dari mana?
Perbaiki lift macet;0;Warga lantai dua puluh bersorak.;Lift itu kini berhenti di antara lantai.
Pasang panel surya desa;2;Malam itu, satu desa menyala.;Awan datang dan menetap dua minggu.
Selamatkan pembangkit;0;Kota tak pernah tahu hampir gelap total.;Kota tahu. Gelapnya lima jam.`),
};
export const GAYA_BOS = {
  mentor: { nama: 'Mentor', ket: 'Senang membimbing. Fokus KPI naik lebih cepat.' }, perfeksionis: { nama: 'Perfeksionis', ket: 'Proyek sukses sangat dihargai, kegagalan sangat diingat.' },
  santai: { nama: 'Santai', ket: 'Stres lebih ringan, tapi promosi sering terlupa.' }, ambisius: { nama: 'Ambisius', ket: 'Menuntut lebih, mempromosikan lebih cepat.' }, pilihkasih: { nama: 'Pilih kasih', ket: 'Kedekatan lebih berpengaruh daripada angka.' },
} as const;
export const SIFAT_REKAN = { ramah: 'Ramah', ambisius: 'Ambisius', usil: 'Tukang gosip', pendiam: 'Pendiam', senior: 'Senior', jenius: 'Jenius' } as const;
export const RITME = [['Secukupnya', 'Stres ringan, KPI pelan'], ['Normal', 'Seimbang'], ['Lembur', 'KPI cepat, stres berat, keluarga menunggu']] as const;
/** Keunggulan kerja; satu poin tiap promosi dan tiap empat tahun kerja. Berlaku di semua jalur. */
export const KEUNGGULAN: Record<string, [string, string]> = {
  cekatan: ['Cekatan', 'Fokus KPI 20% lebih besar'], cadangan: ['Tenaga cadangan', '+1 jatah fokus tiap tahun'], baja: ['Mental baja', 'Stres kerja turun 30%'], nego: ['Negosiator', 'Minta naik gaji lebih mudah dan lebih besar'],
  jaringan: ['Jaringan luas', 'Lamaran +10%, tawaran kantor lain lebih sering'], strategis: ['Ahli strategi', 'Peluang proyek +12%'], pemimpin: ['Pemimpin alami', 'Peluang promosi +10%'], akrab: ['Perekat tim', 'Rekan lebih cepat akrab'],
};

/* ---------- usaha ---------- */
export const HARGA = [['Murah', 'Ramai, untung tipis'], ['Wajar', 'Seimbang'], ['Premium', 'Untung besar bila mutu di atas 60']] as const;
export const UPAH = [['Hemat', 'Laba naik, moral turun'], ['Standar', 'Moral terjaga'], ['Murah hati', 'Laba turun, moral dan mutu bertahan']] as const;
export const PRODUK: Record<string, string[]> = {
  warung: ['Nasi bakar asap', 'Sambal tujuh tingkat', 'Paket makan berdua'], kopi: ['Kopi susu gula bakar', 'Seduh dingin jeruk', 'Kelas meracik kopi'], fashion: ['Jaket daur ulang', 'Koleksi kain lawas', 'Sandal harian'], bengkel: ['Servis panggilan', 'Modifikasi listrik', 'Cuci mobil uap'],
  game: ['Gim petani antariksa', 'Gim horor pasar malam', 'Gim masak kooperatif'], startup: ['Asisten jadwal', 'Dompet patungan', 'Peta parkir'], hotel: ['Kamar di atap', 'Sarapan di kebun', 'Paket bulan madu'], pabrik: ['Lini ramah lingkungan', 'Mesin otomatis', 'Kemasan isi ulang'],
  laundry: ['Cuci kilat dua jam', 'Khusus sepatu', 'Antar jemput'], salon: ['Perawatan rambut alami', 'Potong khas', 'Paket pengantin'], tani: ['Sayur hidroponik', 'Wisata petik buah', 'Madu kebun'], toko: ['Langganan bulanan', 'Siaran jualan', 'Gudang cepat'],
  bimbel: ['Kelas ujian masuk', 'Kelas malam', 'Video pelajaran'], klinik: ['Periksa keliling', 'Klinik gigi', 'Konsultasi jarak jauh'], film: ['Serial pendek', 'Dokumenter laut', 'Animasi anak'], agensi: ['Paket merek lengkap', 'Divisi video', 'Pelatihan mitra'],
};
const acakTetap = (a: string, n: number) => { let h = n * 2654435761; for (const x of a) h = Math.imul(h ^ x.charCodeAt(0), 16777619); return ((h ^ (h >>> 13)) >>> 0) % 1000 / 1000; };
/** Arus pasar −1 sampai 1 yang bergelombang beberapa tahun. Sama untuk tahun yang sama, jadi bisa dipelajari pemain. */
export const arus = (s: Pick<Life, 'year' | 'seed'>, kunci: string, putaran = 7) => { const f = acakTetap(kunci, s.seed % 9973) * Math.PI * 2, p = putaran + acakTetap(kunci, 3) * 3; return Math.sin((s.year / p) * Math.PI * 2 + f); };
export const namaArus = (x: number) => (x > 0.6 ? 'Sangat diminati' : x > 0.2 ? 'Sedang naik' : x > -0.2 ? 'Stabil' : x > -0.6 ? 'Sedang turun' : 'Sepi peminat');

/* ---------- lepas ---------- */
export const TARIF = [['Promo', 0.8], ['Pasaran', 1], ['Mahal', 1.3], ['Eksklusif', 1.7]] as const;
export const ALAT = [['Seadanya', 0], ['Layak', 1500], ['Profesional', 9000], ['Kelas dunia', 45000]] as const;
export const PESANAN: Record<string, string[]> = {
  desain: ['Logo baru', 'Kemasan edisi hari raya', 'Poster acara', 'Panduan merek'], tulis: ['Artikel panjang', 'Naskah pidato', 'Memoar keluarga', 'Isi situs web'], koding: ['Situs toko', 'Aplikasi antrean', 'Perbaikan sistem lama', 'Dasbor penjualan'], foto: ['Foto pernikahan', 'Foto menu', 'Potret keluarga', 'Dokumentasi acara'],
  les: ['Persiapan ujian', 'Les hitung', 'Les bahasa', 'Kelas liburan'], ojek: ['Antar ke bandara', 'Kirim katering', 'Antar anak sekolah', 'Keliling kota seharian'], video: ['Video profil', 'Klip musik', 'Iklan pendek', 'Film keluarga'], ilustrasi: ['Buku anak', 'Maskot', 'Mural dinding', 'Kartu permainan'],
  terjemah: ['Terjemahan novel', 'Takarir film', 'Dokumen resmi', 'Juru bahasa acara'], tukang: ['Atap bocor', 'Dapur baru', 'Pagar besi', 'Kamar tambahan'], rias: ['Rias pengantin', 'Rias wisuda', 'Rias panggung', 'Kelas rias'], musik: ['Musik latar', 'Lagu tema', 'Aransemen pernikahan', 'Efek suara gim'],
};
export const ULASAN = [
  ['"Saya kira ini contoh, ternyata hasil akhirnya."', '"Anjing saya ikut kecewa."'], ['"Selesai. Itu saja yang bisa saya bilang."', '"Lama membalas, cepat menagih."'], ['"Lumayan. Sesuai harga."', '"Ada typo di tempat yang mencolok."'],
  ['"Rapi dan tepat waktu."', '"Enak diajak bicara. Akan saya hubungi lagi."'], ['"Melampaui bayangan saya. Ibu saya menangis."', '"Saya sudah simpan nomornya dengan tiga bintang."'],
];

/* ---------- panggung ---------- */
export const GENRE: Record<string, string[]> = { aktor: ['Drama', 'Komedi', 'Laga', 'Horor', 'Roman'], musisi: ['Pop', 'Dangdut', 'Rock', 'Jazz', 'Elektronik'], kreator: ['Masak', 'Gim', 'Perjalanan', 'Edukasi', 'Komedi'], komika: ['Keresahan kota', 'Keluarga', 'Politik', 'Absurd', 'Asmara'], penulis: ['Misteri', 'Roman', 'Fantasi', 'Sejarah', 'Anak'] };
export const USAHA_KARYA = [['Santai', 'Stres ringan, mutu turun'], ['Serius', 'Seimbang'], ['Totalitas', 'Mutu naik, stres dan biaya membengkak']] as const;
export const PIALA: Record<string, string[]> = { aktor: ['Pemeran Terbaik', 'Pemeran Favorit'], musisi: ['Lagu Terbaik', 'Musisi Pilihan'], kreator: ['Kreator Terbaik', 'Video Favorit'], komika: ['Materi Terlucu', 'Komika Pilihan'], penulis: ['Buku Terbaik', 'Penulis Pilihan'] };
export const MEDIA = ['Harian Pagi', 'Majalah Sorot', 'Kolom Kritik Minggu', 'Siniar Kursi Belakang', 'Blog Anonim 77'];
export const KRITIK = [
  ['Saya pulang di menit kelima dan tidak menyesal.', 'Keberanian terbesar di sini adalah merilisnya.', 'Lampu keluarnya paling menarik.'], ['Ada niat baik di suatu tempat.', 'Cocok untuk menemani menyetrika.', 'Saya sudah lupa saat menulis ini.'],
  ['Hangat, jujur, dan enak diikuti.', 'Tidak sempurna, tapi saya tersenyum.', 'Ada satu bagian yang terus teringat.'], ['Saya menikmatinya dua kali, lalu menelepon ibu saya.', 'Standar baru telah lahir.', 'Kritik saya kehabisan bahan.'],
];
export const POSTING: [string, string, number, number, number][] = [ // teks, kunci efek, penggemar, citra, fame
  ['Kamu mengunggah sarapanmu. Ternyata telur bentuk hati menarik banyak orang.', 'good', 0.03, 1, 1], ['Foto lamamu dengan poni miring ditemukan kembali. Semua ikut tertawa.', 'good', 0.04, 2, 1], ['Kamu membalas komentar penggemar sampai subuh.', 'good', 0.03, 4, 0], ['Unggahanmu tenggelam oleh video kucing.', 'neutral', 0, 0, 0],
  ['Kamu salah ketik satu huruf, dan artinya berubah total.', 'bad', 0.01, -6, 2], ['Kamu membuka sedikit proses kreatifmu. Orang terkesan.', 'good', 0.02, 3, 1], ['Akunmu salah mengikuti akun aneh selama empat menit. Ada yang menangkap layarnya.', 'bad', 0, -5, 2], ['Kamu menari dengan kakekmu. Kakekmu kini lebih terkenal.', 'good', 0.06, 4, 2],
];
