import type { Life, Person } from '../core/types';
/** Semua bahan cerita tentang sakit, celaka, kepergian, dan yang tertinggal di hati. */
const daftar = (t: string) => Object.fromEntries(t.trim().split('\n').map(b => { const i = b.indexOf('|'); return [b.slice(0, i), b.slice(i + 1).split('~').map(x => x.trim())]; })) as Record<string, string[]>;

export interface DSakit { nama: string; min: number; max?: number; w: number; /** peluang dasar meninggal per tahun */ ganas: number; /** peluang pulih per tahun */ sembuh: number; gejala: string }
export const SAKIT: Record<string, DSakit> = {
  jantung: { nama: 'penyakit jantung', min: 40, w: 5, ganas: 0.13, sembuh: 0.12, gejala: '{n} harus berhenti di setiap anak tangga ketiga.' },
  kanker: { nama: 'kanker', min: 28, w: 4, ganas: 0.2, sembuh: 0.16, gejala: '{n} mengatakannya sambil menuang minuman, seolah itu soal cuaca.' },
  diabetes: { nama: 'diabetes', min: 35, w: 4, ganas: 0.05, sembuh: 0.06, gejala: '{n} kini menghitung gula di setiap sendok.' },
  ginjal: { nama: 'gagal ginjal', min: 30, w: 2, ganas: 0.15, sembuh: 0.1, gejala: 'Jadwal {n} kini diatur oleh mesin cuci darah.' },
  paru: { nama: 'penyakit paru-paru', min: 35, w: 3, ganas: 0.12, sembuh: 0.14, gejala: 'Batuk {n} terdengar sampai ke rumah sebelah.' },
  demensia: { nama: 'demensia', min: 66, w: 5, ganas: 0.1, sembuh: 0, gejala: 'Kemarin {n} memanggilmu dengan nama orang lain, lalu tersenyum seolah tidak terjadi apa-apa.' },
  parkinson: { nama: 'parkinson', min: 55, w: 2, ganas: 0.07, sembuh: 0, gejala: 'Tangan {n} bergetar saat memegang cangkir, dan ia menyebutnya "menari".' },
  lupus: { nama: 'lupus', min: 14, max: 50, w: 1.5, ganas: 0.05, sembuh: 0.15, gejala: '{n} lelah sepanjang waktu dan bosan menjelaskannya.' },
  infeksi: { nama: 'infeksi berat', min: 2, w: 1.5, ganas: 0.08, sembuh: 0.75, gejala: 'Demam {n} tidak turun selama sembilan hari.' },
};

export interface DCelaka { t: string; min: number; max: number; w: number; kerja?: RegExp; situasi?: string }
/** Selalu dibaca setelah kata "karena". */
export const CELAKA: DCelaka[] = [
  { t: 'kecelakaan motor di jalan licin', min: 17, max: 60, w: 9 }, { t: 'kecelakaan mobil di jalan antarkota', min: 18, max: 85, w: 9 }, { t: 'tertabrak saat menyeberang', min: 9, max: 90, w: 4 }, { t: 'kecelakaan bus dalam perjalanan pulang', min: 12, max: 80, w: 3 },
  { t: 'terpeleset di kamar mandi', min: 60, max: 120, w: 9 }, { t: 'jatuh dari tangga saat mengganti lampu', min: 48, max: 90, w: 5 }, { t: 'jatuh dari atap saat memperbaiki antena', min: 30, max: 75, w: 3 }, { t: 'tersengat listrik saat membongkar televisi', min: 25, max: 80, w: 2 },
  { t: 'tersambar petir saat menyelamatkan jemuran', min: 20, max: 90, w: 1 }, { t: 'terseret arus saat berenang', min: 14, max: 60, w: 3 }, { t: 'tergelincir saat mendaki gunung', min: 18, max: 62, w: 2 }, { t: 'kebakaran di rumahnya', min: 20, max: 100, w: 3 }, { t: 'papan reklame yang roboh diterjang angin', min: 18, max: 90, w: 0.8 },
  { t: 'menolong anak yang hanyut di sungai', min: 18, max: 65, w: 1.6 }, { t: 'berlari ke jalan demi seekor kucing', min: 15, max: 85, w: 1 }, { t: 'kapal yang karam di tengah badai', min: 18, max: 75, w: 1 }, { t: 'reaksi alergi yang datang terlalu cepat', min: 12, max: 70, w: 1.5 },
  { t: 'kecelakaan kerja', min: 18, max: 65, w: 14, kerja: /buruh|tukang|montir|teknisi|kuli|pabrik/ }, { t: 'longsor di tambang', min: 18, max: 65, w: 20, kerja: /tambang/ }, { t: 'badai di tengah laut', min: 18, max: 70, w: 20, kerja: /nelayan|pelaut/ }, { t: 'tugas yang tak pernah selesai di garis depan', min: 18, max: 60, w: 18, kerja: /prajurit|tentara|polisi/ }, { t: 'kecelakaan di jalur yang ia lewati setiap hari', min: 18, max: 70, w: 16, kerja: /sopir|kurir|ojek|supir/ },
  { t: 'serangan yang menghantam kotanya', min: 10, max: 110, w: 30, situasi: 'konflik' }, { t: 'wabah yang melanda negeri', min: 30, max: 120, w: 45, situasi: 'wabah' },
];
export const MENDADAK = ['serangan jantung', 'stroke', 'pecahnya pembuluh darah di otak', 'henti jantung saat tidur'];

