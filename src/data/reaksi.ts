import type { RelKind, Tone } from '../core/types';
/** Semua perasaan yang bisa muncul dari lawan bicara. `rel` = rentang perubahan hubungan. */
export interface Rasa { nama: string; rel: [number, number]; baik: -1 | 0 | 1; b?: number; t?: number; tone?: Tone }
const r = (nama: string, a: number, z: number, baik: Rasa['baik'], b = 0, t = 0, tone: Tone = baik > 0 ? 'good' : baik < 0 ? 'bad' : 'neutral'): Rasa => ({ nama, rel: [a, z], baik, b, t, tone });
export const RASA = {
  bahagia: r('Bahagia', 8, 15, 1, 5, -4), terharu: r('Terharu', 12, 20, 1, 6, -5), tertawa: r('Tertawa lepas', 7, 13, 1, 6, -6), hangat: r('Hangat', 5, 10, 1, 3, -4),
  kagum: r('Kagum', 8, 14, 1, 5, -2), tersipu: r('Tersipu', 6, 12, 1, 4, -2), lega: r('Lega', 6, 12, 1, 3, -6), luluh: r('Memaafkan', 14, 26, 1, 6, -8),
  biasa: r('Biasa saja', 0, 3, 0), canggung: r('Canggung', -3, 1, 0, -1, 2), bosan: r('Bosan', -5, 0, 0, -1), dingin: r('Dingin', -6, -1, -1, -3, 2), sedih: r('Sedih', -5, 3, 0, -4, 3),
  curiga: r('Curiga', -7, -2, -1, -2, 3), cemburu: r('Cemburu', -10, -4, -1, -3, 5), kecewa: r('Kecewa', -11, -5, -1, -4, 4), tersinggung: r('Tersinggung', -13, -6, -1, -4, 5), marah: r('Marah', -20, -10, -1, -6, 8), murka: r('Murka', -34, -20, -1, -9, 12),
} satisfies Record<string, Rasa>;
export type KRasa = keyof typeof RASA;

