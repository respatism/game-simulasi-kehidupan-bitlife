export interface Ticker { id: string; name: string; kind: 'Saham' | 'Reksa dana' | 'Obligasi' | 'Komoditas' | 'Kripto'; start: number; drift: number; vol: number; beta: number; yield: number }
export const TICKERS: Ticker[] = [
  { id: 'OBNG', name: 'Obligasi Negara', kind: 'Obligasi', start: 100, drift: 0.005, vol: 0.02, beta: -0.1, yield: 0.045 },
  { id: 'IDXK', name: 'Indeks Kita 50', kind: 'Reksa dana', start: 50, drift: 0.055, vol: 0.12, beta: 1, yield: 0.015 },
  { id: 'BKMR', name: 'Bank Makmur', kind: 'Saham', start: 32, drift: 0.06, vol: 0.18, beta: 1.1, yield: 0.035 },
  { id: 'NSTR', name: 'Nusantara Energi', kind: 'Saham', start: 21, drift: 0.045, vol: 0.26, beta: 0.8, yield: 0.05 },
  { id: 'AWDG', name: 'Awan Digital', kind: 'Saham', start: 12, drift: 0.085, vol: 0.4, beta: 1.6, yield: 0 },
  { id: 'MEDK', name: 'Medika Prima', kind: 'Saham', start: 44, drift: 0.075, vol: 0.2, beta: 0.4, yield: 0.02 },
  { id: 'EMAS', name: 'Emas batangan', kind: 'Komoditas', start: 65, drift: 0.035, vol: 0.13, beta: -0.7, yield: 0 },
  { id: 'KOIN', name: 'NusaKoin', kind: 'Kripto', start: 5, drift: 0.0, vol: 0.8, beta: 1.8, yield: 0 },
];
export const PROPS: Record<string, { name: string; min: number; max: number; rent: number; names: string[] }> = {
  kos: { name: 'Kamar studio', min: 22000, max: 48000, rent: 0.075, names: ['Studio Menara Hijau', 'Studio Stasiun Lama'] },
  rumah: { name: 'Rumah tapak', min: 60000, max: 180000, rent: 0.05, names: ['Rumah Jalan Melati', 'Rumah Bukit Asri', 'Rumah Gang Kelinci'] },
  ruko: { name: 'Ruko', min: 110000, max: 320000, rent: 0.07, names: ['Ruko Pasar Baru', 'Ruko Simpang Lima'] },
  apart: { name: 'Apartemen mewah', min: 180000, max: 650000, rent: 0.045, names: ['Penthouse Cakrawala', 'Apartemen Tepi Teluk'] },
  vila: { name: 'Vila', min: 300000, max: 1300000, rent: 0.055, names: ['Vila Tebing', 'Vila Sawah Terasering'] },
  tanah: { name: 'Tanah kosong', min: 15000, max: 200000, rent: 0, names: ['Tanah pinggir tol', 'Kebun lereng gunung'] },
  pulau: { name: 'Pulau pribadi', min: 4000000, max: 12000000, rent: 0.03, names: ['Pulau Karang Sunyi', 'Pulau Dua Kelapa'] },
};
export const ITEMS: Record<string, { name: string; min: number; max: number; drift: number; vol: number; fake: number; names: string[] }> = {
  motor: { name: 'Motor', min: 1500, max: 14000, drift: -0.1, vol: 0.04, fake: 0, names: ['Bebek irit', 'Motor sport', 'Skuter klasik'] },
  mobil: { name: 'Mobil', min: 9000, max: 70000, drift: -0.1, vol: 0.04, fake: 0, names: ['Hatchback bekas', 'SUV keluarga', 'Sedan listrik'] },
  super: { name: 'Mobil koleksi', min: 120000, max: 900000, drift: 0.04, vol: 0.12, fake: 0.05, names: ['Coupe Italia 1967', 'Roadster edisi terbatas'] },
  jam: { name: 'Jam tangan', min: 2500, max: 90000, drift: 0.05, vol: 0.12, fake: 0.25, names: ['Kronograf pilot', 'Jam selam 1972', 'Tourbillon emas'] },
  seni: { name: 'Karya seni', min: 1500, max: 400000, drift: 0.06, vol: 0.3, fake: 0.25, names: ['Lukisan "Pasar Subuh"', 'Patung perunggu penari', 'Sketsa maestro'] },
  permata: { name: 'Perhiasan', min: 3000, max: 160000, drift: 0.03, vol: 0.08, fake: 0.15, names: ['Kalung mutiara selatan', 'Cincin safir', 'Bros berlian'] },
  antik: { name: 'Barang antik', min: 800, max: 60000, drift: 0.045, vol: 0.2, fake: 0.3, names: ['Keris tua', 'Guci dinasti', 'Peta pelaut abad ke-17'] },
  kartu: { name: 'Kartu koleksi', min: 50, max: 25000, drift: 0.05, vol: 0.45, fake: 0.2, names: ['Kartu naga holo', 'Kartu debut bintang bola'] },
};
