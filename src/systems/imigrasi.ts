import { tutupKerja } from './riwayat';
import type { Life, Person, Tone } from '../core/types';
import { BATAS, seblok } from '../data/perbatasan';
import { negeriEtnis } from '../data/etnis';
import { lore } from '../data/lore';
import { COUNTRIES } from '../data/world';
import { act, apply, bump, log } from '../core/effects';
import { chance, clamp, int, money, pick, use } from '../core/util';
import { arrest } from './crime';
import { tukarHarta } from './finance';
import { hargaDunia } from '../data/ekonomi';
import { ILLNESS } from './health';
import { alive, kids, partner } from './people';

export type Jalur = 'pulang' | 'bebas' | 'kerja' | 'kuliah' | 'keluarga' | 'investor' | 'negara' | 'suaka' | 'ortu' | 'gelap';
export const JALUR: Record<Jalur, { nama: string; ket: string; biaya: number; dasar: number }> = {
  pulang: { nama: 'Pulang kampung', ket: 'Kamu warganya, jadi pintunya selalu terbuka.', biaya: 900, dasar: 1 },
  bebas: { nama: 'Bebas menetap', ket: 'Paspormu berlaku di kawasan ini tanpa visa tinggal.', biaya: 1200, dasar: 0.97 },
  kerja: { nama: 'Visa kerja', ket: 'Butuh gelar atau 2 tahun pengalaman kerja.', biaya: 2500, dasar: 0.6 },
  kuliah: { nama: 'Visa pelajar', ket: 'Usia 18–35, lulus SMA. Setelah tiba, daftar di Karier → Sekolah.', biaya: 3000, dasar: 0.65 },
  keluarga: { nama: 'Visa keluarga', ket: 'Pasangan atau tunanganmu berasal dari sana.', biaya: 1500, dasar: 1 },
  investor: { nama: 'Visa investor', ket: 'Untuk pemilik modal besar.', biaya: 60000, dasar: 1.1 },
  negara: { nama: 'Ditugaskan negara', ket: 'Hanya untuk segelintir orang yang sangat dipercaya.', biaya: 200, dasar: 0.14 },
  suaka: { nama: 'Minta suaka', ket: 'Untuk yang lari dari konflik atau penindasan.', biaya: 300, dasar: 0.42 },
  ortu: { nama: 'Ajak orang tua pindah', ket: 'Kamu belum dewasa, jadi orang tuamu yang memutuskan dan membayar.', biaya: 0, dasar: 0.5 },
  gelap: { nama: 'Jalur gelap', ket: 'Tanpa dokumen. Bisa ditipu, terluka, tertangkap, atau dideportasi.', biaya: 3500, dasar: 0.5 },
};
export const SITUASI = {
  konflik: { nama: 'Konflik bersenjata', mulai: 'Konflik bersenjata pecah. Bandara tutup, dan semua orang menelepon keluarganya.', usai: 'Gencatan senjata ditandatangani. Orang-orang keluar rumah dan saling memeluk.' },
  krisis: { nama: 'Krisis ekonomi', mulai: 'Mata uang jatuh. Antrean bank mengular, dan kedutaan kebanjiran pemohon visa.', usai: 'Harga akhirnya tenang. Warung-warung buka lagi.' },
  wabah: { nama: 'Wabah', mulai: 'Wabah menyebar. Perbatasan ditutup, dan jalanan mendadak sunyi.', usai: 'Wabah mereda. Kamu lupa betapa hangatnya sebuah jabat tangan.' },
} as const;
/** Visa dan tiket berharga dunia, jadi berat bagi yang bergaji rendah. */
const dunia = (s: Life) => hargaDunia(s.country);
const tertutup = (s: Life) => BATAS[s.country].keluar === 3;
export const belumWamil = (s: Life) => { const w = BATAS[s.paspor]?.wamil; return !!w && s.country === s.paspor && s.gender === 'pria' && !s.flags.wamil && s.age >= w[0] && s.age <= w[1]; };
const penjamin = (s: Life, to: string): Person | undefined => alive(s, 'pasangan', 'tunangan').find(p => p.etnis && negeriEtnis(p.etnis) === to);
const ortu = (s: Life) => alive(s, 'ayah', 'ibu');
export const rombongan = (s: Life): Person[] => { const p = partner(s); return [...(p && p.kind !== 'pacar' ? [p] : []), ...kids(s).filter(k => k.age < 18)]; };
export const ongkos = (s: Life, j: Jalur, bawa: boolean) => JALUR[j].biaya * dunia(s) * (j === 'gelap' && tertutup(s) ? 0.3 : 1) * (bawa && j !== 'ortu' && j !== 'investor' ? 1 + rombongan(s).length * 0.5 : 1);

