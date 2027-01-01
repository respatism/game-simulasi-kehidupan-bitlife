import type { Life, Person } from '../core/types';
import { gajiLokal, KELAS, KERJA_NPC, kerjaKelas, peluangKelas } from '../data/ekonomi';
import { apply, log } from '../core/effects';
import { chance, clamp, int, money, pick, range, weighted } from '../core/util';

const first = (p: Person) => p.name.split(' ')[0];
export const orangTua = (s: Life) => s.people.filter(p => p.alive && (p.kind === 'ayah' || p.kind === 'ibu'));
const patokan = (p: Person) => p.age < 18 ? 0 : (KERJA_NPC[p.job ?? ''] ?? 0) * (p.age >= 65 ? 0.3 : 1);
/** Penghasilan setahun seseorang, dalam unit setempat. */
export const gajiOrang = (s: Life, p: Person) => { const g = patokan(p); return g ? gajiLokal(s.country, g) : 0; };
export const pendapatanKeluarga = (s: Life) => orangTua(s).reduce((a, p) => a + gajiOrang(s, p), 0);
export const tabunganKeluarga = (s: Life) => orangTua(s).reduce((a, p) => a + p.money, 0);

/** Kelas mengikuti pekerjaan dan tabungan orang tua, bukan ditentukan terpisah. */
const AMBANG = [10_500, 21_500, 46_000, 150_000, 1_000_000];
const kelasDari = (nilai: number) => AMBANG.filter(a => nilai >= a).length;
const nilai = (o: Person[]) => o.reduce((a, p) => a + patokan(p) + p.money * 0.06, 0);
/** Kelas ekonomi keluarga asal (0–5). Simpanan lama hanya punya tiga tingkat. */
export const kelasKeluarga = (s: Life) => s.flags.ekonomi !== undefined ? clamp(s.flags.ekonomi, 0, 5) : [2, 1, 3, 4][s.flags.kelas ?? 0] ?? 2;

/** Ayah dan ibu jarang berprofesi sama. */
const beda = (a: string[], x?: string) => { const b = a.filter(j => j !== x); return b.length ? b : a; };
/** Pilih pekerjaan dan tabungan orang tua sampai cocok dengan kelasnya. */
export function tetapkanKeluarga(s: Life, k: number) {
  const o = orangTua(s), K = KELAS[k]; s.flags.ekonomi = k;
  for (let i = 0; i < 80; i++) {
    const rumah = o.length > 1 && chance(s, k === 0 ? 0.15 : 0.3) ? (chance(s, 0.85) ? 1 : 0) : -1;
    const total = K.harta[0] + (K.harta[1] - K.harta[0]) * range(s, 0, 1) ** 2, bagi = range(s, 0.5, 0.75);
    o.forEach((p, j) => { p.job = j === rumah ? `${p.gender === 'wanita' ? 'ibu' : 'bapak'} rumah tangga` : pick(s, beda(kerjaKelas(s.country, k), o[0].job)); p.money = Math.round(total * (o.length < 2 ? 1 : j ? 1 - bagi : bagi)); });
    if (kelasDari(nilai(o)) === k) break;
  }
}
export function lahirkanKeluarga(s: Life) { const w = peluangKelas(s.country); tetapkanKeluarga(s, weighted(s, [0, 1, 2, 3, 4, 5], i => w[i]) ?? 2); }
export const kalimatOrtu = (s: Life) => orangTua(s).map(p => `${p.kind === 'ayah' ? 'Ayahmu' : 'Ibumu'} ${p.name} (${p.age}), ${p.job?.includes('rumah tangga') ? p.job : `seorang ${p.job}`}.`).join(' ');
/** Dipakai misi yang harus dimulai dari keluarga tertentu, sekaligus meluruskan catatan kelahirannya. */
export function ulangKeluarga(s: Life, k: number) {
  const lama = KELAS[kelasKeluarga(s)].lahir, ortu = kalimatOrtu(s); tetapkanKeluarga(s, k);
  for (const e of s.log) e.text = e.text.replace(`di keluarga ${lama}`, `di keluarga ${KELAS[k].lahir}`).replace(ortu, kalimatOrtu(s));
}

