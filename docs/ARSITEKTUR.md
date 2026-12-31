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
| `src/systems/*` | Aturan tiap modul: `career`, `finance`, `crime`, `fame`, `people`, `health`, `god` |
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