export type Aksi = 'waktu' | 'curhat' | 'puji' | 'canda' | 'nasihat' | 'bantu' | 'traktir' | 'jahil' | 'rayu' | 'tegur' | 'hina' | 'maaf';
export interface DAksi { l: string; biaya?: number; /** bobot dasar tiap reaksi */ w: Partial<Record<KRasa, number>>; buka: string[] }
export const AKSI: Record<Aksi, DAksi> = {
  waktu: { l: 'Habiskan waktu', w: { bahagia: 24, hangat: 26, tertawa: 18, terharu: 5, biasa: 14, canggung: 7, bosan: 9, sedih: 3, tersinggung: 3, marah: 2, curiga: 1 }, buka: ['Kamu mengajak {n} jalan-jalan sore tanpa tujuan.', 'Kamu dan {n} memasak {makan} bersama.', 'Kamu mengajak {n} menonton film.', 'Kamu duduk di teras bersama {n} sampai lampu jalan menyala.', 'Kamu menemani {n} berbelanja ke pasar.', 'Kamu dan {n} membongkar kotak foto lama.', 'Kamu mengajak {n} bermain kartu.'] },
  curhat: { l: 'Bicara dari hati', w: { terharu: 20, hangat: 26, lega: 20, sedih: 12, biasa: 7, canggung: 12, bosan: 5, dingin: 4, kecewa: 5, tersinggung: 3, marah: 2 }, buka: ['Kamu bercerita kepada {n} tentang hal yang mengganjal akhir-akhir ini.', 'Kamu bertanya kepada {n} apa yang sebenarnya ia takutkan.', 'Kamu mengaku kepada {n} bahwa tahun ini berat.', 'Kamu dan {n} bicara sampai {minum} menjadi dingin.', 'Kamu mengungkit kenangan yang lama tak dibicarakan dengan {n}.'] },
  puji: { l: 'Beri pujian', w: { bahagia: 22, tersipu: 26, terharu: 9, tertawa: 8, hangat: 12, biasa: 8, canggung: 9, curiga: 9, tersinggung: 4 }, buka: ['Kamu memuji cara {n} menghadapi masalah.', 'Kamu bilang kepada {n} bahwa ia terlihat menawan hari ini.', 'Kamu memuji {makan} buatan {n}.', 'Kamu memuji {n} di depan banyak orang.', 'Kamu menulis pesan pendek yang memuji {n}.', 'Kamu memuji selera humor {n}.'] },
  canda: { l: 'Bercanda', w: { tertawa: 42, bahagia: 12, hangat: 8, biasa: 9, canggung: 11, bosan: 5, tersinggung: 12, marah: 4, sedih: 2 }, buka: ['Kamu menceritakan lelucon tiga babak kepada {n}.', 'Kamu menirukan cara {n} berjalan.', 'Kamu mengirim gambar konyol kepada {n}.', 'Kamu bercanda soal potongan rambut {n}.', 'Kamu membuat permainan kata dari nama {n}.', 'Kamu menirukan suara penyiar berita untuk {n}.'] },
  nasihat: { l: 'Minta nasihat', w: { bahagia: 14, kagum: 6, hangat: 28, terharu: 9, tertawa: 7, biasa: 12, canggung: 6, bosan: 6, kecewa: 4, marah: 2, curiga: 3 }, buka: ['Kamu meminta pendapat {n} tentang pilihan besar.', 'Kamu bertanya kepada {n}: "Kalau kamu jadi aku, bagaimana?"', 'Kamu meminta {n} menilai rencanamu dengan jujur.', 'Kamu bertanya kepada {n} bagaimana ia melewati masa sulit.'] },
  bantu: { l: 'Tawarkan bantuan', w: { bahagia: 20, terharu: 18, lega: 24, hangat: 14, biasa: 8, canggung: 7, curiga: 4, tersinggung: 9, marah: 2 }, buka: ['Kamu membantu {n} memindahkan lemari.', 'Kamu mengantre mengurus surat-surat untuk {n}.', 'Kamu memperbaiki keran bocor di rumah {n}.', 'Kamu menawarkan diri membereskan pekerjaan {n} yang menumpuk.', 'Kamu mengantar {n} ke dokter.'] },
  traktir: { l: 'Traktir makan', biaya: 60, w: { bahagia: 30, hangat: 18, tertawa: 14, terharu: 7, biasa: 10, canggung: 7, curiga: 5, kecewa: 5, tersinggung: 4 }, buka: ['Kamu mentraktir {n} {makan}.', 'Kamu mengajak {n} makan di tempat yang sedang ramai dibicarakan.', 'Kamu membayar semua pesanan {n}, termasuk {jajan} ketiganya.', 'Kamu mengajak {n} ke {warung} langgananmu.'] },
  jahil: { l: 'Jahili', w: { tertawa: 32, bahagia: 6, biasa: 6, canggung: 5, tersinggung: 17, marah: 15, murka: 4, sedih: 4, kecewa: 5 }, buka: ['Kamu mengganti gula {n} dengan garam.', 'Kamu bersembunyi di balik pintu dan mengagetkan {n}.', 'Kamu menukar sepatu kiri dan kanan {n}.', 'Kamu menempel kertas lucu di punggung {n}.', 'Kamu mengatur semua jam {n} lebih cepat satu jam.', 'Kamu menelepon {n} dengan suara petugas pajak.'] },
  rayu: { l: 'Rayu', w: { tersipu: 30, bahagia: 20, tertawa: 15, terharu: 10, hangat: 8, canggung: 8, biasa: 5, curiga: 8, tersinggung: 3, dingin: 4 }, buka: ['Kamu berbisik kepada {n} bahwa kamu masih gugup di dekatnya.', 'Kamu menulis puisi empat baris untuk {n}.', 'Kamu mengajak {n} berdansa di dapur diiringi {musik}.', 'Kamu menyelipkan bunga di tas {n}.', 'Kamu menatap {n} sedikit lebih lama dari biasanya.'] },
  tegur: { l: 'Tegur kebiasaannya', w: { lega: 7, kagum: 6, hangat: 8, terharu: 4, biasa: 11, canggung: 8, dingin: 10, sedih: 9, tersinggung: 22, marah: 15, murka: 3, kecewa: 7 }, buka: ['Kamu menegur {n} karena selalu terlambat.', 'Kamu bilang terus terang bahwa ucapan {n} kemarin menyakitkan.', 'Kamu mengingatkan {n} soal janji yang belum ditepati.', 'Kamu menegur cara {n} memperlakukan orang lain.'] },
  hina: { l: 'Ajak bertengkar', w: { marah: 30, murka: 20, tersinggung: 20, sedih: 10, dingin: 9, kecewa: 8, tertawa: 3, lega: 2 }, buka: ['Kamu mengungkit kesalahan lama {n} di tengah makan malam.', 'Kamu bilang {n} tidak pernah becus mengurus apa pun.', 'Kamu membanting pintu di depan {n}.', 'Kamu menyebut {n} beban bagi semua orang.', 'Kamu mengejek mimpi {n}.'] },
  maaf: { l: 'Minta maaf', w: { luluh: 34, terharu: 10, lega: 10, canggung: 8, dingin: 14, curiga: 8, sedih: 5, marah: 9, kecewa: 4 }, buka: ['Kamu meminta maaf kepada {n} tanpa kata "tapi".', 'Kamu datang ke rumah {n} membawa {jajan} dan permintaan maaf.', 'Kamu menulis surat permintaan maaf dua halaman untuk {n}.', 'Kamu meminta maaf kepada {n} dengan suara yang hampir tidak terdengar.'] },
};

