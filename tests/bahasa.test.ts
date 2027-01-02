import { expect, test } from 'vitest';
import { buatMesin, type Bhs } from '../src/i18n/mesin';
const K = import.meta.glob('../src/i18n/kamus/*.json', { eager: true, import: 'default' }) as Record<string, string[]>;
const kamus = (n: string) => K[`../src/i18n/kamus/${n}.json`]; const LAIN: Bhs[] = ['en', 'zh', 'es', 'ar', 'hi', 'fr', 'pt', 'ru', 'ja', 'de', 'ko'];
const lubang = (s: string) => [...new Set(s.match(/\{\$?\w+\}/g) ?? [])].sort().join();

test('setiap kamus sejajar dengan kunci dan tidak kehilangan satu lubang pun', () => {
  const k = kamus('kunci'); expect(k.length).toBeGreaterThan(12000);
  for (const b of LAIN) { const v = kamus(b); expect(v.length, b).toBe(k.length); expect(v.every(x => x.trim()), b).toBe(true); const rusak = k.filter((x, i) => lubang(x) !== lubang(v[i])); expect(rusak, b).toEqual([]); }
});
test('kalimat berlubang, gabungan, angka, dan huruf besar kecil', () => {
  const { tr } = buatMesin(kamus('kunci'), kamus('en'), 'en');
  expect(tr('34 tahun, Programmer')).toBe('Age 34, Programmer'); expect(tr('Rp15,6 juta')).toBe('Rp15.6M'); expect(tr('1.234')).toBe('1,234'); expect(tr('2051')).toBe('2051');
  expect(tr('Bahagia +7')).toBe('Happy +7'); expect(tr('Kocok, sisa 3')).toBe('Reroll, 3 left'); expect(tr(' Lanjut ')).toBe(' Continue ');
  expect(tr('Dimas, ayahmu, meninggal')).toContain('Dimas'); expect(tr('Dimas, ayahmu, meninggal')).not.toContain('ayahmu');
  expect(tr('Zzyzx Qwrt')).toBe('Zzyzx Qwrt'); // nama tak dikenal dibiarkan
});
test('angka mengikuti kebiasaan tiap bahasa', () => {
  const t = (b: Bhs) => buatMesin(kamus('kunci'), kamus(b), b).tr('Rp15,6 juta').replace(/\s/g, ' ');
  expect(t('ja')).toBe('Rp1560万'); expect(t('es')).toBe('Rp15,6 M'); expect(t('ru')).toBe('Rp15,6 млн'); expect(t('ar')).toMatch(/15/);
});