/* ---------- bagaimana kabar itu sampai ---------- */
export const KABAR = daftar(`
tua|{n} tertidur di kursi teras dengan radio masih menyala, dan tidak bangun lagi.~{n} pergi dalam tidurnya. Kacamatanya masih terlipat rapi di atas buku.~{n} sempat menghabiskan makan malamnya, memuji masakannya, lalu pergi menjelang subuh.~Lampu kamar {n} menyala sampai siang. Begitulah orang-orang tahu.~{n} pergi dengan tenang, seperti orang yang sudah selesai berkemas.
sakit|Setelah perjuangan panjang melawan {sakit}, {n} melepas genggamannya menjelang pagi.~Mesin di samping ranjang {n} akhirnya diam. Seorang perawat membuka jendela.~{n} kalah dari {sakit}, tapi tidak pernah sekali pun terlihat kalah.~Telepon dari rumah sakit berdering pukul tiga pagi. Kamu sudah tahu sebelum mengangkatnya.
celaka|Teleponnya singkat. {n} meninggal karena {sebab}.~Nomor tak dikenal menelepon tiga kali. Di panggilan keempat kamu mengangkatnya: {n} meninggal karena {sebab}.~Pagi itu {n} pamit seperti biasa. Sorenya seorang petugas berdiri di depan pintu. Penyebabnya {sebab}.~Semua terjadi dalam hitungan detik. {n} meninggal karena {sebab}.
mendadak|Kemarin {n} masih bercanda. Hari ini ia pergi karena {sebab}.~{n} sedang bercerita, berhenti di tengah kalimat, dan tidak melanjutkannya lagi. Dokter menyebutnya {sebab}.~Tidak ada tanda apa pun. {n} meninggal karena {sebab}.
jauh|Kamu mengetahuinya dari unggahan orang lain: {n} meninggal karena {sebab}.~Seseorang di {warung} menyebutnya sambil lalu. "{n}? Lho, kamu belum dengar?" Penyebabnya {sebab}.~Kabar itu datang terlambat dua minggu: {n} meninggal karena {sebab}.
penjara|Sipir memanggilmu ke ruang kecil dan menutup pintunya pelan-pelan. {n} meninggal karena {sebab}.~Kabar itu datang lewat surat yang sudah dibuka petugas. {n} meninggal karena {sebab}.
rantau|Telepon dari negeri asal datang di jam yang salah. {n} meninggal karena {sebab}, ribuan kilometer dari tempatmu berdiri.~Layar ponselmu penuh wajah menangis dengan latar rumah lama. {n} meninggal karena {sebab}.
pendahulu|Rumah ini masih penuh barang {n}. Jaketnya di gantungan, suaranya di kotak pesan. Sekarang giliranmu melanjutkan semuanya.~Semua orang menyalamimu sambil berkata kamu mirip {n}. Kamu tidak tahu harus menjawab apa.
`);