const urai = (t: string) => Object.fromEntries(t.trim().split('\n').map(b => { const i = b.indexOf('|'); return [b.slice(0, i), b.slice(i + 1).split('~').map(x => x.trim())]; })) as Record<string, string[]>;
/** Tanggapan per aksi dan perasaan: `aksi.rasa|teks~teks`. */
export const TANGGAP = urai(`
waktu.bahagia|{n} berjalan pulang sambil bersenandung.~"Kenapa kita tidak sering begini?" tanya {n}.~{n} sudah menyebut rencana untuk minggu depan, lalu minggu depannya lagi.
waktu.hangat|Kalian tidak banyak bicara, dan itu terasa pas.~{n} menyandarkan kepala sebentar, lalu pura-pura tidak.~Tak ada yang istimewa hari itu. Justru itu yang {n} suka.
waktu.tertawa|Kalian salah jalan dua kali, dan {n} tertawa sampai harus duduk.~{n} tertawa begitu keras sampai orang-orang menoleh.
waktu.terharu|{n} memotret langit, lalu diam-diam memotretmu.~"Terima kasih sudah meluangkan waktu," kata {n}, agak serak.
waktu.biasa|{n} menikmatinya, atau setidaknya tidak mengeluh.~"Lumayan," kata {n}. Dari {n}, itu sudah banyak.
waktu.canggung|Kalian kehabisan bahan obrolan di menit kesepuluh.~Kalian berdua memeriksa jam pada saat yang sama.
waktu.bosan|{n} menguap tiga kali dan menghitung ubin.~{n} tertidur sebelum bagian yang seru.
waktu.sedih|Sebuah lagu lewat, dan {n} tiba-tiba terdiam lama.~"Dulu kita sering ke sini," kata {n}. Matanya ke arah lain.
waktu.tersinggung|Kamu terlalu sering melihat ke tempat lain. {n} memperhatikannya.~"Kamu ada di sini atau tidak?" tanya {n}.
waktu.marah|Kalian bertengkar soal arah jalan, lalu soal semuanya.~{n} pulang duluan tanpa pamit.
waktu.curiga|"Tumben. Ada maunya, ya?" tanya {n}.
curhat.terharu|{n} memegang tanganmu sampai ceritamu selesai.~{n} bercerita sesuatu yang belum pernah diceritakan kepada siapa pun.~Mata {n} berkaca-kaca. "Kenapa baru sekarang bilang?"
curhat.hangat|{n} tidak memberi solusi. Ia hanya menggeser duduknya lebih dekat.~"Aku juga pernah begitu," kata {n}, dan dunia terasa sedikit lebih ringan.
curhat.lega|{n} menghembuskan napas panjang. Rupanya ia menunggu obrolan ini.~Kalian berdua tidur nyenyak malam itu.
curhat.sedih|{n} menangis, dan kamu kehabisan kata.~Ternyata luka {n} lebih dalam dari yang kamu kira.
curhat.biasa|{n} mengangguk di tempat yang tepat.~"Nanti juga lewat," kata {n}.
curhat.canggung|{n} menepuk pundakmu tiga kali, lalu membahas cuaca.~{n} tertawa di saat yang salah, lalu meminta maaf.
curhat.bosan|{n} menjawab "oh" sebelas kali. Kamu menghitungnya.
curhat.dingin|"Semua orang punya masalah," kata {n} datar.
curhat.kecewa|"Jadi selama ini kamu menyembunyikannya dariku?"~{n} kecewa karena bukan orang pertama yang tahu.
curhat.tersinggung|{n} merasa sebagian ceritamu sedang menyindirnya.
curhat.marah|Kejujuranmu membuka luka lama, dan {n} meledak.
puji.bahagia|{n} tersenyum sepanjang sisa hari.~{n} menceritakan pujianmu kepada tiga orang.
puji.tersipu|{n} menutup wajahnya. "Ah, apa sih."~Telinga {n} memerah sampai ujung.~{n} mendadak sibuk merapikan sesuatu yang sudah rapi.
puji.terharu|"Belum pernah ada yang bilang begitu kepadaku," kata {n} pelan.
puji.tertawa|{n} tertawa. "Sudah, sudah, kamu mau pinjam apa?"
puji.hangat|{n} membalas dengan pujian yang membuatmu salah tingkah.
puji.biasa|"Makasih," kata {n}, seperti orang yang sudah tahu.
puji.canggung|{n} menjawab, "Kamu juga," padahal kalimatnya tidak cocok.
puji.curiga|{n} menyipitkan mata. "Kamu habis merusak apa?"~"Ada maunya," gumam {n}.
puji.tersinggung|"Hari INI? Berarti biasanya tidak?" tanya {n}.~{n} mengira kamu sedang menyindir.
canda.tertawa|{n} tertawa sampai {minum} keluar dari hidungnya.~Lima menit kemudian {n} baru paham, dan tertawa lebih keras.~{n} membalas dengan lelucon yang lebih parah.
canda.bahagia|"Aku butuh itu hari ini," kata {n}.
canda.hangat|Leluconnya jelek. {n} tetap tersenyum untukmu.
canda.biasa|{n} mengangkat satu alis. Nilainya enam dari sepuluh.
canda.canggung|Hening. Seekor jangkrik mengambil alih panggung.~{n} bertanya bagian mana yang lucu. Kamu menjelaskannya. Itu memperburuk keadaan.
canda.bosan|"Yang itu sudah pernah," kata {n}.
canda.tersinggung|{n} tersenyum tipis, lalu pindah tempat duduk.~Leluconmu mengenai sesuatu yang {n} sembunyikan baik-baik.
canda.marah|"Itu tidak lucu!" Seluruh ruangan mendengarnya.
canda.sedih|{n} tertawa, lalu tawanya pelan-pelan habis.
nasihat.bahagia|{n} merasa dibutuhkan. Dadanya membusung sepanjang sore.
nasihat.kagum|"Berani juga kamu memikirkan itu," kata {n}.
nasihat.hangat|{n} berpikir lama, lalu memberi jawaban yang kamu simpan bertahun-tahun.~{n} menggambar rencananya di kertas pembungkus {jajan}.
nasihat.terharu|"Kamu masih mau mendengarku," kata {n}, setengah tak percaya.
nasihat.tertawa|"Jangan tiru aku, itu nasihatku!" {n} tertawa.
nasihat.biasa|"Ikuti kata hatimu," kata {n}, seperti kalender dinding.
nasihat.canggung|{n} mengaku sebenarnya ia juga tidak tahu.
nasihat.bosan|{n} memberi nasihat yang sama seperti tahun lalu.
nasihat.kecewa|"Kamu bertanya, tapi tidak pernah mendengarkan," kata {n}.
nasihat.marah|Nasihatnya berubah menjadi ceramah, lalu menjadi teriakan.
nasihat.curiga|"Siapa yang menyuruhmu bertanya begini?" tanya {n}.
bantu.bahagia|{n} memaksamu membawa pulang sekotak {makan}.
bantu.terharu|{n} berdiri di pintu sampai kamu tak terlihat lagi.~"Aku tidak akan lupa ini," kata {n}.
bantu.lega|{n} duduk untuk pertama kalinya hari itu.~Beban yang {n} pikul sendirian kini tinggal setengah.
bantu.hangat|Kalian bekerja tanpa banyak bicara, seperti satu tim lama.
bantu.biasa|"Taruh situ saja," kata {n}.
bantu.canggung|Kamu merusak dua hal lain saat membantu. {n} bilang tidak apa-apa.
bantu.curiga|{n} bertanya berapa yang harus ia bayar.
bantu.tersinggung|"Aku bisa sendiri," kata {n}, dan rahangnya mengeras.~{n} merasa kamu menganggapnya lemah.
bantu.marah|Kamu membuang barang yang ternyata kenangan paling berharga milik {n}.
traktir.bahagia|{n} menghabiskan semuanya, lalu melirik piringmu.~{n} menutup mata di suapan pertama.
traktir.hangat|Kalian duduk sampai pelayannya mulai membalik kursi.
traktir.tertawa|{n} salah memesan level pedas. Kalian tertawa sambil menangis.
traktir.terharu|"Dulu aku tidak pernah mampu makan di sini," kata {n}.
traktir.biasa|{n} makan dengan tenang dan mengucap terima kasih.
traktir.canggung|{n} berkeras membayar. Kalian berebut nota selama lima menit.
traktir.curiga|"Oke, sekarang katakan kabar buruknya," kata {n}.
traktir.kecewa|{n} alergi pada hampir semua isi menu. Kamu seharusnya tahu.
traktir.tersinggung|"Kamu pikir aku tidak sanggup bayar?" tanya {n}.
jahil.tertawa|{n} menjerit, lalu tertawa sampai berlutut.~{n} diam-diam mulai merencanakan pembalasan. Kamu bisa melihatnya.
jahil.bahagia|"Sudah lama tidak ada yang menjahiliku," kata {n} senang.
jahil.biasa|{n} sudah menduganya dan tidak berkedip sedikit pun.
jahil.canggung|Ternyata kamu salah sasaran: itu bukan milik {n}.
jahil.tersinggung|{n} tidak tertawa. Orang-orang di sekitarnya iya.~"Dewasalah sedikit," kata {n}.
jahil.marah|{n} mengejarmu dua blok. Ia tidak sedang bermain.~Gara-gara ulahmu, {n} terlambat ke acara penting.
jahil.murka|Ulahmu merusak sesuatu yang mahal. {n} berteriak sampai suaranya habis.
jahil.sedih|{n} mengira kamu satu-satunya orang yang tidak akan begitu.
jahil.kecewa|{n} membereskan semuanya dalam diam. Itu lebih buruk daripada dimarahi.
rayu.tersipu|{n} lupa apa yang sedang ia kerjakan.~{n} memukul lenganmu pelan, tersenyum ke arah lain.
rayu.bahagia|{n} membacanya keras-keras dua kali, lalu menyimpannya di dompet.~{n} menarikmu untuk satu lagu lagi.
rayu.tertawa|"Dari mana kamu belajar itu?" {n} tertawa, tapi pipinya merah.
rayu.terharu|"Setelah selama ini, kamu masih begini," bisik {n}.
rayu.hangat|{n} menautkan jarinya ke jarimu.
rayu.canggung|Kamu tersandung di kalimat terakhir. {n} pura-pura tidak dengar.
rayu.biasa|"Cucian belum dijemur," jawab {n}.
rayu.curiga|"Kamu habis melakukan apa?" tanya {n}.~{n} mencium kemejamu, mencari petunjuk.
rayu.tersinggung|Kamu salah menyebut tanggal jadian kalian.
rayu.dingin|{n} menarik tangannya pelan-pelan.
tegur.lega|"Terima kasih sudah jujur," kata {n}. "Yang lain cuma berbisik."
tegur.kagum|{n} menatapmu lama. "Kamu berani juga."
tegur.hangat|{n} mengangguk. Seminggu kemudian ia benar-benar berubah sedikit.
tegur.terharu|"Cuma orang yang peduli yang mau menegur," kata {n}.
tegur.biasa|"Iya, iya," kata {n}. Kamu tahu artinya: tidak.
tegur.canggung|{n} tertawa kecil dan mengganti topik ke harga beras.
tegur.dingin|{n} menjawab dengan satu huruf.
tegur.sedih|{n} menunduk. Rupanya ia sudah memarahi dirinya sendiri lebih dulu.
tegur.tersinggung|"Kamu sendiri bagaimana?" balas {n}.~{n} menyusun daftar kesalahanmu. Urut abjad.
tegur.marah|{n} membalas setiap kalimatmu dengan suara dua kali lebih keras.
tegur.murka|{n} melempar piring. Meleset, dan mungkin memang disengaja.
tegur.kecewa|"Kukira kamu ada di pihakku," kata {n}.
hina.marah|Kalian saling berteriak sampai tetangga keluar.~{n} membalas dengan rahasia yang dulu kamu percayakan kepadanya.
hina.murka|{n} menyuruhmu keluar dan mengunci pintu dua kali.~{n} merobek foto kalian tepat di tengah.
hina.tersinggung|{n} berdiri, mengambil jaket, dan pergi tanpa menoleh.
hina.sedih|{n} tidak membalas. Bahunya berguncang.~Kata-katamu mengenai tepat di tempat yang {n} takuti.
hina.dingin|"Sudah selesai?" tanya {n}. Suaranya seperti lantai kamar mandi.
hina.kecewa|"Aku tidak mengenalmu lagi," kata {n}.
hina.tertawa|{n} mengira kamu bercanda dan tertawa terbahak. Kamu kehilangan amarahmu.
hina.lega|Setelah semua teriakan habis, kalian berdua mengakui hal yang sebenarnya.
maaf.luluh|{n} diam lama, lalu membuka pintu lebih lebar.~"Aku juga salah," kata {n}.~{n} memelukmu sebelum kalimatmu selesai.
maaf.terharu|{n} menangis. "Aku kira kamu tidak akan pernah datang."
maaf.lega|{n} mengembalikan barangmu yang selama ini ia sandera.
maaf.canggung|Kalian berjabat tangan seperti dua orang asing. Tapi berjabat tangan.
maaf.dingin|"Oke," kata {n}. Hanya itu.~{n} menerima {jajan}-nya, bukan permintaan maafnya.
maaf.curiga|"Siapa yang menyuruhmu?" tanya {n}.
maaf.sedih|"Aku ingin memaafkanmu," kata {n}. "Belum bisa."
maaf.marah|{n} menutup pintu sebelum kamu selesai bicara.~Permintaan maafmu membuka ronde kedua.
maaf.kecewa|"Kamu bilang begitu juga tahun lalu," kata {n}.
`);
/** Dipakai untuk aksi apa pun, supaya kalimat tidak cepat habis. */
export const UMUM = urai(`
bahagia|Wajah {n} menyala seperti lampu teras.~{n} bercerita tentang hari ini kepada semua orang.~{n} melambaikan tangan sampai kamu berbelok.
terharu|{n} memelukmu lebih lama dari biasanya.~{n} menghapus matanya dan menyalahkan debu.
tertawa|{n} tertawa sampai perutnya sakit.~Besoknya {n} masih menirukan kejadian itu.
hangat|{n} tersenyum dengan seluruh wajahnya.~Ada sesuatu yang melunak di antara kalian.
kagum|{n} menatapmu seperti baru pertama kali mengenalmu.
tersipu|{n} tersenyum ke arah lantai.
lega|Bahu {n} turun beberapa senti.
luluh|Kalian berdamai, dan {n} menuangkan {minum} untuk dua orang.
biasa|{n} mengangkat bahu.~{n} bilang "boleh juga".
canggung|Kalian sama-sama mencari alasan untuk pulang.
bosan|{n} melirik jam, lalu melirik lagi.
dingin|{n} menjawab seperlunya.
sedih|{n} tersenyum, tapi matanya tidak ikut.
curiga|{n} mengamatimu seperti membaca kontrak.
cemburu|"Kamu lebih senang dengan orang lain, ya?" tanya {n}.~{n} bertanya siapa saja yang kamu temui minggu ini.
kecewa|{n} menghela napas panjang dan tidak menjelaskan.
tersinggung|{n} menjawab dengan senyum yang tidak sampai ke mata.
marah|Suara {n} naik satu oktaf.~{n} membanting pintu. Bingkai foto jatuh.
murka|{n} berteriak bahwa ia menyesal mengenalmu.
`);
/** Anak kecil (di bawah 12 tahun) bereaksi dengan caranya sendiri, begitu pula bila pemain masih kecil. */
export const BOCAH = urai(`
bahagia|{n} melompat-lompat sampai kaus kakinya lepas.~{n} menggambarmu dengan krayon. Kepalamu besar sekali.
terharu|{n} memelukmu dan tidak mau lepas.~{n} memberimu batu terbaik dari koleksinya.
tertawa|{n} tertawa sampai cegukan.~"Lagi! Lagi!" teriak {n}.
hangat|{n} tertidur di bahumu.~{n} membagi dua {jajan}-nya, dan memberimu yang besar.
kagum|"Kamu pasti pahlawan super," bisik {n}.
tersipu|{n} bersembunyi di balik gorden dengan kaki kelihatan.
lega|{n} berhenti menangis dan minta minum.
luluh|{n} mengulurkan kelingkingnya. Kalian baikan.
biasa|{n} kembali bermain balok.
canggung|{n} menatapmu tanpa berkedip selama satu menit penuh.
bosan|{n} bertanya "masih lama?" enam belas kali.
dingin|{n} memalingkan badan dan memeluk bantal.
sedih|Bibir {n} bergetar, lalu hujan turun.
curiga|{n} memeriksa apakah kamu menyembunyikan permen.
cemburu|{n} duduk tepat di antara kamu dan semua orang lain.
kecewa|"Kamu janji," kata {n} pelan.
tersinggung|{n} menyilangkan tangan dan mengembungkan pipi.
marah|{n} berguling di lantai sambil menjerit.~{n} menyatakan kamu bukan temannya lagi. Selama sepuluh menit.
murka|{n} melempar mainan dan mengunci diri di kamar mandi.
`);
/** Kalimat khas watak: `watak.rasa`. */
export const WATAK = urai(`
hangat.bahagia|{n} memelukmu, tetangga, dan tukang parkir.
hangat.marah|Ini pertama kalinya kamu melihat {n} semarah ini, dan itu menakutkan.
cemburuan.cemburu|{n} bertanya kenapa kamu tersenyum ke kasir tadi.~{n} menghitung berapa kali kamu menyebut nama orang lain. Empat.
cemburuan.curiga|{n} ingin tahu siapa yang mengajarimu bersikap semanis ini.
humoris.tertawa|{n} mengubah semuanya menjadi lawakan sepuluh menit.~{n} memberi kejadian ini judul, lalu membuat sekuelnya.
humoris.tersinggung|{n} berhenti melucu. Di situlah kamu tahu ada yang salah.
pendiam.hangat|{n} tidak berkata apa-apa, tapi menyisakan kursi di sebelahnya.
pendiam.biasa|{n} lebih banyak diam, tapi tidak pergi.
pendiam.marah|{n} menulis semuanya di selembar kertas, dan kertasnya penuh.
keras kepala.marah|{n} berkeras bahwa bumi pun akan mengakui ia benar.
keras kepala.tersinggung|{n} tidak akan membahasnya lagi, kata {n}, lalu membahasnya dua jam.
dermawan.bahagia|{n} membalasnya dua kali lipat, seperti biasa.
dermawan.terharu|{n} bilang uangnya lebih baik untuk orang yang butuh, lalu tetap menangis.
materialistis.biasa|{n} bertanya apakah ini ada versi mahalnya.
materialistis.kecewa|{n} membandingkanmu dengan seseorang yang punya kapal.
setia.hangat|"Aku tidak ke mana-mana," kata {n}.
setia.luluh|"Kita sudah terlalu jauh untuk berhenti di sini," kata {n}.
dramatis.terharu|{n} pingsan sebentar, lalu bangun untuk pingsan lagi.
dramatis.murka|{n} menyatakan hari ini sebagai hari berkabung.
dramatis.sedih|{n} berdiri di tengah hujan. Payungnya ada di tangan.
pekerja keras.bosan|{n} membalas surat kerja sambil mengangguk kepadamu.
pekerja keras.lega|{n} baru sadar sudah tiga bulan tidak duduk santai.
pemalas.bosan|{n} setuju asalkan semuanya bisa dilakukan sambil rebahan.
pemalas.bahagia|{n} bangun dari sofa. Itu penghormatan tertinggi.
bijak.hangat|{n} mengucapkan satu kalimat yang akan kamu kutip seumur hidup.
bijak.dingin|{n} berkata akan menjawab setelah hatinya tenang.
`);
/** Kalimat khas hubungan: `hubungan.rasa`. */
export const PERAN = urai(`
ibu.terharu|Ibumu mengelus kepalamu, seberapa pun tuanya kamu.
ibu.bahagia|Ibumu langsung bertanya kamu sudah makan atau belum.
ibu.marah|Ibumu memanggilmu dengan nama lengkap. Semua orang rumah menghilang.
ibu.sedih|Ibumu mencuci piring yang sudah bersih.
ayah.terharu|Ayahmu berdeham tiga kali dan pergi memeriksa pagar.
ayah.hangat|Ayahmu menepuk punggungmu. Dari ayahmu, itu setara pidato.
ayah.marah|Ayahmu melipat koran pelan-pelan. Kamu tahu artinya.
ayah.kagum|Ayahmu menceritakanmu kepada semua orang di {warung}.
saudara.tertawa|Kalian tertawa persis seperti waktu sekamar dulu.
saudara.marah|{n} mengungkit mainan yang kamu rusak belasan tahun lalu.
saudara.hangat|{n} bilang kamu menyebalkan. Artinya sayang.
anak.kagum|{n} menulis tentangmu di tugas sekolahnya.
anak.marah|"Semua orang tua temanku boleh!" teriak {n}.
pasangan.hangat|{n} menghangatkan kakinya yang dingin di betismu.
pasangan.marah|Malam itu kamu tidur di sofa.
pasangan.dingin|"Tidak apa-apa," kata {n}. Ada apa-apa.
pacar.cemburu|{n} menemukan fotomu dengan seseorang dari tiga tahun lalu.
pacar.bahagia|{n} menandai tanggal ini di kalendernya.
mantan.canggung|Kalian hampir berpelukan, lalu berjabat tangan, lalu melambai.
mantan.sedih|{n} masih hafal pesananmu. Kalian sama-sama pura-pura tidak sadar.
mantan.hangat|Untuk pertama kalinya kalian bisa membicarakan dulu tanpa menghitung siapa yang salah.
musuh.curiga|{n} menggeser kursinya supaya bisa melihat kedua tanganmu.
musuh.luluh|{n} mengaku sudah lama lelah membencimu.
musuh.marah|{n} bilang ia sudah menunggu saat ini.
teman.tertawa|Kalian kini punya lelucon yang tak akan dipahami siapa pun.
teman.terharu|"Kamu lebih dari saudara," kata {n}.
teman.kecewa|"Teman macam apa kamu," kata {n}.
`);

