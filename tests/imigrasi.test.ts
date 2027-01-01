import { describe, expect, it } from 'vitest';
import { conformLife } from '../src/core/save';
import { ageUp } from '../src/core/engine';
import { BATAS } from '../src/data/perbatasan';
import { COUNTRIES } from '../src/data/world';
import { addPerson } from '../src/systems/people';
import { belumWamil, berangkat, faktor, halangan, imigrasiYear, jadiWarga, JALUR, jalaniWamil, peluang, pindahKe, terbaik, type Jalur } from '../src/systems/imigrasi';
import { drain, invariants, mk } from './bot';
const KS = Object.keys(COUNTRIES), JS = Object.keys(JALUR) as Jalur[];
/** Dewasa mapan: semua syarat pribadi terpenuhi. */
const mapan = (k: string, seed = 2) => { const s = mk(seed, k); s.age = 32; s.year += 32; s.cash = 4e5; s.edu.hasSma = true; s.edu.degrees.push({ level: 's1', major: 'teknik' }); s.jobYears = 9; s.stats.smarts = 75; s.illness = []; return s; };
describe('pindah ke luar negeri', () => {
  it('semua negara punya aturan perbatasan, dan hanya yang tertutup yang mengunci warganya', () => {
    expect(Object.keys(BATAS).sort()).toEqual([...KS].sort());
    for (const k of KS) { const s = mapan(k); const buka = KS.filter(t => terbaik(s, t) > 0); if (BATAS[k].keluar === 3) expect(buka, k).toEqual([]); else expect(buka.length, k).toBe(KS.length - 1 - KS.filter(t => BATAS[t].pilih >= 1 && t !== k).length); }
  });
  it('Korea Utara: hampir mustahil, tapi ada celah berbahaya', () => {
    const s = mapan('kp'); for (const j of JS) if (!['gelap', 'negara'].includes(j)) expect(halangan(s, 'kr', j), j).toBeTruthy(); const p = peluang(s, 'kr', 'gelap'); expect(p).toBeGreaterThan(0.05); expect(p).toBeLessThan(0.25);
    let lolos = 0, tangkap = 0; for (let i = 1; i <= 400; i++) { const x = mapan('kp', i * 2); berangkat(x, 'kr', 'gelap'); if (x.country === 'kr') { lolos++; expect(x.flags.pengungsi).toBeTruthy(); expect(halangan(x, 'kp', 'pulang')).toBeTruthy(); } else if (x.pending.some(q => q.id === 'sidang')) tangkap++; } expect(lolos).toBeGreaterThan(10); expect(lolos).toBeLessThan(110); expect(lolos + tangkap).toBe(400);
    expect(halangan(mapan('id'), 'kp', 'kerja')).toBe('Tidak menerima pendatang');
  });
  it('miskin, konflik, wabah, catatan hukum, dan wajib militer mempersulit', () => {
    const s = mapan('id'); const dasar = peluang(s, 'ca', 'kerja'); expect(dasar).toBeGreaterThan(0.3);
    const ubah = (f: (x: typeof s) => void) => { const x = structuredClone(s); f(x); return x; };
    const miskin = ubah(x => { x.cash = 200; }); for (const j of JS) expect(halangan(miskin, 'ca', j), j).toBeTruthy();
    expect(peluang(ubah(x => { x.crime.record.push({ crime: 'X', year: x.year, result: 'X' } as never); }), 'ca', 'kerja')).toBeLessThan(dasar * 0.6);
    const perang = ubah(x => { x.situasi = { jenis: 'konflik', sisa: 3 }; }); expect(halangan(perang, 'ca', 'kerja')).toBeTruthy(); expect(halangan(s, 'ca', 'suaka')).toBeTruthy(); const suaka = peluang(perang, 'ca', 'suaka'); expect(suaka).toBeGreaterThan(0.12); expect(suaka).toBeLessThan(dasar); for (const k of KS) if (BATAS[k].keluar < 3) { const a = mapan(k), b = structuredClone(a); b.situasi = { jenis: 'konflik', sisa: 2 }; for (const t of KS) if (t !== k && terbaik(a, t) > 0) expect(terbaik(b, t), k + t).toBeLessThan(terbaik(a, t)); }
    const wabah = ubah(x => { x.situasi = { jenis: 'wabah', sisa: 1 }; }); expect(terbaik(wabah, 'ca')).toBe(0);
    expect(halangan(ubah(x => { x.crime.fugitive = true; }), 'ca', 'kerja')).toBeTruthy();
    const kr = mapan('kr', 1); kr.age = 22; expect(kr.gender).toBe('pria'); expect(belumWamil(kr)).toBe(true); const a = peluang(kr, 'ca', 'kerja'); jalaniWamil(kr); expect(belumWamil(kr)).toBe(false); expect(peluang(kr, 'ca', 'kerja')).toBeGreaterThan(a * 2);
    expect(faktor(s, 'us', 'kerja').every(f => Number.isFinite(f.x) && f.t)).toBe(true);
  });
  it('kawasan bebas, pulang, keluarga, anak, dan kewarganegaraan', () => {
    const fr = mapan('fr'); expect(peluang(fr, 'de', 'bebas')).toBeGreaterThan(0.9); expect(halangan(fr, 'gb', 'bebas')).toBeTruthy();
    const s = mapan('id'); const p = addPerson(s, 'pasangan', { etnis: 'jp:yamato', age: 31 }); expect(halangan(s, 'jp', 'keluarga')).toBeUndefined(); expect(halangan(s, 'kr', 'keluarga')).toBeTruthy(); const dekat = p.close; pindahKe(s, 'jp', { bawa: true }); expect(p.close).toBe(dekat); expect(peluang(s, 'id', 'pulang')).toBe(1);
    s.age += 6; for (let i = 0; i < 30 && s.paspor !== 'jp'; i++) jadiWarga(s); expect(s.paspor).toBe('jp');
    const anak = mk(6, 'my'); anak.age = 9; for (const q of anak.people) q.money = 9000; expect(halangan(anak, 'gb', 'kerja')).toBeTruthy(); anak.edu.stage = 'sd'; for (let i = 0; i < 40 && anak.country === 'my'; i++) berangkat(anak, 'gb', 'ortu'); expect(anak.country).toBe('gb'); expect(anak.edu.stage).toBe('sd');
  });
  it('deportasi, situasi, dan simpanan lama', () => {
    const s = mapan('ng'); pindahKe(s, 'fr', { gelap: true }); for (let i = 0; i < 200 && s.country === 'fr'; i++) imigrasiYear(s); expect(s.country).toBe('ng'); expect(s.flags.tanpaDokumen).toBeUndefined();
    const jenis = new Set<string>(); for (let i = 0; i < 60; i++) { const x = mk(i, 'ng'); while (x.alive && x.age < 70) { ageUp(x); if (x.situasi) jenis.add(x.situasi.jenis); drain(x); invariants(x); } } expect(jenis.size).toBe(3);
    const lama = JSON.parse(JSON.stringify(mk(4, 'us'))); delete lama.paspor; delete lama.tiba; delete lama.situasi; const t = conformLife(lama); expect([t.paspor, t.tiba, t.situasi]).toEqual(['us', 0, null]);
  });
});
