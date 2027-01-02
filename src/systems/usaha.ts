import type { Business, Life } from '../core/types';
import { BUSINESSES } from '../data/careers';
import { arus, HARGA, PRODUK, UPAH } from '../data/karier';
import { act, apply, bump, log } from '../core/effects';
import { chance, clamp, gauss, int, money, pick, range, uid, use } from '../core/util';
import { namaLokal } from './budaya';
import { punyaSert } from './sekolah';
import { tokohBaru } from './riwayat';

const pesaingBaru = (s: Life, type: string) => { const d = BUSINESSES[type]; return { name: `${pick(s, ['Raja', 'Mega', 'Prima', 'Sumber', 'Kawan', 'Super'])} ${d.name.split(' ').at(-1)!.replace(/^./, x => x.toUpperCase())}`, kuat: int(s, 20, 50) }; };
/** Usaha baru dengan semua kolomnya. Dipakai juga untuk melengkapi simpanan lama. */
export function usahaBaru(s: Life, type: string, o: Partial<Business> = {}): Business { const d = BUSINESSES[type]; return { id: uid(s, 'b'), type, name: namaLokal(s, d.name, d.names), value: d.cost * 0.8, quality: int(s, 35, 55), market: int(s, 15, 30), staff: 2, age: 0, lastProfit: 0, manager: false, debt: 0, harga: 1, upah: 1, moral: 60, cabang: 1, saham: 100, ipo: false, laba: [], produk: [], pesaing: pesaingBaru(s, type), mj: null, kabar: '', ...o }; }
export function startBiz(s: Life, k: string) { const d = BUSINESSES[k]; use(s, 'biz'); return act(s, 'karier', undefined, () => { s.cash -= d.cost; const b = usahaBaru(s, k); s.businesses.push(b); bump(s, 'usaha'); return { t: `Kamu membuka ${d.name.toLowerCase()} bernama ${b.name}.`, tone: 'big' as const }; }); }
export const bizCost = (b: Business) => Math.round(b.value * 0.08 + 300);
export const biayaCabang = (b: Business) => Math.round(b.value * 0.38 + 1500);
/** Hal-hal yang menaikkan atau menurunkan laba, dalam satuan kinerja (0,1 berarti lumayan). */
export function faktorUsaha(s: Life, b: Business): [string, number][] {
  const d = BUSINESSES[b.type]; return [['Mutu dan pemasaran', (b.quality + b.market) / 200 - 0.3], ['Ekonomi negara', { normal: 0, boom: 0.12, resesi: -0.22 }[s.market.regime]], ['Minat pasar', arus(s, b.type) * 0.07], [`Harga ${HARGA[b.harga][0].toLowerCase()}`, [clamp((62 - b.quality) / 400, -0.06, 0.06), 0, clamp((b.quality - 60) / 260, -0.14, 0.13)][b.harga]], [`Upah ${UPAH[b.upah][0].toLowerCase()}`, [0.05, 0, -0.045][b.upah]], ['Moral karyawan', (b.moral - 57) / 420], [`Pesaing, ${b.pesaing.name}`, (36 - b.pesaing.kuat) / 480],
    ['Ilmu dan sertifikat', (d.major && s.edu.degrees.some(x => x.major === d.major) ? 0.05 : 0) + (s.edu.degrees.some(x => x.major === 'bisnis') ? 0.04 : 0) + Math.min(2, punyaSert(s, 'usaha', b.type)) * 0.02]];
}
const laba = (s: Life, b: Business, perf: number) => b.value * BUSINESSES[b.type].margin * 0.7 * perf * (s.talent === 'bisnis' ? 1.25 : 1) * (b.manager ? 0.85 : 1);
/** Kisaran laba tahun depan untuk pemilik, sebelum bunga. */
export function ramalUsaha(s: Life, b: Business): [number, number] { const p = faktorUsaha(s, b).reduce((a, x) => a + x[1], 0), v = BUSINESSES[b.type].vol * 0.32; return [laba(s, b, p - v) * b.saham / 100, laba(s, b, p + v) * b.saham / 100]; }
export const peluangProduk = (s: Life, b: Business) => clamp(0.35 + b.quality / 260 + b.moral / 500 + s.stats.smarts / 500, 0.2, 0.92);
export const batasPinjam = (b: Business) => Math.max(0, Math.round(b.value * 0.5 - b.debt));
export type AksiUsaha = 'mutu' | 'iklan' | 'rekrut' | 'manajer' | 'jual' | 'produk' | 'cabang' | 'pesaing' | 'pinjam' | 'lunasi' | 'investor' | 'ipo' | 'pesta';
export const hargaJual = (b: Business) => Math.max(0, b.value * b.saham / 100 - b.debt);
export function bizAct(s: Life, b: Business, k: AksiUsaha) {
  use(s, `biz:${b.id}:${k}`); const c = bizCost(b);
  return act(s, ['jual', 'manajer', 'cabang', 'investor', 'ipo', 'produk'].includes(k) ? 'karier' : null, undefined, (): string | { t: string; tone?: 'good' | 'bad' | 'big' } => {
    if (k === 'jual') { const v = Math.max(0, b.value * range(s, 0.9, 1.25) * b.saham / 100 - b.debt); s.cash += v; s.businesses = s.businesses.filter(x => x.id !== b.id); if (v > 1e6) bump(s, 'exit'); return { t: `Kamu menjual ${b.name} seharga ${money(s, v)}.`, tone: 'big' }; }
    if (k === 'manajer') { b.manager = !b.manager; if (!b.manager) { const n = b.mj?.name; b.mj = null; return `${n ? `${n} berpamitan. ` : ''}Kamu kembali mengurus ${b.name} sendiri.`; } b.mj = { ...tokohBaru(s, 26, 54), cakap: int(s, 30, 92), jujur: int(s, 15, 98) }; return { t: `${b.mj.name} mulai mengelola ${b.name}. Labamu berkurang 15%, tapi stresmu ikut turun.`, tone: 'good' }; }
    if (k === 'produk') { if (b.produk.length >= PRODUK[b.type].length) return `${b.name} sudah punya semua produk yang masuk akal.`; s.cash -= c * 1.5; const n = PRODUK[b.type].find(x => !b.produk.includes(x))!; if (!chance(s, peluangProduk(s, b))) { b.moral = clamp(b.moral - 4); return { t: `${n} dari ${b.name} tidak laku. Gudangmu kini penuh kenangan.`, tone: 'bad' }; } b.produk.push(n); b.quality = clamp(b.quality + 9); b.market = clamp(b.market + 10); b.value *= 1.1; b.moral = clamp(b.moral + 5); return { t: `${n} dari ${b.name} langsung disukai pelanggan.`, tone: 'big' }; }
    if (k === 'cabang') { s.cash -= biayaCabang(b); b.cabang++; b.value *= 1.34; b.quality = clamp(b.quality - 7); b.staff += 3; apply(s, { stress: b.manager ? 3 : 8 }); return { t: `Cabang ke-${b.cabang} ${b.name} dibuka. Antreannya sampai ke trotoar.`, tone: 'big' }; }
    if (k === 'pesaing') { s.cash -= c; const ok = chance(s, clamp(0.4 + (b.quality - b.pesaing.kuat) / 120 + (b.market - 40) / 300, 0.15, 0.9)); b.pesaing.kuat = clamp(b.pesaing.kuat + (ok ? -int(s, 12, 24) : 6)); if (ok && b.pesaing.kuat < 8) { const n = b.pesaing.name; b.pesaing = pesaingBaru(s, b.type); b.market = clamp(b.market + 9); return { t: `${n} menutup gerainya. Tak lama, ${b.pesaing.name} membuka spanduk.`, tone: 'big' }; } return ok ? { t: `Pelanggan ${b.pesaing.name} mulai berpindah ke ${b.name}.`, tone: 'good' } : { t: `${b.pesaing.name} membalas dengan diskon yang lebih gila.`, tone: 'bad' }; }
    if (k === 'pinjam') { const v = batasPinjam(b); b.debt += v; s.cash += v; return { t: `Bank mencairkan ${money(s, v)} dengan jaminan ${b.name}. Bunganya 9% per tahun.`, tone: 'good' }; }
    if (k === 'lunasi') { const v = Math.min(s.cash, b.debt); s.cash -= v; b.debt -= v; if (b.debt < 1) b.debt = 0; return { t: b.debt ? `Kamu mencicil utang ${b.name} sebesar ${money(s, v)}.` : `Utang ${b.name} lunas.`, tone: 'good' }; }
    if (k === 'investor') { const v = b.value * 0.24; b.saham -= 20; b.value += v; b.market = clamp(b.market + 10); b.quality = clamp(b.quality + 5); return { t: `Investor menanam ${money(s, v)} ke ${b.name}. Bagianmu kini ${b.saham}%.`, tone: 'big' }; }
    if (k === 'ipo') { const v = b.value * 0.3 * range(s, 1.1, 1.8); b.saham -= 30; b.ipo = true; s.cash += v; bump(s, 'ipo'); apply(s, { happiness: 15, fame: 6 }); return { t: `Lonceng bursa dibunyikan. Saham ${b.name} melantai dan kamu menerima ${money(s, v)}.`, tone: 'big' }; }
    if (k === 'pesta') { s.cash -= c * 0.5; b.moral = clamp(b.moral + int(s, 10, 18)); apply(s, { happiness: 3 }); return { t: pick(s, [`Karyawan ${b.name} berlibur ke pantai. Ada yang pulang dengan kepiting.`, `Makan malam tim berubah jadi karaoke empat jam.`]), tone: 'good' }; }
    s.cash -= c; if (k === 'mutu') b.quality = clamp(b.quality + int(s, 6, 13)); if (k === 'iklan') b.market = clamp(b.market + int(s, 6, 14) + s.fame.fame * 0.08); if (k === 'rekrut') { b.staff += Math.max(1, Math.round(b.staff * 0.3)); b.value *= 1.06; b.moral = clamp(b.moral + 3); }
    return { mutu: `Mutu ${b.name} meningkat.`, iklan: `Kampanye iklan ${b.name} berjalan.`, rekrut: `${b.name} kini punya ${b.staff} karyawan.` }[k];
  });
}
export function aturUsaha(b: Business, k: 'harga' | 'upah', i: number) { b[k] = i; return { t: k === 'harga' ? `Harga ${b.name} kini ${HARGA[i][0].toLowerCase()}.` : `Upah karyawan ${b.name} kini ${UPAH[i][0].toLowerCase()}.` }; }
export function bizYear(s: Life): [string, number][] {
  const L: [string, number][] = [];
  for (const b of [...s.businesses]) {
    const d = BUSINESSES[b.type]; b.age++; const perf = faktorUsaha(s, b).reduce((a, x) => a + x[1], 0) + gauss(s) * d.vol * 0.32; b.kabar = '';
    let profit = laba(s, b, perf) * b.saham / 100;
    if (b.mj) { b.mj.age++; if (b.mj.jujur < 38 && profit > 0 && chance(s, 0.22)) { const v = profit * 0.35; profit -= v; b.kabar = `${b.mj.name} menggelapkan ${money(s, v)}.`; log(s, 'karier', `${b.kabar} Kamu menemukannya di pembukuan ${b.name}.`, 'bad'); b.mj.jujur = Math.max(5, b.mj.jujur - 5); } }
    b.lastProfit = Math.round(profit); b.laba = [...b.laba, b.lastProfit].slice(-20); L.push([`Laba ${b.name}`, profit]);
    if (b.debt > 0) { const bunga = b.debt * 0.09, pokok = Math.min(b.debt, b.debt * 0.08 + 50); b.debt -= pokok; if (b.debt < 1) b.debt = 0; L.push([`Cicilan ${b.name}`, -(bunga + pokok)]); }
    const room = clamp(1 - Math.log10(Math.max(1, b.value / (d.cost * b.cabang))) / 2, 0, 1); // makin besar, makin sulit tumbuh; cabang memberi ruang baru
    b.value = Math.max(200, b.value * (1 + clamp(perf * 0.55, -0.45, 0.6) * (perf > 0 ? room : 1)));
    const jaga = (b.moral - 55) / 30 + (b.mj ? (b.mj.cakap - 50) / 14 : 0), susut = () => Math.max(0, int(s, 2, 6) + (b.cabang - 1) * 0.4 - jaga); b.quality = clamp(b.quality - susut()); b.market = clamp(b.market - Math.max(0, int(s, 2, 6) - (b.mj ? (b.mj.cakap - 50) / 16 : 0)));
    b.moral = clamp(b.moral + [-8, 0, 7][b.upah] + (58 - b.moral) * 0.12 + gauss(s) * 3 + (perf > 0.15 ? 2 : perf < -0.1 ? -4 : 0)); b.pesaing.kuat = clamp(b.pesaing.kuat + gauss(s) * 6 + (40 - b.pesaing.kuat) * 0.1);
    if (b.moral < 22 && chance(s, 0.35)) { b.staff = Math.max(1, Math.round(b.staff * 0.75)); b.quality = clamp(b.quality - 8); b.kabar = 'Karyawan mogok kerja.'; log(s, 'karier', `Karyawan ${b.name} mogok. Spanduknya salah eja, tuntutannya tidak.`, 'bad'); }
    if (!b.manager) apply(s, { stress: 4 + Math.min(4, b.cabang) });
    if (b.value < d.cost * 0.12) { s.businesses = s.businesses.filter(x => x !== b); bump(s, 'tutup'); apply(s, { happiness: -12, loan: b.debt }); log(s, 'karier', `${b.name} gulung tikar.${b.debt ? ' Utangnya kini jadi tanggunganmu.' : ''}`, 'bad'); }
  }
  return L;
}
