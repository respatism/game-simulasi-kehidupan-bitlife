import type { Life } from '../../core/types';
import { any, by, c, cx, e, o } from './dsl';
import { acquit, arrest, finishHeist, law, release, verdict } from '../../systems/crime';
import { hire, interviewOdds } from '../../systems/career';
import { bump } from '../../core/effects';
import { clamp } from '../../core/util';
const free = (s: Life) => !s.crime.prison;
const court = (def: number) => (s: Life) => clamp(def - (s.crime.trial?.severity ?? 3) * 0.015 - s.crime.record.length * 0.05 + (s.stats.karma - 50) / 300 - (law(s) - 1) * 0.2, 0.03, 0.95);
const guilty = (def: number) => (s: Life) => 1 - court(def)(s);
export const TERKENAL = [
  e('paparazi', 'karier', 'Lensa di balik semak', 'Paparazi memotretmu saat membuang sampah dengan baju tidur bolong.', 14, 90, [
    c('Berpose', o('Foto itu jadi poster mode.', { image: 9, fame: 4 }, by('looks')), o('Judulnya: "Bintang di Titik Terendah".', { image: -7, fame: 3 }, 0.8)), c('Rebut kameranya', o('Rekaman kejadian itu lebih laku daripada fotonya.', { image: -16, cash: -3000, fame: 5 }, 1, 'bad')), c('Tawarkan teh', o('Ia menulis artikel hangat tentangmu.', { image: 13, karma: 3 }))], { cd: 3, w: 8, if: s => s.fame.fame > 25 && free(s) }),
  e('skandal_foto', 'karier', 'Foto bocor', 'Foto pestamu yang berantakan bocor. Tagar namamu memuncak.', 18, 85, [
    c('Minta maaf terbuka', o('Permintaan maafmu dinilai tulus.', { image: -5, fans: -0.03 }, by('karma')), o('Warganet menganalisis air matamu.', { image: -14 }, 0.8)), cx('Bayar tim krisis', { cost: 15000 }, o('Berita baru menenggelamkan segalanya dalam dua hari.', { image: -3 })), c('Akui dengan bangga', o('Penggemar mudamu makin setia.', { image: -11, fans: 0.18, fame: 5 }, 1.1), o('Tiga sponsor mundur.', { image: -20, run: s => { s.fame.deals = []; } }, 1, 'bad'))], { cd: 5, w: 6, if: s => s.fame.fame > 35 && free(s) }),
  e('penggemar_obsesif', 'hukum', 'Kado tanpa nama', 'Seseorang mengirim bunga ke rumahmu setiap hari. Alamatmu tidak pernah diumumkan.', 16, 80, [
    cx('Sewa pengawal', { cost: 9000 }, o('Pengawalmu menemukannya di dalam pohon.', { stress: 3 })), c('Lapor polisi', o('Perintah menjauh dikeluarkan.', { stress: 6 })), c('Temui dia', o('Ia menangis dan meminta maaf.', { karma: 5, image: 4 }, 1), o('Kamu nyaris celaka.', { health: -19, stress: 16 }, 0.8, 'bad'))], { cd: 7, w: 4, if: s => s.fame.fame > 45 && free(s) }),
  e('penghargaan', 'karier', 'Malam penghargaan', 'Karyamu masuk nominasi. Kamera menyorot wajahmu.', 14, 95, [
    c('Siapkan pidato', o('Namamu disebut! Pidatomu dikutip berhari-hari.', { fame: 11, image: 9, happiness: 18, count: 'piala' }, s => s.fame.skill / 60), o('Nama orang lain yang disebut. Kamu bertepuk tangan paling keras.', { image: 5, happiness: -5 }, 1)), c('Boikot acaranya', o('Sikapmu memicu perdebatan nasional.', { image: -4, fame: 6 }))], { cd: 4, w: 7, if: s => free(s) && s.fame.works.some(w => w.quality > 65 && s.year - w.year <= 2) }),
  e('perseteruan', 'karier', 'Sindiran di lagu', 'Pesohor lain menyindirmu terang-terangan.', 16, 75, [
    c('Balas lebih tajam', o('Balasanmu ditonton lebih banyak daripada aslinya.', { fame: 8, fans: 0.1, image: -6 }, by('smarts')), o('Balasanmu garing.', { image: -9, fans: -0.05 }, 0.8)), c('Ajak kolaborasi', o('Kolaborasi kalian memecahkan rekor.', { fame: 9, image: 9, cash: 15000 })), c('Diam', o('Orang lupa dalam seminggu.', { image: 3 }))], { cd: 4, w: 5, if: s => s.fame.fame > 30 && free(s) }),
  e('keluarga_disorot', 'relasi', 'Keluarga jadi berita', 'Media mengejar {n} untuk mencari rahasiamu.', 16, 85, [
    c('Lindungi {n}', o('Kamu memindahkan jadwal demi menjemputnya.', { rel: 14, stress: 5 })), c('Jadikan acara realitas', o('Ratingnya tinggi, makan malamnya dingin.', { cash: 26000, fame: 6, rel: -22 }))], { cd: 6, w: 4, who: any('pasangan', 'anak', 'ibu', 'saudara'), if: s => s.fame.fame > 40 && free(s) }),
  e('konser_ambruk', 'karier', 'Panggung goyah', 'Kru memberi tahu panggungmu tidak aman. Dua puluh ribu orang sudah menunggu.', 16, 80, [
    c('Batalkan', o('Penggemar kecewa, lalu berterima kasih saat panggung itu ambruk.', { image: 11, cash: -9000, karma: 8 })), c('Tetap tampil', o('Malam terhebat dalam kariermu.', { fame: 8, fans: 0.12, happiness: 12 }, 1.3), o('Panggung ambruk. Kamu dan tiga kru terluka.', { health: -24, image: -22, karma: -10, cash: -20000 }, 0.8, 'bad'))], { cd: 9, w: 3, if: s => s.fame.fame > 45 && s.fame.path === 'musisi' && free(s) }),
];
export const HUKUM = [
  e('tilang', 'hukum', 'Peluit di persimpangan', 'Polisi menghentikanmu karena melaju 90 di jalan 50.', 18, 80, [
    cx('Bayar denda', { cost: 60 }, o('Tercatat, terbayar, selesai.', { karma: 1 })), c('Selipkan uang', o('Ia melirik kanan-kiri lalu menyuruhmu jalan.', { cash: -25, karma: -5 }, 1.2), o('Ia ternyata sedang diawasi atasannya.', { cash: -300, heat: 9, karma: -4 }, 0.8, 'bad')), c('Tancap gas', o('Jantungmu berdebar sampai rumah. Mereka kehilangan jejak.', { heat: 14, stress: 9 }, 1), o('Pengejaran berakhir di got.', { run: s => arrest(s, 'Melarikan diri dari polisi', 2) }, 0.8, 'bad'))], { cd: 6, w: 3, if: s => free(s) && s.items.some(i => i.type === 'mobil' || i.type === 'motor' || i.type === 'super') }),
  e('saksi', 'hukum', 'Saksi mata', 'Kamu melihat wajah pelaku perampokan minimarket.', 17, 85, [
    c('Bersaksi', o('Pelaku dihukum. Pemilik toko memelukmu.', { karma: 13, stress: 5 }, 1.6), o('Seseorang menggores mobil dan pintumu.', { karma: 12, stress: 14, run: s => { bump(s, 'ancaman'); } }, 0.7)), c('Pura-pura tidak lihat', o('Berita malam itu kamu matikan.', { karma: -6 })), c('Peras pelakunya', o('Ia membayarmu untuk diam.', { cash: 2500, karma: -14, respect: 4, heat: 5 }, 1), o('Ia tidak suka diperas.', { health: -20, karma: -10 }, 0.9, 'bad'))], { once: true, w: 3, if: free }),
  e('teman_lama_gelap', 'hukum', 'Tawaran kawan lama', 'Kenalan lama butuh sopir "satu malam saja". Bayarannya {$6000}.', 18, 60, [
    c('Ambil', o('Kamu tidak bertanya, ia tidak menjelaskan.', { cash: 6000, heat: 12, karma: -9, respect: 6 }, 1.4), o('Sirene menyala di tikungan kedua.', { karma: -8, run: s => arrest(s, 'Membantu perampokan', 4) }, 0.8, 'bad')), c('Tolak', o('Kamu tidur nyenyak. Ia tidak pulang malam itu.', { karma: 5 }))], { cd: 6, w: 3, if: s => free(s) && (s.crime.respect > 3 || s.crime.record.length > 0 || s.cash < 500) }),
  e('mantan_napi', 'hukum', 'Kotak centang', 'Formulir itu bertanya: "Pernah dihukum?" Penamu berhenti.', 19, 65, [
    c('Tulis jujur', o('Pewawancara menghargainya dan memberimu proyek kecil.', { karma: 7, cash: 900 }, 1), o('Pintu itu tertutup dengan sopan.', { karma: 6, happiness: -9 }, 1.2)), c('Berbohong', o('Tak ada yang memeriksa.', { karma: -5, cash: 900 }, 1), o('Mereka memeriksa.', { karma: -5, happiness: -11 }, 1, 'bad'))], { cd: 6, w: 5, if: s => free(s) && s.crime.record.length > 0 && !s.job }),
  e('rival_sindikat', 'hukum', 'Peluru di amplop', 'Kelompok saingan mengirim amplop berisi satu peluru.', 18, 80, [
    c('Ajak berunding', o('Wilayah dibagi dua. Damai sementara.', { respect: 6 }, by('smarts')), o('Perundingan itu jebakan.', { health: -26 }, 0.8, 'bad')), c('Serang lebih dulu', o('Sekarang mereka yang ketakutan.', { respect: 15, heat: 20, karma: -15 }, 1), o('Anak buahmu berjatuhan.', { respect: -9, heat: 16, health: -16, karma: -12 }, 0.9, 'bad')), c('Menghilang sebulan', o('Kamu tinggal di losmen dengan nama palsu.', { cash: -800, stress: 9, respect: -6 }))], { cd: 3, w: 9, if: s => s.crime.syndicate && s.crime.rank >= 2 && free(s) }),
  e('pelapor_dikejar', 'hukum', 'Mobil hitam', 'Mobil yang sama terparkir di depan rumahmu tiga hari berturut-turut.', 18, 90, [
    c('Pindah rumah malam ini', o('Kamu memulai lagi dari nol, tapi hidup.', { cash: -2500, stress: 14, unflag: 'pelapor' })), c('Hubungi polisi', o('Mereka ditangkap di tempat.', { stress: 5, unflag: 'pelapor' }, 1.4), o('Polisi datang terlambat.', { health: -36, unflag: 'pelapor' }, 0.8, 'bad'))], { w: 14, if: s => !!s.flags.pelapor && free(s) }),
  e('buron_dikenali', 'hukum', 'Tatapan kasir', 'Kasir minimarket menatapmu, lalu menatap poster di dinding.', 16, 90, [
    c('Pergi santai', o('Kamu berjalan pelan, lalu berlari.', { stress: 9 }, 1.3), o('Ia menekan tombol di bawah meja.', { run: s => arrest(s, 'Kabur dari tahanan', 6) }, 0.7, 'bad')), c('Sogok dia', o('Ia mengambil uang itu dan memalingkan wajah.', { cash: -500 }, 1.2), o('Ia mengambil uang itu dan tetap menelepon.', { cash: -500, heat: 14 }, 0.8, 'bad')), c('Bilang kalian mirip', o('"Memang ganteng sih," katanya ragu.', { heat: -4, happiness: 5 }, by('looks')), o('Ia tidak tertawa.', { heat: 13 }, 0.8))], { w: 12, cd: 2, if: s => s.crime.fugitive && free(s) }),
  // --- khusus penjara
  e('jail_kantin', 'hukum', 'Kursi yang salah', 'Kamu duduk di kursi yang ternyata punya pemilik. Badannya dua kali badanmu.', 12, 90, [
    c('Minta maaf dan pindah', o('Ia mengangguk. Kamu selamat.', { respect: -4 })), c('Tetap duduk', o('Hening. Lalu ia tertawa dan berbagi roti.', { respect: 13 }, by('health')), o('Kamu makan lewat sedotan seminggu.', { health: -19, respect: 4 }, 0.9, 'bad')), c('Tawarkan tehmu', o('Kalian membicarakan burung merpati sampai jam makan usai.', { respect: 5, happiness: 5 }))], { jail: 'only', cd: 3, w: 6 }),
  e('jail_sipir', 'hukum', 'Sipir yang butuh uang', 'Seorang sipir menawarkan ponsel dan makanan enak dengan harga tertentu.', 14, 90, [
    cx('Beli', { cost: 500 }, o('Rendang di balik jeruji. Surga kecil.', { happiness: 13, stress: -9 }, 1.5), o('Razia besoknya.', { behave: -22 }, 0.8, 'bad')), c('Laporkan', o('Kepala penjara terkesan, penghuni lain tidak.', { behave: 22, respect: -13 })), c('Tolak', o('Kamu tidur dengan perut lapar dan hati tenang.', { behave: 5 }))], { jail: 'only', cd: 3, w: 5 }),
  e('jail_surat', 'relasi', 'Surat dari luar', 'Sepucuk surat dari {n}. Kertasnya sudah dibuka sipir.', 12, 95, [
    c('Balas panjang lebar', o('Kalian mulai rutin bersurat.', { rel: 15, happiness: 8 })), c('Tidak sanggup membalas', o('Kamu menyimpannya di bawah bantal.', { rel: -7, happiness: -4 }))], { jail: 'only', cd: 2, w: 6, who: any('ibu', 'ayah', 'pasangan', 'anak', 'saudara', 'teman') }),
  e('jail_terowongan', 'hukum', 'Suara galian', 'Teman satu selmu menggali lantai dengan sendok selama enam tahun.', 16, 90, [
    c('Ikut menggali', o('Terowongannya tembus ke kantor kepala penjara.', { behave: -22, happiness: 5 }, 1.4, 'bad'), o('Kalian tembus ke luar tembok!', { respect: 14, run: s => { s.crime.prison = null; s.crime.fugitive = true; s.crime.heat = 80; s.crime.escapes++; } }, 0.45, 'big')), c('Pura-pura tidur', o('Pagi harinya selnya kosong.', { stress: 5 })), c('Laporkan', o('Hukumanmu dikurangi setahun.', { respect: -18, karma: -3, run: s => { const p = s.crime.prison; if (p) { p.sentence--; if (p.sentence <= p.served) release(s, 'Remisi membuatmu bebas lebih awal.'); } } }))], { jail: 'only', once: true, w: 5 }),
  e('jail_kelas', 'karier', 'Kelas menulis', 'Seorang relawan membuka kelas menulis di blok C.', 14, 90, [
    c('Ikut', o('Cerpenmu dimuat di koran nasional.', { smarts: 5, behave: 9, happiness: 9, skill: 5 })), c('Ejek pesertanya', o('Kamu disegani, dan sedikit iri.', { respect: 5, behave: -6 }))], { jail: 'only', cd: 5, w: 4 }),
];
/** Event yang hanya dipicu sistem. */
export const SISTEM = [
  e('lulus_sma', 'karier', 'Hidup setelah {sma}', 'Toga sudah dikembalikan. Semua orang bertanya, "Selanjutnya apa?"', 0, 200, [
    c('Aku mau kuliah', o('Buka menu Karier, tab Sekolah, untuk memilih jurusan tahun ini.', { happiness: 5, flag: 'mau_kuliah' })), c('Langsung kerja', o('Buka menu Karier, tab Kerja, untuk melihat lowongan.', { happiness: 3 })), c('Jeda setahun', o('Setahun keliling negeri dengan ransel pinjaman.', { happiness: 13, stress: -14, cash: -200, smarts: 2 }))], { manual: true }),
  e('kuis', 'karier', 'Kuis kelas', '{soal}', 0, 200, [1, 2, 3].map(i => c(`{${'abc'[i - 1]}}`, o('Benar! Nilaimu naik dan temanmu melirik iri.', { grades: 7, smarts: 2, happiness: 5, popular: 2 }, s => (s.flags.__v === i ? 1 : 0), 'good'), o('Sayang, jawabannya: {benar}. Setidaknya kini kamu tak akan lupa.', { smarts: 1, stress: 2 }, s => (s.flags.__v === i ? 0 : 1)))), { manual: true }),
  e('wawancara', 'karier', 'Wawancara: {nama}', 'Pewawancara di {kantor} menutup map lamaranmu. "Kenapa kami harus memilih Anda?"', 0, 200, [
    c('Ceritakan pencapaian nyata', o('"Kapan Anda bisa mulai?"', { run: s => hireNow(s) }, s => odds(s)), o('"Kami akan menghubungi Anda." Mereka tidak pernah menghubungi.', { happiness: -5 }, s => 1 - odds(s), 'bad')),
    c('Tampil percaya diri', o('Senyummu menutup sesi. Kamu diterima.', { run: s => hireNow(s) }, s => clamp(odds(s) + (s.stats.looks - 55) / 160, 0.03, 0.96)), o('Percaya dirimu terbaca sebagai sombong.', { happiness: -5 }, s => 1 - clamp(odds(s) + (s.stats.looks - 55) / 160, 0.03, 0.96), 'bad')),
    c('Lebih-lebihkan pengalamanmu', o('Mereka terkesan. Kamu berkeringat.', { karma: -4, run: s => hireNow(s) }, s => clamp(odds(s) + 0.14, 0.03, 0.96)), o('Mereka menelepon rujukan palsumu.', { karma: -4, happiness: -9 }, s => 1 - clamp(odds(s) + 0.14, 0.03, 0.96), 'bad'))], { manual: true }),
  e('sidang', 'hukum', 'Ruang sidang', 'Kamu didakwa: {crime}. Ancaman hukumannya sekitar {severity} tahun.', 0, 200, [
    c('Pakai pengacara negara', o('Pembelaannya singkat, tapi cukup.', { run: s => acquit(s) }, court(0.28), 'good'), o('Pengacaramu salah menyebut namamu dua kali.', { run: s => verdict(s, 1) }, guilty(0.28), 'bad')),
    cx('Pengacara handal', { cost: 7000 }, o('Bukti utama dinyatakan tidak sah. Kamu bebas!', { run: s => acquit(s) }, court(0.52), 'good'), o('Ia berhasil menekan hukumanmu.', { run: s => verdict(s, 0.7) }, guilty(0.52), 'bad')),
    cx('Tim pengacara elit', { cost: 90000 }, o('Jaksa menarik tuntutannya.', { run: s => acquit(s) }, court(0.8), 'good'), o('Bahkan mereka tidak bisa menyelamatkanmu sepenuhnya.', { run: s => verdict(s, 0.5) }, guilty(0.8), 'bad')),
    c('Mengaku bersalah', o('Hakim memberi keringanan atas kejujuranmu.', { karma: 5, run: s => verdict(s, 0.55) }))], { manual: true, jail: true }),
  e('digerebek', 'hukum', 'Ketukan pukul lima pagi', '"Polisi! Buka pintunya!"', 0, 200, [
    c('Menyerah', o('Tanganmu diborgol.', { run: s => arrest(s, 'Kejahatan berantai', 4) })),
    c('Lompat dari jendela', o('Kamu lolos lewat atap tetangga.', { heat: 12, stress: 13, health: -3, run: s => { s.crime.fugitive = true; } }, by('health', 0.8)), o('Mereka sudah menunggu di bawah.', { health: -10, run: s => arrest(s, 'Melawan penangkapan', 6) }, 1, 'bad')),
    cx('Suap komandannya', { cost: 15000 }, o('"Salah alamat," katanya sambil melipat amplop.', { heat: -30, karma: -8 }, 1.1), o('Komandannya orang jujur.', { karma: -5, run: s => arrest(s, 'Penyuapan dan kejahatan berantai', 7) }, 0.7, 'bad'))], { manual: true }),
  e('heist_1', 'hukum', 'Malam perampokan', 'Kru sudah di posisi. Target: {target}. Seorang penjaga muncul di luar jadwal.', 0, 200, [
    c('Tunggu ia lewat', o('Tiga menit terpanjang dalam hidupmu. Ia lewat.', { run: s => next(s, 0.05) }, 1.4), o('Penundaan membuat kru gelisah.', { run: s => next(s, -0.04) }, 1)), c('Alihkan perhatiannya', o('Suara botol pecah berhasil.', { run: s => next(s, 0.12) }, by('smarts')), o('Ia memanggil temannya.', { run: s => next(s, -0.14) }, 1)), c('Batalkan malam ini', o('Kalian mundur. Rencana masih utuh.', { stress: 5 }))], { manual: true }),
  e('heist_2', 'hukum', 'Di dalam brankas', 'Brankas terbuka. Waktumu dua menit lagi.', 0, 200, [
    c('Ambil secukupnya, pergi', o('Disiplin adalah kunci.', { run: s => end(s, false) })), c('Kuras semuanya', o('Tas-tas itu berat sekali.', { run: s => end(s, true) }))], { manual: true }),
];
const cur = (s: Life) => s.flags.__v ?? 0;
function next(s: Life, b: number) { s.pending.unshift({ id: 'heist_2', vars: { bonus: b } }); }
function end(s: Life, g: boolean) { finishHeist(s, cur(s), g); }
const TR = (s: Life) => String(s.pending[0]?.vars.track ?? '');
const odds = (s: Life) => interviewOdds(s, TR(s) || 'kurir');
function hireNow(s: Life) { const v = s.pending[0]?.vars; if (v) hire(s, String(v.track), String(v.kantor)); }
