# Arsitektur LAKON

## Prinsip
- **State = JSON murni** (`Life` di `src/core/types.ts`). Karena itu simpan, ekspor, dan mundur waktu cukup menyalin objek.
- **Logika tidak mengenal UI.** `core`, `data`, dan `systems` bisa dijalankan di Node; tes memainkan ratusan kehidupan tanpa browser.
- **Acak yang bisa diulang.** RNG (mulberry32) menyimpan statusnya di `life.rng`. Mesin Waktu mengocok ulang seed supaya percobaan kedua bisa berbeda.
- **Uang dalam "unit" daya beli** (± dolar AS). `money()` mengubahnya ke mata uang negara pemain.

## Peta berkas
| Berkas | Isi |
|---|---|
| `src/core/engine.ts` | Siklus `ageUp`, kelayakan & undian event, resolusi pilihan, kematian |
| `src/core/effects.ts` | Penerapan `Fx`, perhitungan perubahan yang ditampilkan, log |
| `src/core/life.ts` | Kelahiran, warisan, `continueAs` (generasi baru), gelar akhir hidup |
| `src/core/save.ts` | Slot, ekspor/impor tervalidasi, snapshot, mundur |
| `src/data/events/*` | Event pool: `muda`, `dewasa`, `khusus` (fame, hukum, penjara, sistem) |
| `src/data/{careers,assets,crimes,challenges,world}.ts` | Definisi karier, usaha, aset, kejahatan, misi, negara, sifat |
| `src/systems/*` | Aturan tiap modul: `career` (gabungan `sekolah`, `kantor`, `usaha`, `lepas`, `riwayat`), `finance`, `keluarga`, `crime`, `fame`, `people`, `reaksi`, `imigrasi`, `health`, `god` |
| `src/minigame/maze.ts` | Labirin kabur; BFS menjamin selalu ada jalan keluar |
| `src/ui/*` | Preact: store, kartu, panel, avatar SVG, efek suara |

## Urutan satu tahun
relasi → sekolah → kerja dan KPI → bisnis → ketenaran → hukum → pasar, pajak, biaya → kesehatan → event → cek misi

## Menambah event
Tambahkan satu entri di `src/data/events/`:

```ts
e('id_unik', 'relasi', 'Judul', '{n} mengajakmu pindah ke {kota}.', 20, 60, [
  c('Setuju', o('Berhasil.', { rel: 10 }, by('karma')), o('Gagal.', { happiness: -5 }, 1, 'bad')),
  cx('Bayar', { cost: 500 }, o('Beres.', { stress: -5 })),
], { cd: 5, w: 3, who: any('pasangan'), if: s => !!s.job })
```
- Angka = usia minimum dan maksimum. `cd` = jeda tahun, `w` = bobot undian, `once` = sekali seumur hidup.
- `if` = syarat konteks, `who` = orang yang terlibat (event batal bila tidak ada), `jail` = boleh terjadi di penjara.
- Token teks: `{n}`, `{kota}`, `{bos}`, `{biz}`, `{prop}`, `{$500}` (jumlah uang).

Lalu jalankan `npm test`. Tes gagal bila ada teks rusak, saldo negatif, atau state mustahil.

## Menambah karier, misi, aset
Cukup tambah entri di berkas `src/data` terkait. UI membaca daftarnya langsung.

### Event sehari-hari dan anti-pengulangan
- `src/data/events/harian/`: satu event per baris teks, dibaca oleh `urai.ts` (format dan kode efek dijelaskan di sana). Cara tercepat menambah banyak event.
- `Profile.lihat` mencatat event yang pernah tampil di semua kehidupan. `ingat()` dan `segar()` di `engine.ts` mengecilkan peluang event yang baru dilihat.
- `tests/harian.test.ts` menjaga tiap usia punya cukup event dan kehidupan berurutan tidak berisi event yang sama.

### Usia dan gender
- Awalan label pilihan membatasi siapa yang melihatnya: `<18+>`, `<6-12>`, `<-65>`, `<pria>`, `<wanita>`, `<wanita 18+>`. Berlaku di `c()`, `cx()`, dan format baris.
- `{teks pria|teks wanita}` di cerita, pilihan, atau hasil mengikuti gender pemain. Di format baris, `#pria` dan `#wanita` membatasi event, dan `@anak(3-8)` memilih tokoh dengan rentang usia itu.
- `sesuaikan()` di `events/index.ts` menahan event yang menyebut orang tua, kakek-nenek, atau paman-bibi bila mereka sudah tidak wajar ada.
- `tests/usia.test.ts` memeriksa setiap event di setiap usia dan gender.

