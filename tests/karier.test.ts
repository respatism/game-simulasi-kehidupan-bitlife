import { describe, expect, it } from 'vitest';
import { tukarUang } from '../src/data/ekonomi';
import { conformLife } from '../src/core/save';
import { ageUp, resolve, viewEvent } from '../src/core/engine';
import { BUSINESSES, FREELANCE, MAJORS, TRACKS } from '../src/data/careers';
import { KLUB, KUIS, KURSUS, MAPEL_JURUSAN, PESANAN, PRODUK, PROYEK, arus } from '../src/data/karier';
import * as C from '../src/systems/career';
import * as F from '../src/systems/fame';
import { breakdown, tukarHarta } from '../src/systems/finance';
import type { Life } from '../src/core/types';
import { drain, invariants, mk } from './bot';
const dewasa = (n: number, id = 'id') => { const s = mk(n, id); s.age = 30; s.year += 30; s.cash = 1e6; s.edu.hasSma = true; return s; };
const pelajar = (n: number) => { const s = mk(n, 'id'); while (s.age < 13) { ageUp(s); drain(s); if (!s.alive) return pelajar(n + 100); } return s; };
const maju = (s: Life) => { s.pending = []; s.used = {}; };
describe('karier', () => {
  it('data lengkap untuk semua jalur, jasa, usaha, dan kuis', () => {
    for (const t of TRACKS) { expect(PROYEK[t.id], t.id).toHaveLength(4); for (const p of PROYEK[t.id]) { expect(t.kpis[p.kpi], t.id).toBeTruthy(); expect(p.nama && p.ya && p.tidak, t.id + p.nama).toBeTruthy(); } }
    for (const k of Object.keys(FREELANCE)) expect(PESANAN[k]?.length, k).toBeGreaterThan(3); for (const k of Object.keys(BUSINESSES)) expect(PRODUK[k]?.length, k).toBeGreaterThan(2); for (const k of Object.keys(MAJORS)) expect(MAPEL_JURUSAN[k], k).toBeGreaterThanOrEqual(0);
    for (const q of KUIS) expect(new Set([q.a, q.b, q.c]).size, q.q).toBe(3); expect(new Set(KUIS.map(q => q.q)).size).toBe(KUIS.length);
    for (const [k, d] of Object.entries(KURSUS)) { for (const x of d.jalur) expect(TRACKS.some(t => t.id === x), k + x).toBe(true); for (const x of d.lepas) expect(FREELANCE[x], k + x).toBeTruthy(); for (const x of d.usaha) expect(BUSINESSES[x], k + x).toBeTruthy(); }
  });
  it('kuis: hanya jawaban benar yang menaikkan nilai', () => {
    for (let n = 1; n < 9; n++) for (let c = 0; c < 3; c++) { const s = pelajar(n); maju(s); C.kuis(s); const v = viewEvent(s)!, b = s.pending[0].vars!, l = v.choices[c].label; expect(resolve(s, c)!.text.startsWith('Benar!')).toBe(l === b.benar); }
  });
  it('sekolah: belajar, guru, ekskul, lomba, pindah', () => {
    const s = pelajar(3); maju(s); expect(s.edu.guru).toBeTruthy(); const m = s.edu.mapel[2]; C.study(s, 2); expect(s.edu.mapel[2]).toBeGreaterThan(m); expect(s.used.waktu).toBe(1);
    const d = s.edu.guru!.dekat; C.dekatiGuru(s); expect(s.edu.guru!.dekat).toBeGreaterThan(d); C.joinClub(s, Object.keys(KLUB)[0]); s.edu.klubLv = 95; for (let i = 0; i < 12; i++) C.ikutLomba(s); expect(s.edu.prestasi.length).toBeGreaterThan(0); C.pindahSekolah(s, 'alam', true); expect(s.edu.sekolah).toBe('alam'); invariants(s);
  });
  it('kuliah selesai dengan tugas akhir, tanpa usaha khusus sekalipun', () => {
    let lulus = 0; for (let n = 1; n <= 20; n++) { const s = dewasa(n); s.age = 18; s.stats.smarts = 75; s.edu.grades = 80; for (let i = 0; i < 9 && s.alive && !s.edu.degrees.length; i++) { if (!C.inSchool(s)) C.enroll(s, 'kuliah', 'bisnis', 'loan'); ageUp(s); drain(s); } lulus += s.edu.degrees.length ? 1 : 0; } expect(lulus).toBeGreaterThan(15);
  });
  it('kantor: proyek, rekan, tawaran, keunggulan, dan riwayat', () => {
    for (const t of TRACKS) for (let i = 0; i < 4; i++) { const s = dewasa(i + 2); C.hire(s, t.id, 'PT Uji'); expect(s.job!.rekan).toHaveLength(3); C.jalankanProyek(s, i); expect(s.job!.proyek.ok + s.job!.proyek.gagal).toBe(1); const p = [0, 1, 2, 3].map(k => C.peluangProyek(s, k)); expect(p[0]).toBeGreaterThan(p[3]); invariants(s); }
    const s = dewasa(5); C.hire(s, 'kantor', 'PT Uji'); const g = s.job!.salary; C.tawari(s); expect(s.job!.tawaran!.company).not.toBe('PT Uji'); C.jawabTawaran(s, 'terima'); expect(s.job!.salary).toBeGreaterThan(g); expect(s.riwayat).toHaveLength(1);
    s.job!.rekan[0].dekat = 90; const n = s.people.length; C.rekanAksi(s, 0, 'teman'); expect(s.people.length).toBe(n + 1); expect(s.people.at(-1)!.seed).toBe(s.job!.rekan[0].seed);
    expect(C.poinPerk(s)).toBe(0); s.count.promosi = 1; C.ambilPerk(s, 'cadangan', 'x'); C.ambilPerk(s, 'nego', 'x'); expect(s.perk).toEqual(['cadangan']); expect(C.fokusMax(s)).toBe(4); C.office(s, 'keluar'); expect(s.job).toBeNull(); expect(s.riwayat).toHaveLength(2);
  });
  it('usaha: saham, utang, cabang, dan ekonomi wajar', () => {
    const s = dewasa(7); C.startBiz(s, 'kopi'); const b = s.businesses[0]; b.value = 1e5; const punya = () => Object.values(breakdown(s)).reduce<number>((a, x) => a + (typeof x === 'number' ? x : 0), 0);
    const a = punya(); C.bizAct(s, b, 'pinjam'); expect(Math.abs(punya() - a)).toBeLessThan(Math.abs(a) * 0.2 + 1e5); b.age = 3; C.bizAct(s, b, 'investor'); expect(b.saham).toBe(80); b.quality = 80; C.bizAct(s, b, 'cabang'); expect(b.cabang).toBe(2); const v = C.hargaJual(b), c = s.cash; C.bizAct(s, b, 'jual'); expect(s.cash - c).toBeLessThan(v * 1.6 + 1); expect(s.businesses).toHaveLength(0);
    // pemilik yang rajin boleh kaya, tetapi uangnya tidak boleh meledak tanpa batas
    const akhir: number[] = []; for (let n = 1; n <= 40; n++) { const t = dewasa(n); t.cash = 5e4; C.startBiz(t, 'kopi'); for (let y = 0; y < 30; y++) { t.used = {}; for (const u of t.businesses) for (const k of ['mutu', 'iklan', 'produk', 'cabang'] as const) { const biaya = k === 'cabang' ? C.biayaCabang(u) : C.bizCost(u) * 1.5; if (t.cash > biaya * 2 && (k !== 'cabang' || u.quality >= 55 && u.cabang < 12 && u.age > 0) && (k !== 'produk' || u.produk.length < PRODUK[u.type].length)) C.bizAct(t, u, k); } for (const [, x] of C.bizYear(t)) t.cash = Math.max(0, t.cash + x); t.year++; } akhir.push(t.cash + t.businesses.reduce((x, u) => x + u.value, 0)); }
    akhir.sort((x, y) => x - y); console.log('pemilik kafe rajin 30 tahun p10/50/90:', akhir[4] | 0, akhir[20] | 0, akhir[36] | 0); expect(akhir[36]).toBeLessThan(6e7);
  });
  it('lepas: pesanan, alat tetap tersimpan, agensi', () => {
    for (const k of Object.keys(FREELANCE)) { const s = dewasa(4); C.startFreelance(s, k); const f = s.freelance!; expect(f.papan.length).toBeGreaterThan(0); const g = f.papan[0]; expect(C.mutuPesanan(s, g, true)).toBeGreaterThan(C.mutuPesanan(s, g, false)); C.kerjakan(s, g.id, true); expect(s.used.gig).toBe(2); expect(f.porto).toHaveLength(1); C.beliAlat(s); C.startFreelance(s, k === 'desain' ? 'tulis' : 'desain'); C.startFreelance(s, k); expect(s.freelance!.alat).toBe(1); }
    const s = dewasa(4); C.startFreelance(s, 'desain'); C.jadiAgensi(s); expect(s.businesses[0].type).toBe('agensi');
  });
  it('panggung: genre, ulasan, piala, saingan di semua jalur', () => {
    for (const p of Object.keys(F.PATHS) as (keyof typeof F.PATHS)[]) { const s = dewasa(6); F.choosePath(s, p as 'aktor'); Object.assign(s.fame, { fame: 70, skill: 95, image: 90, fans: 9e5 }); for (let y = 0; y < 12; y++) { s.used = {}; for (const w of F.WORKS[p]) F.doWork(s, w, { genre: F.genreJalur(s, p as 'aktor')[0], usaha: 2, judul: 'Judulku' }); F.fameYear(s); s.cash = 1e7; s.year++; } expect(s.fame.works.at(-1)!.title).toBe('Judulku'); expect(s.fame.works.at(-1)!.ulas).toHaveLength(3); expect(s.fame.piala.length).toBeGreaterThan(0); expect(s.fame.saing).toBeTruthy(); for (const k of ['sapa', 'kolab', 'sindir'] as const) F.saingan(s, k); invariants(s); }
  });
  it('simpanan lama dilengkapi dan tukar mata uang konsisten', () => {
    const s = dewasa(8); C.hire(s, 'kantor', 'PT Lama'); C.startBiz(s, 'kopi'); C.startFreelance(s, 'desain'); const o = JSON.parse(JSON.stringify(s)); for (const k of ['perk', 'riwayat']) delete o[k]; for (const k of ['gaya', 'bos', 'rekan', 'ritme', 'sehat', 'mulai', 'proyek', 'tawaran']) delete o.job[k]; for (const k of ['harga', 'upah', 'moral', 'cabang', 'saham', 'ipo', 'laba', 'produk', 'pesaing', 'mj', 'kabar']) delete o.businesses[0][k]; for (const k of ['tarif', 'alat', 'papan', 'langganan', 'porto']) delete o.freelance[k]; for (const k of ['mapel', 'guru', 'sekolah', 'klubLv', 'skripsi', 'magang', 'organ', 'prestasi', 'sertifikat']) delete o.edu[k]; for (const k of ['saing', 'piala', 'tren', 'genre']) delete o.fame[k];
    const l = conformLife(o); expect(l.job!.bossName).toBe(s.job!.bossName); expect(l.job!.rekan).toHaveLength(3); expect(l.businesses[0].saham).toBe(100); expect(l.freelance!.papan.length).toBeGreaterThan(0); expect(l.rng).toBe(s.rng); for (let i = 0; i < 20 && l.alive; i++) { ageUp(l); drain(l); invariants(l); }
    expect(conformLife(JSON.parse(JSON.stringify(s)))).toEqual(s); const p = s.freelance!.papan[0].bayar; tukarHarta(s, 'id', 'jp'); expect(s.freelance!.papan[0].bayar / p).toBeCloseTo(tukarUang('id', 'jp'), 5);
    for (let y = 2026; y < 2100; y++) { const a = arus({ ...s, year: y }, 'kopi'); expect(Math.abs(a)).toBeLessThanOrEqual(1); }
  });
});