/* ---------- watak, hubungan, dan hadiah ---------- */
type Pengali = Partial<Record<KRasa | 'baik' | 'buruk', number>>;
export const SIFAT: Record<string, Pengali> = {
  hangat: { baik: 1.5, buruk: 0.6, terharu: 1.4 }, cemburuan: { cemburu: 4, curiga: 2.4 }, humoris: { tertawa: 2.4, tersinggung: 0.4, bosan: 0.6 }, pendiam: { biasa: 2.4, hangat: 1.5, canggung: 1.8, tertawa: 0.5, murka: 0.4 },
  'keras kepala': { marah: 1.8, tersinggung: 1.8, dingin: 1.5, luluh: 0.5 }, dermawan: { bahagia: 1.5, terharu: 1.5, luluh: 1.4, curiga: 0.5 }, materialistis: { biasa: 1.6, kecewa: 2, bahagia: 0.8 }, setia: { baik: 1.3, luluh: 1.6, dingin: 0.6 },
  dramatis: { terharu: 2.2, murka: 2.4, sedih: 2, biasa: 0.3, marah: 1.4 }, 'pekerja keras': { bosan: 1.8, lega: 1.6, kagum: 1.3 }, pemalas: { bosan: 1.6, biasa: 1.5, marah: 0.7 }, bijak: { hangat: 1.8, marah: 0.4, murka: 0.15, lega: 1.5, luluh: 1.5 },
};
export const HUBUNGAN: Partial<Record<RelKind, Pengali>> = {
  ibu: { terharu: 1.5, luluh: 1.8, murka: 0.4, cemburu: 0 }, ayah: { biasa: 1.3, kagum: 1.6, luluh: 1.3, cemburu: 0 }, saudara: { tertawa: 1.4, marah: 1.2, terharu: 0.7 }, anak: { kagum: 2, luluh: 1.5 }, pasangan: { cemburu: 1.6, tersipu: 1.3, dingin: 1.3 },
  pacar: { cemburu: 2, tersipu: 1.5, bahagia: 1.2 }, tunangan: { bahagia: 1.3, cemburu: 1.3 }, mantan: { canggung: 3, sedih: 2.5, dingin: 2, curiga: 1.6, baik: 0.7 }, musuh: { curiga: 4, marah: 2, dingin: 2.5, baik: 0.35, murka: 1.5 },
};
export const HADIAH: { w: Partial<Record<KRasa, number>> }[] = [
  { w: { bahagia: 20, hangat: 26, tersipu: 8, tertawa: 8, terharu: 7, biasa: 18, canggung: 5, kecewa: 5, tersinggung: 3 } },
  { w: { bahagia: 34, terharu: 14, tersipu: 10, hangat: 14, kagum: 6, biasa: 8, canggung: 4, curiga: 5 } },
  { w: { bahagia: 28, terharu: 26, kagum: 20, tersipu: 6, canggung: 9, curiga: 7, tersinggung: 3 } },
];
export const BARANG = [['gantungan kunci berbentuk {jajan}', 'kaus kaki bergambar', 'sekotak {jajan}', 'buku bekas dengan catatan di pinggirnya', 'tanaman kecil dalam pot', 'cangkir bertuliskan namanya'], ['jam tangan', 'syal wol', 'sepatu yang lama ia lirik', 'parfum', 'set pisau dapur', 'gitar kecil'], ['perhiasan', 'perjalanan akhir pekan', 'lukisan', 'perabot buatan tangan', 'sepeda mewah', 'mesin kopi sebesar lemari']];
export const TERIMA = urai(`
bahagia|{n} langsung memakainya, bahkan saat tidur.~{n} memamerkannya kepada siapa pun yang lewat.~{n} membuka bungkusnya seperti anak kecil.
terharu|{n} memegangnya lama sekali. "Kamu ingat," katanya.~{n} menyimpan bungkusnya juga.
tertawa|{n} tertawa. "Ini sangat kamu."
hangat|{n} menaruhnya di tempat yang terlihat dari semua sudut ruangan.
kagum|{n} tidak percaya ini untuknya dan memeriksa kartunya dua kali.
tersipu|{n} bilang seharusnya jangan repot-repot, sambil memeluknya erat.
biasa|"Oh, makasih," kata {n}. Kamu melihatnya lagi bulan depan di kado orang lain.~{n} menaruhnya di laci bersama hadiah-hadiah lain.
canggung|{n} sudah punya yang persis sama. Dua, malah.~{n} merasa harus membalasnya, dan mulai berkeringat.
kecewa|"Cuma ini?" Kalimat itu lolos sebelum {n} sempat menahannya.
curiga|"Kamu salah apa?" tanya {n}.~{n} mencari kabar buruk di dasar kotaknya.
tersinggung|{n} merasa kamu sedang mencoba membelinya.
dingin|{n} menerimanya tanpa membukanya.
cemburu|{n} bertanya kamu memberi hadiah ke siapa saja tahun ini.
marah|{n} mengembalikannya lewat kurir.
`);
/** Jawaban saat dimintai uang. */
export const PINTA = {
  royal: ['{n} memberimu lebih dari yang kamu minta, lalu berpesan jangan bilang siapa-siapa.', '{n} menyelipkan amplop tebal ke sakumu. "Jangan dibahas lagi."'],
  beri: ['{n} memberimu uang tanpa bertanya.', '{n} menghitung lembarannya dua kali, lalu menyerahkannya.', '"Kembalikan kalau sudah ada," kata {n}. Kalian berdua tahu artinya.'],
  ceramah: ['{n} memberimu uang, setelah empat puluh menit ceramah tentang menabung.', '{n} memberimu uang dan sebuah buku tentang mengatur keuangan.'],
  halus: ['{n} bilang bulan ini juga berat. Kamu melihatnya menghitung koin.', '{n} menolak dengan halus, lalu membuatkanmu {makan}.'],
  tersinggung: ['"Jadi itu alasanmu datang," kata {n}.', '{n} bertanya kapan kamu terakhir datang tanpa meminta sesuatu.'],
  marah: ['{n} mengungkit semua pinjaman sejak kamu kecil.', '"Aku bukan mesin uang!" teriak {n}.'],
};
/** Pembuka untuk anak-anak: saat pemain atau lawan bicaranya belum 12 tahun. */
export const BUKA_KECIL: Partial<Record<Aksi, string[]>> = {
  waktu: ['Kamu bermain petak umpet dengan {n}.', 'Kamu dan {n} membangun benteng dari bantal.', 'Kamu dan {n} mencari bentuk binatang di awan.', 'Kamu mengajak {n} bermain di luar sampai sore.'],
  curhat: ['Kamu berbisik kepada {n} tentang monster di lemari.', 'Kamu memberi tahu {n} rahasia terbesarmu minggu ini.'],
  puji: ['Kamu bilang gambar {n} yang paling bagus sedunia.', 'Kamu bertepuk tangan paling keras untuk {n}.', 'Kamu bilang {n} larinya kencang sekali.'],
  canda: ['Kamu membuat muka aneh di depan {n}.', 'Kamu menaruh ember di kepala dan berjalan ke arah {n}.', 'Kamu mengarang lagu tentang kentut untuk {n}.'],
  bantu: ['Kamu membantu {n} memunguti mainan.', 'Kamu membantu {n} mencari kaus kaki yang hilang.'],
  jahil: ['Kamu menyembunyikan sandal {n}.', 'Kamu mengagetkan {n} dari balik gorden.', 'Kamu menukar {minum} {n} dengan air keran.'],
  tegur: ['Kamu mengingatkan {n} untuk tidak menggigit orang.', 'Kamu menegur {n} karena tidak mau berbagi.'],
  hina: ['Kamu bilang {n} bau.', 'Kamu merebut mainan dari tangan {n}.', 'Kamu bilang {n} tidak boleh ikut bermain.'],
  maaf: ['Kamu meminta maaf kepada {n} sambil menatap lantai.', 'Kamu mengulurkan {jajan} terakhirmu kepada {n}.'],
  traktir: ['Kamu membelikan {n} {jajan}.'],
};
