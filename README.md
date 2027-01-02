# LAKON: Simulasi Kehidupan

Jalani hidup dari lahir sampai wafat, satu tahun per ketukan, lalu lanjutkan sebagai anakmu. Semua modul terbuka sejak awal, tanpa iklan dan tanpa pembelian. Game orisinal yang terinspirasi genre *life sim* seperti BitLife; tidak memakai aset atau teksnya.

Tersedia dalam 12 bahasa. Ganti di menu awal atau di Alat > Setelan; judul permainan ikut menyesuaikan.

## Jalankan lokal
Butuh Node.js 20.19+ atau 22.12+.

```bash
npm install
npm run dev       # pengembangan, http://localhost:5173
npm test          # simulasi ratusan kehidupan
npm run build     # hasil di dist/
npm run preview   # coba hasil build, bisa dibuka dari HP di Wi-Fi yang sama
```
`npm run build` juga membuat `dist-single/lakon.html`: seluruh game dalam satu berkas yang bisa langsung dibuka.

## Deploy
| Layanan | Langkah |
|---|---|
| **GitHub Pages** | Push ke branch `main`, lalu Settings → Pages → Source: **GitHub Actions**. Workflow sudah ada di `.github/workflows/deploy.yml`. |
| **Vercel** | Import repo; Vite terdeteksi otomatis. Atau `npx vercel --prod`. |
| **Cloudflare Pages** | Build command `npm run build`, output `dist`. Atau `npx wrangler pages deploy dist`. |

Path aset relatif, jadi subfolder seperti `nama.github.io/lakon/` langsung jalan.

## Pasang di Android
Buka situs HTTPS-nya di Chrome → menu ⋮ → **Tambahkan ke layar utama**. Setelah kunjungan pertama, game bisa dimainkan offline.

## Simpanan
Otomatis di browser (6 slot). Pindah perangkat: Menu ☰ → Simpanan → unduh/salin JSON, lalu impor di perangkat lain.

## Pintasan keyboard
`N` maju setahun / lanjut · `1`–`6` memilih jawaban · panah untuk labirin · `Esc` menutup.

Struktur kode dan cara menambah event: [docs/ARSITEKTUR.md](docs/ARSITEKTUR.md).
