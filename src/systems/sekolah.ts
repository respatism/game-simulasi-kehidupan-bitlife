import type { Life } from '../core/types';
import { KULIAH } from '../data/ekonomi';
import { MAJORS } from '../data/careers';
import { GURU_SIFAT, JABATAN_KLUB, KLUB, KUIS, KURSUS, MAPEL, MAPEL_JURUSAN, SEKOLAH } from '../data/karier';
import { act, apply, bump, has, log } from '../core/effects';
import { chance, clamp, gauss, int, pick, sample, use } from '../core/util';
import { addPerson } from './people';
import { loreToken } from '../data/lore';
import { tokohBaru } from './riwayat';

const STAGE = { none: 'Tidak bersekolah', sd: 'SD', smp: 'SMP', sma: 'SMA', kuliah: 'Universitas (S1)', s2: 'Pascasarjana (S2)', vokasi: 'Vokasi (D3)', paketc: 'Paket C' };
/** Nama jenjang sekolah menurut negara tempat tinggal. */
export const stageName = (s: Life, k: keyof typeof STAGE = s.edu.stage) => k === 'paketc' && s.country !== 'id' ? 'ujian kesetaraan' : loreToken(s, k) ?? STAGE[k];
export const inSchool = (s: Life) => s.edu.stage !== 'none';
export const higher = (s: Life) => ['kuliah', 's2', 'vokasi'].includes(s.edu.stage);
export const wajib = (s: Life) => ['sd', 'smp', 'sma'].includes(s.edu.stage);
/** Jatah kegiatan sekolah per tahun, dipakai bersama semua pilihan. */
export const WAKTU = 4;
const waktu = (s: Life, id: string) => { use(s, 'waktu'); use(s, id); };
export const tuition = (s: Life, lvl: 'kuliah' | 's2' | 'vokasi', m: string) => Math.round(3800 * MAJORS[m].cost * { kuliah: 1, s2: 1.6, vokasi: 0.6 }[lvl] * (KULIAH[s.country] ?? 1));
/** Skor seleksi tanpa unsur keberuntungan. */
export const skorSeleksi = (s: Life, major: string) => s.stats.smarts * 0.65 + s.edu.grades * 0.35 + ((s.edu.mapel[MAPEL_JURUSAN[major]] ?? 50) - 50) * 0.14 + (s.flags.rekom ? 6 : 0);
export const batasSeleksi = (lvl: 'kuliah' | 's2' | 'vokasi', major: string) => MAJORS[major].min + (lvl === 's2' ? 8 : lvl === 'vokasi' ? -18 : 0);
/** Kelebihan skor yang dibutuhkan untuk beasiswa; prestasi lomba menguranginya. */
export const syaratBeasiswa = (s: Life) => 18 - Math.min(9, s.edu.prestasi.length * 3);
export function enroll(s: Life, lvl: 'kuliah' | 's2' | 'vokasi', major: string, pay: 'self' | 'loan' | 'parents' | 'scholar') {
  use(s, 'daftar');
  return act(s, 'karier', undefined, () => {
    const need = batasSeleksi(lvl, major), score = skorSeleksi(s, major) + gauss(s) * 6;
    if (score < need) { apply(s, { happiness: -6 }); return { t: `Kamu tidak lolos seleksi ${MAJORS[major].name}.`, tone: 'bad' as const }; }
    if (pay === 'scholar' && score < need + syaratBeasiswa(s)) { apply(s, { happiness: -3 }); return { t: 'Permohonan beasiswamu ditolak. Coba cara bayar lain tahun depan.', tone: 'bad' as const }; }
    if (pay === 'parents') { const p = s.people.filter(q => q.alive && (q.kind === 'ayah' || q.kind === 'ibu')); const c = tuition(s, lvl, major) * 3; const rich = p.find(q => q.money > c && q.close > 45); if (!rich) return { t: 'Orang tuamu tidak sanggup membiayai kuliah ini.', tone: 'bad' as const }; rich.money -= c; }
    Object.assign(s.edu, { stage: lvl, yearsLeft: { kuliah: 4, s2: 2, vokasi: 3 }[lvl], grades: 65, popular: 45, major, pay, club: undefined, klubLv: 0, skripsi: 0, magang: 0, organ: 0 }); delete s.flags.rekom; guruBaru(s);
    apply(s, { happiness: 8 }); return { t: `Kamu diterima di ${stageName(s, lvl)}, jurusan ${MAJORS[major].name}${pay === 'scholar' ? ' dengan beasiswa penuh' : ''}.`, tone: 'big' as const };
  });
}
export function guruBaru(s: Life) { s.edu.guru = { ...tokohBaru(s, 27, 60), dekat: int(s, 35, 55), mapel: higher(s) ? MAPEL_JURUSAN[s.edu.major!] ?? 0 : int(s, 0, 3), sifat: int(s, 0, GURU_SIFAT.length - 1) }; }
export const sapaanGuru = (s: Life) => (higher(s) ? 'Dosen' : 'Guru');
/** Peringkat di kelas berisi 32 orang, menurut nilai rata-rata. */
export const peringkat = (s: Life) => Math.max(1, Math.min(32, Math.round(33 - clamp((s.edu.grades - 25) / 72, 0, 1) * 32)));
export function study(s: Life, i = 0) {
  waktu(s, 'belajar:' + i); const e = s.edu;
  return act(s, null, undefined, () => {
    const pintar = s.talent === 'sains' && i === 0 || s.talent === 'bicara' && i === 1 || ['musik', 'akting'].includes(s.talent) && i === 2 || s.talent === 'olahraga' && i === 3 || has(s, 'kutubuku') && i < 2; const naik = int(s, 7, 12) * (pintar ? 1.4 : 1) * (1.25 - e.mapel[i] / 200);
    e.mapel[i] = clamp(e.mapel[i] + naik); apply(s, { grades: int(s, 4, 8), smarts: i < 2 ? int(s, 1, 2) * (pintar ? 2 : 1) : chance(s, 0.4) ? 1 : 0, health: i === 3 ? 2 : 0, skill: i === 2 ? 1 : 0, stress: i > 1 ? 2 : 5, happiness: i > 1 ? 1 : -1 });
    if (e.guru?.mapel === i) e.guru.dekat = clamp(e.guru.dekat + 3);
    return { t: `${pick(s, [['Soal yang kemarin mustahil kini terasa masuk akal.', 'Kamu belajar sampai lampu tetangga padam satu per satu.', 'Percobaanmu berbusa persis seperti di buku.'], ['Tulisanmu dibacakan di depan kelas.', 'Kamu hafal satu halaman penuh, termasuk nomor halamannya.', 'Kata-kata sulit itu akhirnya jinak.'], ['Jarimu penuh cat dan kamu tidak keberatan.', 'Nada yang meleset itu akhirnya kena.', 'Gambarmu ditempel di dinding kelas.'], ['Kamu berlari satu putaran lebih banyak dari yang diminta.', 'Keringatmu menetes, catatan waktumu membaik.', 'Lemparanmu akhirnya masuk.']][i])} ${MAPEL[i]} +${Math.round(naik)}.`, tone: 'good' as const };
  });
}
export function skip(s: Life) { waktu(s, 'bolos'); return act(s, null, undefined, () => { apply(s, { grades: -int(s, 5, 11), happiness: 6, stress: -7, popular: 4 }); return chance(s, 0.3) ? (apply(s, { family: -5 }), { t: 'Kamu bolos, dan sekolah menelepon ke rumah.', tone: 'bad' as const }) : 'Kamu bolos seharian dan tidak ketahuan.'; }); }
export function nongkrong(s: Life) {
  waktu(s, 'nongkrong'); return act(s, null, undefined, () => {
    apply(s, { popular: int(s, 4, 9), happiness: 5, stress: -6, grades: -1 }); if (s.people.filter(p => p.alive && p.kind === 'teman').length < 8 && chance(s, 0.35)) { const t = addPerson(s, 'teman', { age: s.age, close: int(s, 48, 66) }); return { t: `Kamu duduk di sebelah ${t.name.split(' ')[0]} saat makan siang. Sejak itu kalian selalu bersama.`, tone: 'good' as const }; }
    return pick(s, ['Kalian tertawa sampai bel berbunyi dua kali.', 'Obrolan di tangga sekolah itu lebih seru dari pelajarannya.', 'Kamu kini tahu semua nama panggilan di kelas.']);
  });
}
export function dekatiGuru(s: Life) {
  waktu(s, 'guru'); const g = s.edu.guru!; return act(s, null, undefined, () => {
    g.dekat = clamp(g.dekat + int(s, 9, 16)); s.edu.mapel[g.mapel] = clamp(s.edu.mapel[g.mapel] + 3); apply(s, { grades: 2 }); const n = g.name.split(' ')[0];
    return { t: pick(s, [`${n} menjelaskan ulang dengan contoh gorengan. Kamu langsung paham.`, `Kamu membantu membawakan buku ${n}, lalu diajak mengobrol soal cita-cita.`, `${n} meminjamkan buku lamanya yang penuh coretan.`]), tone: 'good' as const };
  });
}
export function mintaRekom(s: Life) { use(s, 'rekom'); const g = s.edu.guru!; return act(s, 'karier', undefined, () => { s.flags.rekom = s.age; g.dekat = clamp(g.dekat - 8); return { t: `${g.name} menulis surat rekomendasi dua halaman untukmu. Seleksi kampusmu jadi lebih mudah.`, tone: 'good' as const }; }); }
export function kuis(s: Life) {
  use(s, 'kuis'); const l = { sd: 1, smp: 2, sma: 3 }[s.edu.stage as 'sd'] ?? (higher(s) ? 4 : 3); const ada = KUIS.filter(k => k.l === l), baru = ada.filter(k => !s.count['kuis:' + KUIS.indexOf(k)]); const k = pick(s, baru.length ? baru : ada); bump(s, 'kuis:' + KUIS.indexOf(k));
  const a = sample(s, [k.a, k.b, k.c], 3); s.pending.push({ id: 'kuis', vars: { soal: k.q, a: a[0], b: a[1], c: a[2], benar: k.a, bonus: a.indexOf(k.a) + 1 } });
}
export const jabatanKlub = (s: Life) => JABATAN_KLUB.reduce((a, [n, t]) => (s.edu.klubLv >= n ? t : a), 'Anggota baru' as string);
export function joinClub(s: Life, c: string) { use(s, 'klub'); return act(s, 'karier', undefined, () => { s.edu.club = c; s.edu.klubLv = Math.round(s.edu.klubLv * 0.25); apply(s, { popular: 8, happiness: 5 }); return { t: `Kamu bergabung dengan ekskul ${c}.`, tone: 'good' as const }; }); }
export function latihanKlub(s: Life) {
  waktu(s, 'latihan-klub'); const k = KLUB[s.edu.club!]; return act(s, null, undefined, () => {
    const dulu = jabatanKlub(s); s.edu.klubLv = clamp(s.edu.klubLv + int(s, 11, 19) * (k?.talent && k.talent === s.talent ? 1.4 : 1)); if (k) { s.edu.mapel[k.mapel] = clamp(s.edu.mapel[k.mapel] + 3); apply(s, { [k.fx]: 2 }); } apply(s, { happiness: 3, popular: 2, stress: 2 });
    const kini = jabatanKlub(s); if (kini !== dulu) { log(s, 'karier', `Kamu kini ${kini.toLowerCase()} ekskul ${s.edu.club}.`, 'good'); return { t: `Latihanmu membuahkan hasil. Kamu kini ${kini.toLowerCase()}.`, tone: 'good' as const }; }
    return pick(s, ['Latihan molor satu jam dan tak ada yang mengeluh.', 'Kamu menguasai bagian yang selama ini kamu hindari.', 'Pelatihmu mengangguk. Itu pujian tertingginya.']);
  });
}
export const peluangLomba = (s: Life) => { const k = KLUB[s.edu.club!]; return clamp(0.08 + s.edu.klubLv / 140 + ((k ? s.edu.mapel[k.mapel] : 50) - 50) / 250 + (k?.talent && k.talent === s.talent ? 0.15 : 0), 0.03, 0.92); };
export function ikutLomba(s: Life) {
  waktu(s, 'lomba'); const n = KLUB[s.edu.club!]?.lomba ?? 'Lomba antarsekolah'; return act(s, 'karier', undefined, () => {
    if (!chance(s, peluangLomba(s))) { s.edu.klubLv = clamp(s.edu.klubLv + 4); apply(s, { happiness: -4, stress: 3 }); return { t: `${n}: kalian pulang tanpa piala, tapi dengan lagu baru untuk dinyanyikan di bus.` }; }
    const j = chance(s, s.edu.klubLv / 170) ? 1 : chance(s, 0.5) ? 2 : 3; s.edu.prestasi.push({ t: `Juara ${j} ${n}`, year: s.year }); bump(s, 'lomba'); apply(s, { happiness: 12, popular: 14 - j * 3, family: 5, cash: [0, 900, 500, 250][j] }); return { t: `Juara ${j} ${n}! Namamu disebut saat upacara.`, tone: 'big' as const };
  });
}
export const KERJA_SAMBILAN = ['Jaga kasir toko buku', 'Mencuci piring di restoran', 'Mengajar adik kelas'];
export function sambilan(s: Life) { waktu(s, 'sambilan'); return act(s, null, undefined, () => { const k = pick(s, KERJA_SAMBILAN); apply(s, { cash: int(s, 900, 1700), stress: 5, grades: -2 }); bump(s, 'sambilan'); return { t: `${k}: kakimu pegal, dompetmu lega.`, tone: 'good' as const }; }); }
export function pindahSekolah(s: Life, k: Life['edu']['sekolah'], bebas = false) { use(s, 'pindah-sekolah'); return act(s, 'karier', undefined, () => { s.edu.sekolah = k; if (!bebas) apply(s, { cash: -SEKOLAH[k].biaya }); apply(s, { popular: -12, stress: 4 }); guruBaru(s); return { t: `Kamu pindah ke ${SEKOLAH[k].nama.toLowerCase()}. Semua wajah baru, termasuk penjaga kantinnya.` }; }); }
/* kuliah */
export function skripsi(s: Life) { waktu(s, 'skripsi'); return act(s, null, undefined, () => { const n = Math.round(int(s, 20, 30) + s.stats.smarts * 0.1 + (s.edu.guru?.dekat ?? 50) * 0.06); s.edu.skripsi = clamp(s.edu.skripsi + n); apply(s, { stress: 7, smarts: 1 }); return { t: pick(s, [`Bab tiga akhirnya selesai. Pembimbingmu menulis "bagus", dengan tanda tanya.`, `Revisi ketujuh. Nama berkasnya kini "final_beneran_fix".`, `Datamu akhirnya masuk akal pukul dua pagi.`]) + ` Tugas akhir +${n}%.`, tone: 'good' as const }; }); }
export function magang(s: Life) { waktu(s, 'magang'); return act(s, 'karier', undefined, () => { s.edu.magang++; apply(s, { cash: int(s, 900, 1900), stress: 6, smarts: 1, grades: -1 }); return { t: `Kamu magang satu musim di bidang ${MAJORS[s.edu.major!].name}. Mesin fotokopi kini patuh kepadamu.`, tone: 'good' as const }; }); }
export function organisasi(s: Life) { waktu(s, 'organisasi'); return act(s, null, undefined, () => { const o = ++s.edu.organ; apply(s, { popular: 9, stress: 4, grades: -2, happiness: 3 }); if (o === 3) { s.edu.prestasi.push({ t: 'Ketua organisasi mahasiswa', year: s.year }); return { t: 'Rapat berakhir pukul sebelas malam. Mereka memilihmu sebagai ketua.', tone: 'big' as const }; } return pick(s, ['Rapat tiga jam, keputusannya: rapat lagi.', 'Acaranya ramai, kuitansinya hilang satu.']); }); }
export function pertukaran(s: Life) { waktu(s, 'pertukaran'); return act(s, 'karier', undefined, () => { s.flags.pertukaran = s.age; apply(s, { cash: -1800, happiness: 13, smarts: 3, stress: -6 }); s.edu.prestasi.push({ t: 'Pertukaran pelajar', year: s.year }); const t = addPerson(s, 'teman', { age: s.age + int(s, -1, 2), close: 66 }); return { t: `Satu semester di negeri orang. Kamu pulang dengan logat aneh dan sahabat baru bernama ${t.name.split(' ')[0]}.`, tone: 'big' as const }; }); }
export function dropout(s: Life) { return act(s, 'karier', undefined, () => { const n = stageName(s); s.edu.stage = 'none'; s.edu.yearsLeft = 0; s.edu.dropped = true; apply(s, { family: -12, stress: -8 }); return { t: `Kamu berhenti dari ${n}.`, tone: 'bad' as const }; }); }
export function paketC(s: Life) { use(s, 'daftar'); return act(s, 'karier', undefined, () => { s.edu.stage = 'paketc'; s.edu.yearsLeft = 1; apply(s, { cash: -200 }); return `Kamu mendaftar ${stageName(s, 'paketc')}.`; }); }
/* kursus dewasa */
export const peluangKursus = (s: Life, k: string) => clamp(0.5 + s.stats[KURSUS[k].stat] / 190, 0.3, 0.97);
export function ambilKursus(s: Life, k: string) {
  use(s, 'kursus'); const d = KURSUS[k]; return act(s, 'karier', undefined, () => { apply(s, { cash: -d.biaya, stress: 3 }); if (!chance(s, peluangKursus(s, k))) { apply(s, { happiness: -3 }); return { t: `Kamu belum lulus ujian kursus ${d.nama}.`, tone: 'bad' as const }; } s.edu.sertifikat[k] = s.year; bump(s, 'kursus'); apply(s, { smarts: 2, happiness: 5 }); return { t: `Kamu lulus kursus ${d.nama} dan mendapat sertifikatnya.`, tone: 'good' as const }; });
}
export const punyaSert = (s: Life, jenis: 'jalur' | 'lepas' | 'usaha', id: string) => Object.keys(s.edu.sertifikat).filter(k => KURSUS[k]?.[jenis].includes(id)).length;