/* ---------- reaksi batin ---------- */
export type Reaksi = 'hancur' | 'sedih' | 'ikhlas' | 'menyesal' | 'matirasa' | 'marah' | 'lega' | 'takpeduli' | 'puas' | 'senyum' | 'lawan' | 'kecil';
/** b dan t: pengali bahagia dan stres terhadap berat duka; duka: bagian yang menetap; pudar: sisa tiap tahun. */
export const REAKSI: Record<Reaksi, { nama: string; b: number; t: number; duka: number; pudar: number }> = {
  hancur: { nama: 'Hancur', b: -0.34, t: 0.2, duka: 1, pudar: 0.6 }, sedih: { nama: 'Sedih', b: -0.2, t: 0.1, duka: 0.5, pudar: 0.5 }, ikhlas: { nama: 'Ikhlas', b: -0.09, t: 0.02, duka: 0.28, pudar: 0.45 },
  menyesal: { nama: 'Terpukul oleh penyesalan', b: -0.38, t: 0.25, duka: 1.1, pudar: 0.72 }, matirasa: { nama: 'Mati rasa', b: 0, t: 0.05, duka: 1, pudar: 1 }, marah: { nama: 'Marah', b: -0.2, t: 0.3, duka: 0.65, pudar: 0.55 },
  lega: { nama: 'Lega, dan merasa bersalah karenanya', b: 0.03, t: -0.12, duka: 0.15, pudar: 0.5 }, takpeduli: { nama: 'Tidak merasakan apa-apa', b: 0, t: 0, duka: 0, pudar: 0 }, puas: { nama: 'Puas', b: 0.1, t: -0.06, duka: 0, pudar: 0 },
  senyum: { nama: 'Tersenyum sambil menangis', b: -0.08, t: -0.02, duka: 0.3, pudar: 0.45 }, lawan: { nama: 'Kehilangan lawan', b: -0.1, t: 0.02, duka: 0.3, pudar: 0.5 }, kecil: { nama: 'Belum mengerti', b: -0.07, t: 0.05, duka: 0.45, pudar: 0.7 },
};
/** Kunci `reaksi`, `reaksi.hubungan`, atau `reaksi.cara`. */
export const BATIN = daftar(`
hancur|Lantai terasa jauh. Seseorang memanggil namamu berkali-kali.~Kamu masih memegang telepon lama setelah sambungannya putus.~Dunia tetap berjalan, dan itu terasa seperti penghinaan.
hancur.ibu|Tak ada lagi yang akan bertanya kamu sudah makan atau belum.~Seumur hidup kamu adalah anak seseorang. Pagi ini rasanya seperti tanah dicabut dari bawah kakimu.
hancur.ayah|Kamu mencari nomornya untuk bertanya harus bagaimana. Lalu kamu ingat.~Langkah kakinya selalu terdengar lebih dulu daripada suaranya. Sekarang lorong itu sunyi.
hancur.anak|Tidak ada kata untuk orang tua yang kehilangan anaknya. Kamu sudah mencarinya.~Kamarnya kamu biarkan seperti pagi itu.
hancur.pasangan|Kamu terbangun dan menyisakan tempat di sisi ranjangnya.~Dua sikat gigi di gelas yang sama. Kamu tidak sanggup memindahkannya.
hancur.saudara|Hanya ia yang ingat masa kecilmu dari sisi yang sama.
hancur.teman|Semua lelucon kalian kini hanya punya satu orang yang mengerti.
sedih|Kamu menangis sebentar di kamar mandi, mencuci muka, lalu keluar lagi.~Ada ruang kosong di tempat yang dulu selalu terisi.~Kamu membaca ulang percakapan terakhir kalian. Isinya soal jemputan.
sedih.ibu|Kamu mencium aroma masakannya di dapur yang tidak menyala.
sedih.ayah|Jam tangannya masih berdetak di mejamu.
sedih.mantan|Kalian sudah lama selesai, tapi sebagian dari masa mudamu ikut pergi.
ikhlas|Kalian sudah mengucapkan semua yang perlu diucapkan. Air matamu jatuh, tapi napasmu tenang.~Ia hidup penuh dan pergi tanpa sakit. Kamu berharap bisa seberuntung itu.~Kamu sudah berduka sedikit demi sedikit sejak lama. Hari ini tinggal melepasnya.
menyesal|Kamu yakin tidak akan peduli. Lalu lututmu lemas.~Ternyata selama ini kamu menunggu salah satu dari kalian meminta maaf lebih dulu. Sekarang tak ada lagi yang ditunggu.~Semua kalimat tajam yang pernah kamu ucapkan pulang malam ini, satu per satu.
menyesal.ibu|Bertahun-tahun kamu menyebutnya musuh. Malam ini kamu memanggilnya Ibu, keras-keras, di ruangan kosong.~Kamu marah padanya seumur hidup, dan baru malam ini tahu marah itu bentuk lain dari rindu.
menyesal.ayah|Kamu selalu bilang tidak butuh ayah. Lalu kamu mencium bau jaketnya dan tidak bisa berdiri.~Kalian sama-sama keras kepala. Kini hanya tersisa satu kepala.
menyesal.saudara|Pertengkaran kalian soal hal yang bahkan tak kamu ingat lagi.
menyesal.anak|Kamu selalu mengira masih ada waktu untuk memperbaikinya.
menyesal.mantan|Di laci paling bawah masih ada fotonya. Kamu selalu bilang lupa membuangnya.
menyesal.musuh|Kamu membencinya dengan sangat rajin. Ternyata hanya sayang yang bisa serajin itu.
menyesal.kenalan|Kalian selalu bilang "kapan-kapan kita ngopi". Kapan-kapan itu sudah habis.
matirasa|Kamu mengangguk, mengucapkan terima kasih, lalu mencuci piring. Kamu menunggu sedihnya datang. Tidak datang.~Kamu mengurus semuanya dengan rapi. Orang-orang memuji ketegaranmu. Kamu sendiri tidak merasakan apa-apa, dan itu menakutkan.~Semua terasa seperti menonton film tentang orang lain.
marah|Kamu marah pada jalan itu, pada cuaca, pada nasib, dan paling marah padanya karena pergi.~Kamu melempar gelas. Tidak membantu. Kamu melempar satu lagi.~Semua orang bilang ini takdir. Kamu ingin membanting pintu di depan wajah mereka.
marah.sakit|Kenapa ia tidak bilang sejak awal? Kenapa tidak ada yang melihatnya?
lega|Hal pertama yang kamu rasakan adalah lega. Hal kedua adalah malu karenanya.~Untuk pertama kalinya setelah bertahun-tahun, tidak ada telepon yang kamu takuti.
lega.sakit|Ia tidak kesakitan lagi. Kamu juga tidak perlu lagi berpura-pura kuat di lorong rumah sakit.
takpeduli|Kamu menunggu sesuatu muncul di dadamu. Yang muncul hanya lapar.~Kamu membaca kabarnya dua kali, mengunci ponsel, lalu meneruskan pekerjaanmu.~Orang-orang menyalamimu dengan mata merah. Kamu berusaha terlihat pantas.
takpeduli.ibu|Ia melahirkanmu, dan hanya itu yang kalian punya. Kamu mencari rasa kehilangan, dan menemukan ruangan yang memang sudah lama kosong.
takpeduli.ayah|Orang menyebutnya ayahmu. Bagimu ia nama di kolom formulir.
takpeduli.musuh|Kamu hampir lupa pernah membencinya.
puas|Kamu tidak akan mengatakannya keras-keras, tapi kamu membeli es krim hari itu.~Kamu tersenyum sebelum sempat mencegahnya.
senyum|Kamu teringat leluconnya yang paling buruk, dan tertawa di tengah isak.~Ia pernah berpesan agar tak ada yang memakai hitam di pemakamannya. Tentu saja.~Semua orang menangis sampai seseorang menceritakan kejadian kambing itu.
lawan|Tanpa lawan, kemenanganmu kehilangan penonton.~Bertahun-tahun kamu bangun pagi demi mengalahkannya. Besok kamu bangun untuk apa?
kecil|Semua orang memakai baju gelap dan berbicara pelan. Kamu bertanya kapan {n} pulang.~Kamu menyimpan separuh biskuitmu untuk {n}. Tak ada yang tega menjelaskannya.~Kamu kira {n} sedang bermain petak umpet, dan sangat pandai bersembunyi.
`);

