export interface Crime { id: string; name: string; desc: string; min: number; max: number; risk: number; heat: number; sentence: number; skill: number; minAge: number; karma: number }
export const CRIMES: Crime[] = [
  { id: 'kutil', name: 'Mengutil', desc: 'Barang kecil, risiko kecil', min: 20, max: 300, risk: 0.2, heat: 4, sentence: 1, skill: 0, minAge: 12, karma: -4 },
  { id: 'copet', name: 'Mencopet', desc: 'Di keramaian stasiun', min: 40, max: 900, risk: 0.26, heat: 6, sentence: 1, skill: 0, minAge: 14, karma: -6 },
  { id: 'tipu', name: 'Penipuan daring', desc: 'Korban tak pernah melihat wajahmu', min: 500, max: 14000, risk: 0.28, heat: 9, sentence: 3, skill: 10, minAge: 16, karma: -11 },
  { id: 'bobol', name: 'Membobol rumah', desc: 'Pastikan pemiliknya benar-benar pergi', min: 800, max: 18000, risk: 0.36, heat: 13, sentence: 4, skill: 10, minAge: 16, karma: -11 },
  { id: 'mobil', name: 'Mencuri mobil', desc: 'Penadah sudah menunggu', min: 3000, max: 32000, risk: 0.4, heat: 16, sentence: 5, skill: 20, minAge: 17, karma: -11 },
  { id: 'gelap', name: 'Menggelapkan dana kantor', desc: 'Butuh pekerjaan bergaji', min: 8000, max: 120000, risk: 0.42, heat: 18, sentence: 7, skill: 15, minAge: 20, karma: -15 },
];
export const GOODS: Record<string, { name: string; min: number; max: number; heat: number }> = {
  rokok: { name: 'Rokok tanpa cukai', min: 40, max: 130, heat: 1 },
  jam: { name: 'Jam tangan palsu', min: 150, max: 700, heat: 1.5 },
  gawai: { name: 'Gawai tanpa pajak', min: 400, max: 1500, heat: 2 },
  antik: { name: 'Artefak curian', min: 2500, max: 13000, heat: 4 },
};
export const ROUTES = [
  { id: 'darat', name: 'Jalur darat', risk: 0.14, mult: 1.35, desc: 'Lambat tapi sepi pemeriksaan' },
  { id: 'laut', name: 'Kapal nelayan', risk: 0.24, mult: 1.8, desc: 'Ombak dan patroli pantai' },
  { id: 'udara', name: 'Kargo udara', risk: 0.38, mult: 2.7, desc: 'Untung besar, bea cukai jeli' },
];
export const HEISTS: Record<string, { name: string; loot: [number, number]; diff: number; sentence: number; rank: number }> = {
  emas: { name: 'Toko emas', loot: [40000, 140000], diff: 0.45, sentence: 9, rank: 0 },
  museum: { name: 'Museum kota', loot: [150000, 600000], diff: 0.58, sentence: 12, rank: 1 },
  bank: { name: 'Bank pusat', loot: [400000, 1800000], diff: 0.7, sentence: 18, rank: 2 },
  kasino: { name: 'Kasino terapung', loot: [1500000, 6000000], diff: 0.8, sentence: 24, rank: 3 },
};
export const RANKS = ['Orang luar', 'Pesuruh', 'Anggota', 'Kepala wilayah', 'Tangan kanan', 'Bos besar'];