## Negara dan budaya
- `src/data/world.ts`: nama, kota, mata uang, hukum, pajak, dan kesehatan tiap negara.
- `src/data/lore/{asean,asia,eropa,benua,lanjut}.ts`: profil budaya (`Lore`) dan event khas tiap negara. `lokal('jp')` membuat event yang hanya muncul di Jepang.
- `src/systems/budaya.ts`: pengaruh kearifan lokal per tahun, hari raya, tradisi, serta nama kantor dan usaha setempat.
- `src/ui/negara.tsx`: bendera, landmark, dan pilihan negara.
- Token budaya untuk event umum: `{makan}`, `{jajan}`, `{minum}`, `{warung}`, `{musik}`, `{ketua}`, `{sd}`, `{smp}`, `{sma}`. Awalan `asal_` (misalnya `{asal_makan}`) memakai negara asal perantau.

Menambah negara: isi `COUNTRIES`, satu profil `Lore`, minimal 4 event, minimal 3 etnis, bendera, landmark, tempatnya di `WILAYAH`, dan aturan perbatasan di `BATAS`. `tests/budaya.test.ts` memeriksa profil dan jumlah eventnya.

### Etnis
- `src/data/etnis/{nusantara,asia,barat}.ts`: satu entri `et(...)` per etnis: nama orang, masakan, pegangan hidup, tradisi, adat nikah, dan satu kisah khas.
- `Life.etnis` dan `Person.etnis` berisi `negara:kunci` (misalnya `id:sunda`). Etnis diwariskan ke anak dan tetap terbawa saat pindah negara. Simpanan lama kosong, lalu pemain memilihnya di Aksi → Budaya.
- Etnis tidak mengubah atribut, peluang, atau sifat. Efek tradisinya sama untuk semua. Jaga aturan ini saat menambah data.
- `EV_AKAR` adalah kisah bersama dengan token `{etnis}`, `{akar_makan}`, `{akar_tradisi}`, `{pegangan}`, `{arti}`, serta `{etnis_n}` dan `{akar_makan_n}` untuk orang yang terlibat.

## Pindah ke luar negeri
- `src/data/perbatasan.ts` (`BATAS`): kebebasan keluar, kekuatan paspor, seberapa selektif menerima pendatang, kerawanan konflik, dan usia wajib militer. `BLOK` berisi kawasan bebas menetap.
- `src/systems/imigrasi.ts`: `halangan()` memberi alasan sebuah jalur terkunci, `faktor()` daftar hal yang menaikkan atau menurunkan peluang, `peluang()` hasil akhirnya. `berangkat()` mencoba pindah (sekali setahun), `pindahKe()` memindahkan tanpa syarat.
- `Life.paspor` adalah kewarganegaraan dan bisa berubah lewat `jadiWarga()`. `Life.situasi` mencatat konflik, krisis, atau wabah; `imigrasiYear()` memulai dan mengakhirinya. Event terkait ada di `src/data/events/situasi.ts`.
- Datanya penyederhanaan untuk permainan, bukan acuan imigrasi.

## Tinggi layar
`src/ui/tinggi.ts` mengisi `--tinggi` dengan area yang benar-benar terlihat. Pakai `var(--tinggi,100dvh)`, bukan `100vh` atau `position:fixed;inset:0`, supaya tombol bawah tidak tertutup bilah browser. Tombol Lahir dan Kembali menempel di atas layar.

## Rupa dan potret
- `src/data/rupa.ts`: daftar ciri (`CIRI`), penurunan dari seed (`rupaPenuh`), dan pewarisan (`warisi`, `mirip`). Yang disimpan di `Life`, `Person`, dan `TreeNode` hanya ciri yang dipilih atau diwariskan, jadi simpanan lama tetap terbuka.
- `src/ui/wajah.tsx`: satu komponen `Face` untuk semua orang. Proporsi, uban, keriput, kebotakan, raut, dan busana dihitung dari usia, rupa, suasana hati, kesehatan, dan pekerjaan. Atribut Penampilan hanya mengubah potret usia 18 ke atas. Pakai pembungkus `WajahDiri`, `WajahOrang`, `WajahSimpul`.
- `src/ui/rupa.tsx`: penyunting, dipakai saat membuat karakter dan di God Mode (diri sendiri dan orang lain). `god.rupa()` ikut memperbarui silsilah.
- Rupa tidak memengaruhi atribut atau peluang. Penutup kepala pemain hanya muncul bila dipilih.
- Menambah pilihan: tambahkan nama di akhir `CIRI[...]`, lalu gambarnya di `wajah.tsx`. Jangan mengubah urutan, karena nomornya tersimpan.