/* ---------- yang ditinggalkan ---------- */
/** `rahasia`: ditemukan bila hubungan tampak dingin padahal ikatannya dalam. */
export const PUSAKA = daftar(`
rahasia|kardus berisi semua foto dan guntingan berita tentangmu, disusun menurut tahun~surat yang dimulai dengan "Maaf" dan tidak pernah dikirim~buku tabungan kecil atas namamu, diisi sedikit setiap bulan selama bertahun-tahun~ponsel dengan dua belas pesan untukmu yang tak pernah jadi dikirim~kado ulang tahunmu yang dibungkus rapi, satu untuk setiap tahun kalian tidak bicara
ibu|buku resep dengan satu bahan dicoret dan tulisan "jangan percaya takarannya"~kotak jahit berisi kancing dari semua baju masa kecilmu~selendang yang masih berbau rumah
ayah|jam tangan yang selalu terlambat empat menit~kotak perkakas dengan label tulisan tangan di setiap laci~radio tua yang hanya menangkap satu stasiun
saudara|kelereng yang dulu kalian perebutkan~foto kalian berdua dengan gigi ompong yang sama
anak|gambar krayon berjudul "keluargaku"~sepatu kecil dengan tali yang belum pernah terikat benar
pasangan|cincin di dalam mangkuk kecil dekat wastafel~daftar belanja terakhir, dengan makanan kesukaanmu di urutan pertama~jaket yang selalu kalian perebutkan saat dingin
teman|kaset rekaman kalian menyanyi sumbang~taruhan tertulis yang kini resmi kamu menangkan
mantan|buku yang kamu pinjamkan dulu, dengan pembatas di halaman terakhir
musuh|foto lama kalian berdua, dengan wajahmu dilingkari spidol merah
humoris|surat wasiat palsu yang mewariskan "semua utangku"~daftar lelucon untuk dibacakan di pemakamannya
dermawan|buku catatan berisi nama orang yang pernah ia bantu, tanpa keterangan jumlah
bijak|secarik kertas: "Kamu akan baik-baik saja. Aku sudah memeriksanya."
pendiam|buku harian. Ternyata ia punya banyak sekali yang ingin dikatakan
materialistis|brankas yang setelah dibuka berisi kunci brankas lain
`);
/** Siapa yang ikut kehilangan: `yang ditinggal`. */
export const DITINGGAL = daftar(`
ibu|Ibumu masih menyiapkan dua cangkir setiap pagi.~Ibumu kini tidur dengan lampu menyala.~Ibumu bercerita kepada kursi kosong di meja makan.
ayah|Ayahmu belajar memasak nasi di usia setua ini, dan menangis saat berhasil.~Ayahmu duduk di mobil yang terparkir selama satu jam.~Ayahmu masih membelikan bunga setiap hari Jumat.
pasangan|Kalian berdua berduka dengan cara yang berbeda, di rumah yang sama.
`);
export const PULIH = ['Tahun ini kamu bisa menyebut nama {n} tanpa suaramu bergetar.', 'Kamu tertawa saat mengingat {n}, dan baru menyadarinya kemudian.', 'Kamu memimpikan {n}. Kalian mengobrol soal hal sepele, dan kamu bangun dengan tenang.', 'Lagu kesukaan {n} diputar di radio. Kali ini kamu tidak mematikannya.'];
export const SEMBUH = ['{N} dinyatakan sembuh. Ia merayakannya dengan makan semua yang dilarang dokter.', 'Hasil tes terakhir {n} bersih. Kalian membacanya tiga kali.', '{N} pulang dari rumah sakit dengan berjalan kaki, hanya untuk membuktikan bahwa ia bisa.'];
export const WALI = ['Semua sudah diputuskan di ruang tamu saat kamu tidur: mulai sekarang kamu tinggal bersama {n}.', '{N} datang dengan koper kosong. "Ini untuk barang-barangmu," katanya pelan.'];