/** Alasan jalur ini tidak bisa dipakai; undefined berarti boleh dicoba. */
export function halangan(s: Life, to: string, j: Jalur, bawa = false): string | undefined {
  const legal = j !== 'gelap', sit = s.situasi?.jenis;
  if (s.crime.prison) return 'Kamu sedang dipenjara';
  if (to === s.country) return 'Kamu sudah di sini';
  if (s.age < 18 ? j !== 'ortu' : j === 'ortu') return s.age < 18 ? 'Mulai usia 18' : 'Hanya untuk anak';
  if (BATAS[to].pilih >= 1) return 'Tidak menerima pendatang';
  if (tertutup(s) && !['negara', 'gelap'].includes(j)) return 'Perbatasan negaramu tertutup';
  if (legal && s.crime.fugitive) return 'Namamu ada di daftar buronan';
  if (j === 'pulang' && to !== s.paspor) return 'Bukan negara paspormu';
  if (j === 'bebas' && !seblok(s.paspor, to)) return 'Paspormu di luar kawasan ini';
  if (legal && sit === 'wabah') return 'Perbatasan ditutup karena wabah';
  if (sit === 'konflik' && !['gelap', 'suaka', 'pulang', 'keluarga'].includes(j)) return 'Kedutaan dan bandara tutup karena konflik';
  if (sit === 'konflik' && legal && j !== 'pulang' && belumWamil(s)) return 'Laki-laki usia wajib militer dilarang keluar';
  if (j === 'kerja' && !s.edu.degrees.length && s.jobYears < 2) return 'Belum punya gelar atau pengalaman';
  if (j === 'kuliah' && (!s.edu.hasSma || s.age > 35)) return s.age > 35 ? 'Maksimal usia 35' : 'Butuh lulus SMA';
  if (j === 'keluarga' && !penjamin(s, to)) return 'Tidak ada pasangan dari sana';
  if (j === 'negara' && !tertutup(s)) return 'Tidak berlaku di negaramu';
  if (j === 'negara' && (s.stats.smarts < 75 || s.stats.karma < 60 || s.crime.record.length || !s.job)) return 'Butuh pekerjaan, Cerdas 75, Karma 60, catatan bersih';
  if (j === 'suaka' && sit !== 'konflik') return 'Tak ada bahaya yang bisa dibuktikan';
  if (j === 'ortu') { if (s.age < 5) return 'Mulai usia 5'; const o = ortu(s); if (!o.length) return 'Tidak ada orang tua'; if (o.reduce((a, p) => a + p.money, 0) < 2500 * dunia(s)) return 'Orang tuamu belum mampu'; return undefined; }
  if (j === 'investor' && s.cash < 150000 * dunia(s)) return `Butuh kas ${money(s, 150000 * dunia(s))}`;
  if ((j === 'kerja' || j === 'kuliah') && s.cash < 5000 * dunia(s)) return `Butuh bukti tabungan ${money(s, 5000 * dunia(s))}`;
  const c = ongkos(s, j, bawa); if (s.cash < c) return `Butuh ${money(s, c)}`;
  return undefined;
}
export interface Faktor { t: string; x: number }
/** Semua hal di luar jalur yang mempermudah atau mempersulit, supaya pemain tahu sebabnya. */
export function faktor(s: Life, to: string, j: Jalur, bawa = false): Faktor[] {
  const f: Faktor[] = [], A = BATAS[s.country], P = BATAS[s.paspor] ?? A, T = BATAS[to], sit = s.situasi?.jenis; const add = (t: string, x: number, if_ = true) => { if (if_) f.push({ t, x }); };
  if (j === 'pulang') return f;
  const berat = s.illness.some(i => ILLNESS[i.id]?.chronic);
  if (j === 'gelap') {
    add('Perbatasan dijaga sangat ketat', 0.32, A.keluar === 3); add('Harus menyeberangi banyak negara dulu', 0.65, A.keluar === 3 && !['kr', 'cn', 'ru'].includes(to)); add('Pengawasan ketat di perbatasan', 0.85, A.keluar === 1); add(`Perbatasan ${COUNTRIES[to].name} ${T.pilih < 0.4 ? 'agak longgar' : 'dijaga'}`, (T.pilih < 0.4 ? 1.15 : 1.08) - T.pilih * 0.45);
    add('Fisikmu prima', 1.15, s.stats.health >= 75); add('Tubuhmu lemah untuk perjalanan berat', 0.6, s.stats.health < 45); add('Wajahmu terlalu terkenal', 0.6, s.fame.fame > 50); add('Kenalan di sindikat', 1.25, s.crime.syndicate); add('Jalan-jalan dijaga tentara', 0.75, sit === 'konflik'); add('Perbatasan ditutup karena wabah', 0.6, sit === 'wabah'); add('Membawa keluarga', 0.8, bawa && rombongan(s).length > 0);
    return f;
  }
  if (j === 'negara') { add('Kecerdasanmu menonjol', 1.4, s.stats.smarts >= 90); add('Atasan sangat percaya padamu', 1.5, (s.job?.boss ?? 0) >= 75); return f; }
  if (j !== 'bebas') {
    add(P.paspor >= 0.8 ? 'Paspor kuat' : P.paspor >= 0.5 ? 'Paspor cukup diterima' : 'Paspor lemah', 0.55 + P.paspor * 0.5, j !== 'suaka');
    add(T.pilih >= 0.65 ? `${COUNTRIES[to].name} sangat selektif` : `${COUNTRIES[to].name} cukup terbuka`, 1.15 - T.pilih * 0.5);
    add('Izin keluar negaramu berliku', 0.8, A.keluar === 1 && s.country === s.paspor);
  }
  if (j === 'kerja' || j === 'kuliah') { add(s.stats.smarts >= 60 ? 'Kecerdasanmu meyakinkan' : 'Nilai tesmu kurang', clamp(0.7 + s.stats.smarts / 170, 0.7, 1.28)); add('Gelarmu diakui', 1.15, j === 'kerja' && s.edu.degrees.length > 0); add('Pengalaman panjang', 1.12, j === 'kerja' && s.jobYears >= 8); add('Usia di atas 50', 0.7, s.age > 50); add('Tabunganmu tipis', 0.75, s.cash < 12000 * dunia(s)); }
  if (j === 'ortu') { add('Orang tuamu menyayangimu', 1.15, ortu(s).some(p => p.close >= 75)); add('Hubungan dengan orang tua renggang', 0.5, ortu(s).every(p => p.close < 45)); }
  else { add('Punya catatan kriminal', s.crime.record.length > 1 ? 0.25 : 0.5, s.crime.record.length > 0 && j !== 'bebas'); add('Polisi sedang mengincarmu', 0.6, s.crime.heat > 35); add('Utangmu besar', 0.8, s.loan > 20000); add('Penyakit berat', 0.8, berat && j !== 'suaka'); add('Wajib militer belum selesai', 0.3, belumWamil(s)); }
  add('Bahayamu nyata dan tercatat', 1.25, j === 'suaka'); add('Jalan keluar terputus konflik', 0.6, j === 'suaka'); add('Konflik mempersulit dokumen', 0.6, sit === 'konflik' && j === 'keluarga'); add('Krisis: pemohon visa membeludak', 0.75, sit === 'krisis' && j !== 'bebas'); add('Kamu pendatang tanpa dokumen', 0.5, !!s.flags.tanpaDokumen); add('Membawa keluarga', 0.92, bawa && rombongan(s).length > 0);
  return f;
}
export const peluang = (s: Life, to: string, j: Jalur, bawa = false) => (halangan(s, to, j, bawa) ? 0 : j === 'pulang' ? 1 : clamp(faktor(s, to, j, bawa).reduce((a, f) => a * f.x, JALUR[j].dasar), 0.02, 0.97));
/** Jalur resmi terbaik ke satu tujuan, untuk daftar negara. */
export const terbaik = (s: Life, to: string) => Math.max(0, ...(Object.keys(JALUR) as Jalur[]).filter(j => j !== 'gelap').map(j => peluang(s, to, j)));