const masuk = (s: Life, k: 'sd' | 'smp' | 'sma', n: number) => { Object.assign(s.edu, { stage: k, yearsLeft: n, club: undefined, klubLv: 0 }); guruBaru(s); };
export function eduYear(s: Life): [string, number][] {
  const e = s.edu; const L: [string, number][] = []; const jail = s.crime.prison;
  if (s.age === 6 && !jail) { e.grades = clamp(s.stats.smarts + 10); e.mapel = [0, 1, 2, 3].map(i => clamp(50 + (i < 2 ? (s.stats.smarts - 50) * 0.4 : i === 3 ? (s.stats.health - 70) * 0.5 : 0) + gauss(s) * 11)); masuk(s, 'sd', 6); log(s, 'karier', `Hari pertama masuk ${stageName(s, 'sd')}. Tasmu lebih besar daripada punggungmu.`); return L; }
  if (e.stage === 'none') return L;
  if (jail) { e.stage = 'none'; e.dropped = true; return L; }
  const S = wajib(s) ? SEKOLAH[e.sekolah] : SEKOLAH.negeri;
  e.grades = clamp(e.grades + (s.stats.smarts - e.grades) * 0.25 + gauss(s) * 4 - s.stress * 0.03 + S.nilai); e.popular = clamp(e.popular + (s.stats.looks - 50) * 0.05 + gauss(s) * 3); e.mapel = e.mapel.map(v => clamp(v + (e.grades - v) * 0.06 + gauss(s) * 2));
  apply(s, { smarts: (e.grades > 55 ? 1 : 0) + (wajib(s) && e.sekolah === 'unggulan' && chance(s, 0.5) ? 1 : 0), stress: S.stres, happiness: e.sekolah === 'alam' && wajib(s) ? 2 : 0 }); if (e.club) e.klubLv = clamp(e.klubLv + 3);
  if (wajib(s) && peringkat(s) === 1 && !e.prestasi.some(p => p.year >= s.year - 3 && p.t.startsWith('Peringkat'))) { e.prestasi.push({ t: `Peringkat pertama ${stageName(s)}`, year: s.year }); log(s, 'karier', 'Kamu peringkat pertama di kelas. Rapormu dipajang di kulkas.', 'good'); apply(s, { happiness: 5, family: 4 }); }
  if (higher(s) && e.major) {
    const c = tuition(s, e.stage as 'kuliah', e.major); if (e.pay === 'self') L.push(['Uang kuliah', -c]); else if (e.pay === 'loan') s.studentLoan += c;
    if (e.pay === 'scholar' && e.grades < 50) { e.pay = 'loan'; log(s, 'karier', 'Beasiswamu dicabut karena nilaimu turun. Sisanya memakai pinjaman kuliah.', 'bad'); }
    if (e.stage !== 'vokasi' && e.yearsLeft <= 2) e.skripsi = clamp(e.skripsi + 32 + s.stats.smarts * 0.35);
  }
  if (--e.yearsLeft > 0) return L;
  if (e.grades < 28 && higher(s)) { e.yearsLeft = 1; log(s, 'karier', 'Nilaimu terlalu rendah, kelulusanmu ditunda setahun.', 'bad'); apply(s, { happiness: -8 }); return L; }
  if ((e.stage === 'kuliah' || e.stage === 's2') && e.skripsi < 100) { e.yearsLeft = 1; log(s, 'karier', `Tugas akhirmu baru ${Math.round(e.skripsi)}%. Wisudamu mundur setahun.`, 'bad'); apply(s, { happiness: -6, stress: 6 }); return L; }
  const st = e.stage; e.stage = 'none';
  if (st === 'sd') { masuk(s, 'smp', 3); log(s, 'karier', `Lulus ${stageName(s, 'sd')}, sekarang murid ${stageName(s, 'smp')}.`); }
  else if (st === 'smp') { masuk(s, 'sma', 3); log(s, 'karier', `Lulus ${stageName(s, 'smp')}, sekarang murid ${stageName(s, 'sma')}.`); }
  else if (st === 'sma' || st === 'paketc') { e.hasSma = true; e.dropped = false; e.club = undefined; log(s, 'karier', `Kamu lulus ${stageName(s, st)} dengan nilai rata-rata ${Math.round(e.grades)}.`, 'good'); if (st === 'sma') s.pending.push({ id: 'lulus_sma', vars: {} }); }
  else { const lv = st === 'kuliah' ? 's1' : st === 's2' ? 's2' : 'd3', pujian = e.grades >= 84; e.degrees.push({ level: lv, major: e.major!, ...(pujian && { pujian }) }); apply(s, { happiness: 12, smarts: 4 }); bump(s, 'gelar'); log(s, 'karier', `Wisuda! Kamu meraih gelar ${lv.toUpperCase()} ${MAJORS[e.major!].name}${pujian ? ' dengan pujian' : ''}.`, 'big'); }
  return L;
}