/* ---------- mengenang ---------- */
export type Kenang = 'ziarah' | 'surat' | 'cerita';
export const KENANG: Record<Kenang, { l: string; min: number; bebas?: boolean; t: string[]; dingin: string[] }> = {
  ziarah: { l: 'Ziarah', min: 4, bebas: true, t: ['Kamu mencabut rumput liar dan menceritakan tahunmu kepada {n}.', 'Kamu membawa {jajan} kesukaan {n}, lalu memakannya separuh.', 'Hujan turun saat kamu sampai. Kamu memayungi nisannya, bukan dirimu.', 'Ada bunga segar yang bukan darimu. Kamu senang {n} masih diingat orang lain.'], dingin: ['Kamu berdiri lima menit, membaca tanggalnya, lalu pulang.', 'Kamu datang karena merasa harus. Anginnya dingin.'] },
  surat: { l: 'Tulis surat', min: 7, t: ['Kamu menulis tiga halaman kepada {n}, lalu menyimpannya di buku kesukaannya.', 'Suratmu hanya satu baris, tapi butuh semalam untuk menulisnya.', 'Kamu menulis semua kabar keluarga. {N} pasti ingin tahu.'], dingin: ['Kamu menulis "Halo", lalu menatap kertas itu sampai kopimu dingin.'] },
  cerita: { l: 'Ceritakan kisahnya', min: 6, t: ['Kamu menceritakan kejadian memalukan {n} kepada keluarga. Semua tertawa sampai menangis.', 'Kamu menirukan cara {n} bersin. Selama satu detik, ia ada di ruangan itu.', 'Kamu baru tahu dari orang lain bahwa {n} pernah menang lomba menari.'], dingin: ['Seseorang bertanya seperti apa {n}. Kamu mengarang jawabannya.'] },
};
/** Ziarah kepada orang yang dulu kamu benci bisa membuka sesuatu. */
export const TERBUKA = ['Penjaga makam bertanya namamu, lalu mengangguk. "Ia sering membicarakanmu," katanya.', 'Seorang tetangga lama menghampirimu. "Ia menyimpan fotomu di dompet sampai akhir."'];