/** Pindah begitu saja; aturan perbatasan sudah diperiksa pemanggilnya. */
export function pindahKe(s: Life, to: string, x: { bawa?: boolean; gelap?: boolean } = {}) {
  const anak = s.age < 18, ikut = x.bawa ? rombongan(s) : [], dari = s.country; s.country = to; tukarHarta(s, dari, to); s.city = pick(s, COUNTRIES[to].cities); tutupKerja(s, 'Pindah negara'); s.situasi = null; s.tiba = s.age; delete s.cooldown.rayakan;
  if (!anak) s.edu.stage = 'none'; if (to === s.paspor || !x.gelap) delete s.flags.tanpaDokumen; else s.flags.tanpaDokumen = s.age;
  if (s.crime.fugitive) s.crime.heat = clamp(s.crime.heat - 45);
  for (const p of s.people) if (p.alive && !ikut.includes(p) && !(anak && ['ayah', 'ibu', 'saudara'].includes(p.kind))) p.close = clamp(p.close - (['pasangan', 'tunangan', 'anak'].includes(p.kind) ? 14 : 8));
  apply(s, { stress: 8 }); bump(s, 'pindah');
}
export function berangkat(s: Life, to: string, j: Jalur, bawa = false) {
  if (halangan(s, to, j, bawa)) return; use(s, 'imigrasi');
  return act(s, j === 'gelap' ? 'hukum' : 'umum', undefined, (): { t: string; tone: Tone; quiet?: boolean } => {
    const p = peluang(s, to, j, bawa), biaya = ongkos(s, j, bawa), N = COUNTRIES[to].name, dari = s.country, tutup = tertutup(s); const ok = chance(s, p);
    if (ok) {
      s.cash -= biaya; if (j === 'ortu') ortu(s).forEach(o => { o.money = Math.round(o.money * 0.7); });
      const palsu = s.crime.fugitive; pindahKe(s, to, { bawa, gelap: j === 'gelap' });
      if (j === 'suaka' || tutup) s.flags.pengungsi = s.age; if (dari === 'kp' && to === 'kr') delete s.flags.tanpaDokumen; // Seoul menerima pelarian dari utara
      const cara = j === 'gelap' ? (tutup ? 'Semalaman kamu menahan napas di sungai yang dingin, lalu berbulan-bulan bersembunyi. ' : palsu ? 'Paspor palsumu lolos. ' : 'Setelah berminggu-minggu di truk dan perahu, kamu tiba. ') : j === 'suaka' ? 'Petugas membaca kisahmu dua kali, lalu mengecap berkasnya. ' : j === 'pulang' ? 'Petugas imigrasi tersenyum: "Selamat datang di rumah." ' : j === 'ortu' ? 'Orang tuamu menjual perabot, dan kamu memilih satu mainan untuk dibawa. ' : j === 'negara' ? 'Namamu ada di daftar. Seluruh kantor menunduk saat kamu berangkat. ' : 'Visamu disetujui! ';
      return { t: `${cara}Kamu kini tinggal di ${s.city}, ${N}. "${lore(s).sapaan}" adalah kata pertama yang menyambutmu.${s.age >= 18 ? ` Setelah ditukar, uangmu menjadi ${money(s, s.cash)}.` : ''}`, tone: 'big' };
    }
    if (j !== 'gelap') { s.cash -= biaya * (j === 'investor' ? 0.05 : 0.35); apply(s, { happiness: -6, stress: 5 }); return { t: j === 'ortu' ? 'Orang tuamu berunding semalaman, lalu memutuskan tetap tinggal tahun ini.' : j === 'negara' ? 'Nama orang lain yang dipilih. Kamu belajar untuk tidak bertanya.' : `${j === 'suaka' ? 'Permohonan suakamu' : 'Visamu'} ke ${N} ditolak. Kamu bisa mencoba lagi tahun depan.`, tone: 'bad' }; }
    s.cash -= biaya;
    if (tutup || chance(s, 0.25)) { apply(s, { health: -10 }); arrest(s, 'Menyeberang perbatasan tanpa izin', tutup ? 7 : 2); return { t: `Lampu sorot menemukanmu sebelum garis perbatasan ${COUNTRIES[dari].name}.`, tone: 'bad', quiet: true }; }
    if (chance(s, 0.5)) { apply(s, { happiness: -10, stress: 10 }); return { t: 'Penyelundupnya menghilang bersama uangmu. Dermaga itu kosong.', tone: 'bad' }; }
    apply(s, { health: -int(s, 10, 24), stress: 14 }); return { t: 'Perahunya terbalik. Nelayan menarikmu dari air, dan kamu kembali ke titik awal.', tone: 'bad' };
  });
}
export const lamaTinggal = (s: Life) => s.age - s.tiba;
export function halanganWarga(s: Life): string | undefined { if (s.age < 18) return 'Mulai usia 18'; if (lamaTinggal(s) < 5) return `Tinggal ${5 - lamaTinggal(s)} tahun lagi`; if (s.crime.fugitive || s.crime.record.some(r => r.year > s.year - 5)) return 'Catatan hukummu masih baru'; return s.cash < 800 ? `Butuh ${money(s, 800)}` : undefined; }
export const peluangWarga = (s: Life) => clamp(0.95 - BATAS[s.country].pilih * 0.5 + (partner(s)?.kind === 'pasangan' ? 0.1 : 0) + (s.job ? 0.12 : 0) + Math.min(0.2, lamaTinggal(s) * 0.01) - (s.flags.tanpaDokumen ? 0.35 : 0) + (s.flags.pengungsi ? 0.15 : 0) + (s.paspor === 'kp' && s.country === 'kr' ? 0.5 : 0), 0.05, 0.97);
export function jadiWarga(s: Life) {
  use(s, 'warga'); return act(s, 'umum', undefined, () => { s.cash -= 800; if (!chance(s, peluangWarga(s))) { apply(s, { happiness: -4, stress: 4 }); return { t: 'Permohonan kewarganegaraanmu belum dikabulkan.', tone: 'bad' as const }; } s.paspor = s.country; delete s.flags.tanpaDokumen; bump(s, 'warga'); apply(s, { happiness: 12, stress: -8 }); return { t: `Kamu mengucap sumpah dan resmi menjadi warga ${COUNTRIES[s.country].name}. Paspor barumu masih berbau tinta.`, tone: 'big' as const }; });
}
export function jalaniWamil(s: Life) {
  use(s, 'wamil'); return act(s, 'umum', undefined, () => { s.flags.wamil = s.age; tutupKerja(s, 'Wajib militer'); apply(s, { health: 6, stress: 9, happiness: -4 }); return { t: 'Rambutmu dicukur habis, sepatumu kebesaran, dan kamu hafal suara peluit pagi. Surat tanda selesai dinas kini di tanganmu.', tone: 'big' as const }; });
}
/** Keadaan negara dan status pendatang berubah tiap tahun. */
export function imigrasiYear(s: Life) {
  const B = BATAS[s.country];
  if (s.situasi) {
    const j = s.situasi.jenis; if (j === 'konflik') apply(s, { happiness: -5, stress: 9, health: -int(s, 0, 4) }); else if (j === 'krisis') apply(s, { stress: 5, cash: s.age >= 18 ? -Math.min(3000, s.cash * 0.06) : 0 }); else apply(s, { happiness: -3, stress: 4 });
    if (--s.situasi.sisa <= 0) { log(s, 'umum', SITUASI[j].usai, 'good'); s.situasi = null; }
  } else {
    const j = chance(s, B.rawan) ? 'konflik' as const : chance(s, 0.006 + B.rawan * 0.6) ? 'krisis' as const : chance(s, 0.005) ? 'wabah' as const : null;
    if (j) { s.situasi = { jenis: j, sisa: j === 'konflik' ? int(s, 2, 5) : int(s, 1, 3) }; log(s, 'umum', SITUASI[j].mulai, 'bad'); }
  }
  if (s.flags.tanpaDokumen && !s.crime.prison && s.country !== s.paspor && chance(s, s.flags.pengungsi ? 0.02 : 0.07)) {
    const to = s.paspor; pindahKe(s, to); s.count.pindah--; delete s.flags.pengungsi; log(s, 'hukum', `Petugas memeriksa dokumenmu. Kamu dideportasi ke ${COUNTRIES[to].name}.`, 'bad'); apply(s, { happiness: -12 }); if (BATAS[to].keluar === 3) arrest(s, 'Meninggalkan negara tanpa izin', 6);
  }
}