## Antarmuka
- `Tabs` di `src/ui/kit.tsx` otomatis membuat isi induknya bisa digeser. Gerakan yang dimulai di penggeser, grafik, atau elemen yang bisa digulir mendatar diabaikan (`DIAM`).
- `Toast` selalu mengambil tempat sendiri di tata letak: di bawah panel, atau di atas jendela orang. Jangan membuatnya melayang di atas tombol.
- God Mode terkunci sampai `mulaiEdit()`. `selesaiEdit(true)` mengembalikan kehidupan ke keadaan sebelum diedit; pindah menu atau menambah umur mengunci lagi.
- `src/ui/layar.ts`: layar penuh. Tombolnya tidak tampil bila peramban tidak mendukung.

## Ekonomi tiap negara

Uang di state memakai **unit**: 1/22.000 upah setahun rata-rata di negara tempat tinggal (`src/data/ekonomi.ts`). Tulis harga dan gaji dalam unit; `money()` mengubahnya ke mata uang setempat. Karena itu biaya event, harga rumah, dan gaji otomatis sepadan di semua negara.

- `gajiLokal` merapatkan upah terbawah di negara berupah rendah. Pakai ini untuk setiap angka gaji patokan.
- `hargaDunia` untuk barang berharga internasional: mobil, koleksi, visa, tiket.
- `beban` membuat kebutuhan pokok lebih berat di negara berupah rendah.
- `tukarHarta` di `finance.ts` menukar semua nilai uang saat pindah negara. Kolom uang baru di `Life` harus ikut didaftarkan di sana.

Sumber: upah OECD 2025, BPS Agustus 2025 untuk Indonesia, faktor PPP dan Gini Bank Dunia. Baris dengan `resmi: false` adalah perkiraan, dan Korea Utara yang paling tidak pasti.

## Keluarga

`src/systems/keluarga.ts` mengundi kelas lahir (enam tingkat, peluang per negara), lalu memilih pekerjaan dan tabungan orang tua yang cocok. Setiap tahun `keluargaYear` bisa memunculkan kejadian (naik jabatan, PHK, usaha, sakit, tertipu, warisan), dan kelas dihitung ulang dari pekerjaan serta tabungan orang tua yang masih hidup. Event harian bisa memakai syarat `#miskin`, `#tengah`, `#kaya`.

## Reaksi orang lain

`src/data/reaksi.ts` berisi 12 aksi, 18 perasaan, dan kalimatnya. `src/systems/reaksi.ts` memilih perasaan memakai bobot dari watak, hubungan, kedekatan, suasana hati terakhir (`Person.rasa`), pengulangan, dan keadaan pemain, lalu kadang menambah buntut. Kalimat yang baru muncul di catatan dihindari. Kalimat baru cukup ditambah sebagai `aksi.rasa|teks~teks`, `watak.rasa|…`, atau `hubungan.rasa|…`.

## Karier

Data ada di `src/data/karier.ts`, tampilan di `src/ui/panels/karier/` (satu berkas per tab).

- **Sekolah**: semua kegiatan berbagi `used.waktu` (maksimal `WAKTU` per tahun). Empat mata pelajaran memengaruhi seleksi jurusan. S1 dan S2 butuh tugas akhir 100%. Kuis adalah event manual `kuis`; urutan jawaban benar dikirim lewat `vars.bonus`.
- **Kerja**: `kantorBaru` membuat atasan, tiga rekan, dan kondisi perusahaan. Setiap jalur wajib punya empat proyek di `PROYEK`. Akhiri pekerjaan hanya lewat `tutupKerja` agar tercatat di CV.
- **Bisnis**: laba dihitung dari `faktorUsaha`, yang juga ditampilkan kepada pemain. Nilai milik pemain adalah `value * saham / 100`. Buat usaha hanya lewat `usahaBaru`.
- **Freelance**: `isiPapan` mengisi pesanan tiap tahun. Kerja cepat memakai satu tenaga, kerja teliti dua.
- **Panggung**: `doWork` menerima genre, usaha, dan judul. Piala dinilai setahun setelah karya terbit.
- **Tren**: `arus` dihitung dari benih dan tahun, jadi tidak menggeser undian utama.
- **Simpanan lama**: `lengkapiKarier` mengisi kolom yang belum ada dan mengembalikan `rng` seperti semula.