/* ---------- petunjuk isi hati ---------- */
export const ISI_HATI: [(a: number, b: number, p: Person, s: Life) => boolean, string[]][] = [
  [(a, b, p) => p.kind === 'musuh' && b >= 42, ['Anehnya, harimu terasa kurang lengkap tanpa kabar buruk tentangnya.']],
  [(a, b) => a < 35 && b >= 50, ['Kamu bilang sudah tidak peduli, tapi masih hafal jadwal hariannya.', 'Kamu masih marah. Orang tidak marah selama ini pada seseorang yang tak berarti.', 'Namanya selalu membuatmu diam sedetik lebih lama.']],
  [(a, b) => a < 35 && b < 35, ['Kalau ia pergi besok, mungkin kamu baru menyadarinya lusa.', 'Ia lebih mirip nama daripada orang bagimu.']],
  [(a, b) => a >= 60 && b >= 60, ['Sulit membayangkan hidup tanpanya.', 'Ada banyak hal yang hanya kalian berdua yang mengerti.']],
  [(a, b) => a >= 60 && b < 42, ['Kalian akrab, tapi ceritanya masih baru.']],
  [() => true, ['Ada rasa sayang di sana, meski jarang diucapkan.', 'Hubungan kalian biasa saja, dan kadang itu cukup.']],
];