/* ---------- pasang surut ---------- */
interface Kejadian { w: number; if?: (p: Person, k: number) => boolean; t: string[]; tone: 'good' | 'bad'; fx: { happiness?: number; stress?: number; family?: number }; run: (s: Life, p: Person, k: number) => void }
const usaha = (p: Person) => /^pe(milik|dagang)|juragan/.test(p.job ?? ''), kerja = (p: Person) => !!patokan(p) && p.age < 65;
const ganti = (s: Life, p: Person, k: number) => { p.job = pick(s, kerjaKelas(s.country, Math.max(0, Math.min(5, k)))); };
const KEJADIAN: Kejadian[] = [
  { w: 12, if: (p, k) => kerja(p) && !usaha(p) && k < 5, tone: 'good', fx: { happiness: 5, family: 2 }, t: ['{P} pulang membawa kue: pekerjaannya naik tingkat.', '{P} mendapat tawaran kerja yang jauh lebih baik.', 'Setelah bertahun-tahun diabaikan, {p} akhirnya naik jabatan.'], run: (s, p, k) => { if (k < 4 && chance(s, 0.55)) ganti(s, p, k + 1); p.money = Math.round(p.money * 1.1 + gajiOrang(s, p) * 0.15); } },
  { w: 12, if: p => kerja(p) && !usaha(p), tone: 'bad', fx: { happiness: -5, stress: 7 }, t: ['{P} kena PHK. Tasnya tetap dibawa setiap pagi sampai kalian tahu.', 'Tempat kerja {p} tutup tanpa pemberitahuan.', '{P} berhenti setelah bertengkar dengan atasannya.'], run: (_, p) => { p.job = 'pencari kerja'; p.money = Math.round(p.money * 0.7); } },
  { w: 8, if: (p, k) => kerja(p) && !usaha(p) && k >= 1 && k <= 3 && p.money > 1500, tone: 'good', fx: { happiness: 4, stress: 2 }, t: ['{P} nekat membuka usaha sendiri, dan pelanggannya datang lagi dan lagi.', 'Usaha sampingan {p} tumbuh lebih besar dari pekerjaannya.'], run: (s, p, k) => { p.job = s.country === 'kp' ? 'pedagang pasar' : k >= 2 ? 'pemilik toko' : 'pedagang'; p.money = Math.round(p.money * range(s, 1.1, 2)); } },
  { w: 6, if: (p, k) => kerja(p) && !usaha(p) && k >= 1 && k <= 3 && p.money > 1500, tone: 'bad', fx: { happiness: -4, stress: 6 }, t: ['{P} membuka usaha dengan seluruh tabungan keluarga. Enam bulan kemudian papan namanya diturunkan.', 'Mitra usaha {p} menghilang bersama uang kas.'], run: (_, p) => { p.money = Math.round(p.money * 0.2); } },
  { w: 9, if: (p, k) => usaha(p) && k < 5, tone: 'good', fx: { happiness: 7, family: 2 }, t: ['Usaha {p} meledak. Telepon rumah berdering sepanjang hari.', '{P} menandatangani kontrak terbesar dalam hidupnya.', 'Cabang ketiga usaha {p} dibuka minggu ini.'], run: (s, p, k) => { p.money = Math.round(p.money * range(s, 1.5, 3) + gajiOrang(s, p)); if (chance(s, k >= 4 ? 0.15 : 0.5)) p.job = s.country === 'kp' ? 'pedagang lintas batas' : k >= 4 ? 'pemilik jaringan hotel' : k === 3 ? 'pemilik restoran' : 'pemilik toko'; } },
  { w: 9, if: p => usaha(p), tone: 'bad', fx: { happiness: -8, stress: 10, family: -2 }, t: ['Usaha {p} bangkrut. Orang-orang asing mencatat perabot di ruang tamu.', 'Gudang {p} terbakar, dan asuransinya ternyata sudah kedaluwarsa.', 'Pesaing besar datang, dan usaha {p} tak bertahan sampai akhir tahun.'], run: (s, p, k) => { p.money = Math.round(p.money * range(s, 0.05, 0.2)); ganti(s, p, Math.min(2, k - 1)); } },
  { w: 7, tone: 'bad', fx: { happiness: -7, stress: 8, family: 3 }, t: ['{P} sakit parah. Tabungan keluarga berpindah ke rumah sakit, lembar demi lembar.', '{P} harus dioperasi. Semua orang tidur bergantian di kursi lorong.'], run: (_, p) => { p.money = Math.round(p.money * 0.45); p.health = clamp(p.health - 14); } },
  { w: 4, if: (_, k) => k < 5, tone: 'good', fx: { happiness: 5 }, t: ['Kerabat jauh yang tak pernah kalian temui mewariskan tanahnya kepada {p}.', 'Tanah tua milik {p} terkena proyek jalan, dan ganti ruginya besar.'], run: (s, p, k) => { p.money += Math.round([9000, 16000, 40000, 120000, 900000][k] * range(s, 0.6, 1.6)); } },
  { w: 5, if: (p, k) => k >= 2 && p.money > 3000, tone: 'bad', fx: { happiness: -5, stress: 6, family: -2 }, t: ['{P} tertipu investasi yang dikenalkan teman lama.', '{P} menjamin utang seorang kerabat. Kerabat itu kini tak bisa dihubungi.'], run: (s, p) => { p.money = Math.round(p.money * range(s, 0.25, 0.6)); } },
  { w: 0.7, tone: 'good', fx: { happiness: 12 }, t: ['{P} memenangkan undian besar. Tak ada yang tidur malam itu.'], run: (s, p, k) => { p.money += Math.round(range(s, 1.2e5, 9e5) * (k > 3 ? 2 : 1)); } },
  { w: 6, if: (_, k) => k <= 2, tone: 'good', fx: { happiness: 3, family: 4 }, t: ['{P} akhirnya melunasi utang di warung. Kalian makan malam sambil tertawa.', '{P} mengambil kerja tambahan akhir pekan, dan celengan di rumah mulai berat.'], run: (s, p) => { p.money += Math.round(gajiOrang(s, p) * 0.25 + 400); } },
];
export function keluargaYear(s: Life) {
  const o = orangTua(s); if (!o.length) return; const muda = s.age < 25, lama = kelasKeluarga(s);
  for (const p of o) if (p.job === 'pencari kerja' && chance(s, 0.6)) { ganti(s, p, Math.max(0, lama - (chance(s, 0.5) ? 1 : 0))); if (muda) log(s, 'relasi', `${p.kind === 'ayah' ? 'Ayahmu' : 'Ibumu'} kembali bekerja, kali ini sebagai ${p.job}.`, 'good'); }
  if (chance(s, muda ? 0.24 : 0.07)) {
    const p = pick(s, o), e = weighted(s, KEJADIAN, x => (x.if && !x.if(p, lama) ? 0 : x.w));
    if (e) { e.run(s, p, lama); const n = p.kind === 'ayah' ? 'ayahmu' : 'ibumu'; apply(s, e.fx); log(s, 'relasi', pick(s, e.t).replace('{P}', `${n[0].toUpperCase()}${n.slice(1)}, ${first(p)},`).replace('{p}', n), e.tone); }
  }
  // naik atau turun kelas hanya bila perubahannya jelas, supaya tidak bolak-balik di ambang
  const v = nilai(o), baru = kelasDari(v);
  if (baru !== lama && kelasDari(v * 1.12) !== lama && kelasDari(v / 1.12) !== lama || s.flags.ekonomi === undefined) {
    s.flags.ekonomi = baru; if (baru !== lama) { const naik = baru > lama; if (muda) apply(s, { happiness: naik ? 5 : -5, stress: naik ? -4 : 6 }); log(s, 'uang', `Keadaan keluargamu ${naik ? 'membaik' : 'memburuk'}: dari ${KELAS[lama].nama.toLowerCase()} menjadi ${KELAS[baru].nama.toLowerCase()}. ${KELAS[baru].ket}`, naik ? 'good' : 'bad'); }
  }
  if (s.age < 18 && !s.crime.prison) { const k = kelasKeluarga(s); if (k === 0) apply(s, { happiness: -1, stress: 2, health: -int(s, 0, 1) }); else if (k >= 4) apply(s, { happiness: 1 }); }
}
/** Uang dari keluarga: jajan saat kecil, kiriman saat kuliah. Diambil dari tabungan orang tua. */
export function uangKeluarga(s: Life): [string, number][] {
  const o = orangTua(s); if (!o.length || s.crime.prison) return []; const k = kelasKeluarga(s);
  if (s.age >= 7 && s.age < 18) return [['Uang jajan', Math.round(KELAS[k].jajan * range(s, 0.8, 1.2))]];
  if (s.age >= 18 && s.age < 30 && ['kuliah', 'vokasi', 's2'].includes(s.edu.stage)) {
    const p = o.reduce((a, b) => (b.money > a.money ? b : a)); const v = Math.round(Math.min(p.money * 0.15, [0, 300, 1200, 3600, 14000, 90000][k]) * (p.close < 30 ? 0 : p.close < 50 ? 0.5 : 1)); if (v < 20) return []; p.money -= v; return [['Kiriman orang tua', v]];
  }
  return [];
}
export const ringkasKeluarga = (s: Life) => { const k = KELAS[kelasKeluarga(s)]; return { nama: k.nama, ket: k.ket, gaji: money(s, pendapatanKeluarga(s)), tabungan: money(s, tabunganKeluarga(s)) }; };