## Sakit, kematian, dan duka

Data ada di `src/data/duka.ts`, aturan di `src/systems/duka.ts`, cerita di `src/data/events/duka.ts`.

- **Dua lapis hubungan**: `close` adalah kedekatan yang terlihat. `ikatan` adalah ikatan batin yang tumbuh pelan dan jauh lebih lambat pudar. Selisih keduanya melahirkan penyesalan: dimusuhi, tetapi diam-diam disayang.
- **Ajal**: `ajalYear` mengurus penyakit, kecelakaan, serangan mendadak, dan usia tua. Akhiri hidup seseorang hanya lewat `wafatkan`, supaya sebab, warisan, silsilah, dan dukanya tercatat.
- **Reaksi**: `bobotDuka` memilih satu dari 12 reaksi. Setiap reaksi punya event `duka_<reaksi>` dengan `wafat: true`, agar tidak dibuang karena orangnya sudah tiada.
- **Duka yang menetap**: `s.duka` memudar tiap tahun. Mati rasa tidak memudar, tetapi pecah belakangan lewat `duka_tunda`.
- **Tidak ada yang dihapus**: teman yang renggang menjadi `kenalan`, dan yang meninggal tetap ada di `s.people` dengan `wafat`.

## Bahasa
Ada 12 bahasa: Indonesia (asli), Inggris, Mandarin, Hindi, Spanyol, Arab, Prancis, Portugis, Rusia, Jepang, Jerman, dan Korea. Judulnya disesuaikan per bahasa di `BAHASA` (`src/i18n/index.ts`), dan ikut dipakai di judul tab serta manifes (nama ikon di layar utama).

**Diterjemahkan saat tampil.** State, simpanan, catatan hidup, dan tes tetap berbahasa Indonesia. Teks baru diterjemahkan ketika Preact membuat elemennya (`options.vnode`), jadi bahasa bisa diganti kapan saja dan catatan lama ikut berubah. Kode permainan cukup menulis bahasa Indonesia seperti biasa; elemen yang tidak boleh disentuh diberi `translate={false}`.

`mesin.ts` mencari dengan urutan: sama persis, pola berlubang (`Usia {1}`; isi lubang diterjemahkan lagi), gabungan kalimat, lalu potongan di sekitar tanda baca. Hasil dengan huruf dikenali terbanyak yang menang. Yang tidak dikenali (nama orang) dibiarkan. Angka dan satuan (`Rp15,6 juta`) ditulis ulang dengan `Intl`.

**Kamus** ada di `src/i18n/kamus/`: `kunci.json` (kalimat Indonesia) dan satu berkas sejajar per bahasa. Hanya kamus yang dipakai yang diunduh; service worker menyimpannya untuk main luring dan membawanya ke versi berikutnya.

**Asal terjemahan.** Inggris ditulis tangan (`scripts/i18n/en/`). Label yang sering terlihat ditulis tangan untuk semua bahasa (`scripts/i18n/label.tsv`). Sisanya, terutama teks cerita, adalah terjemahan mesin dari naskah Inggris dengan model Firefox Translations, jadi koreksi penutur asli sangat membantu: tambahkan barisnya di `label.tsv`.

**Menambah teks baru:**
1. Tulis teksnya di kode seperti biasa. `node scripts/i18n/kumpul.mjs keluar.json` mendaftar semua teks.
2. Tambahkan kalimatnya ke akhir kelompok `U` di `scripts/i18n/kerja.json`, dan Inggrisnya di baris yang sama di `scripts/i18n/en/U0.txt`.
3. `node scripts/i18n/periksa.mjs scripts/i18n/kerja.json` memeriksa kesejajaran dan lubang.
4. `node scripts/i18n/terjemah.mjs <bahasa> <folder model> <hasil.json>` untuk tiap bahasa, lalu `node scripts/i18n/rakit.mjs <folder hasil>`. Kalimat yang sudah ada di kamus tidak diterjemahkan ulang; untuk memaksanya, hapus dulu barisnya dari hasil.

Teks yang belum diterjemahkan tampil dalam bahasa Indonesia, bukan galat.
