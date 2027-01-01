import { BALITA, BAYI } from './kecil';
import { BOCAH, KELAS } from './anak';
import { REMAJA, SMA } from './remaja';
import { DEWASA, KERABAT, LANJUT_USIA, PEKERJA } from './besar';
import { KELUARGA } from './keluarga';
import { KERABAT_LAGI, KERJA_LAGI, LAGI, MUDA_LAGI } from './tambahan';
export const HARIAN = [...BAYI, ...BALITA, ...BOCAH, ...KELAS, ...REMAJA, ...SMA, ...DEWASA, ...PEKERJA, ...KERABAT, ...LANJUT_USIA, ...LAGI, ...MUDA_LAGI, ...KERJA_LAGI, ...KERABAT_LAGI, ...KELUARGA];
