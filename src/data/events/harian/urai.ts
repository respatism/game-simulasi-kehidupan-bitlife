import type { Cat, Choice, Fx, GameEvent, Life, Outcome, Person } from '../../../core/types';
import { kelasKeluarga, orangTua } from '../../../systems/keluarga';
import { addPerson } from '../../../systems/people';
import { any, by, pria, syaratLabel, wanita } from '../dsl';
import { pick } from '../../../core/util';
/**
 * Format ringkas untuk event sehari-hari, satu event per baris:
 *   id;min-max;Judul;Cerita;Pilihan=Hasil [efek] ~ Hasil lain [efek];Pilihan=Hasil [efek]
 * Efek: b bahagia, s sehat, c cerdas, p penampilan, k karma, t stres, u uang, g keluarga, n nilai, o populer, a keahlian seni, r hubungan, e KPI.
 * Tambahan dalam kurung: T = dapat teman baru, %c (atau %s %p %k %b) = peluang ikut atribut, *2 = bobot.
 * Setelah id: @teman @saudara @pasangan @anak @ibu @ayah = tokoh {n}, boleh dengan rentang usianya: @anak(3-8); #sekolah #kerja #kuliah #miskin #tengah #kaya #pria #wanita = syarat.
 * Pilihan boleh diawali syarat seperti <18+>, <-65>, atau <wanita>; {kata pria|kata wanita} mengikuti gender pemain.
 */
const FX: Record<string, keyof Fx> = { b: 'happiness', s: 'health', c: 'smarts', p: 'looks', k: 'karma', t: 'stress', u: 'cash', g: 'family', n: 'grades', o: 'popular', a: 'skill', r: 'rel', e: 'kpi' };
const STAT = { c: 'smarts', s: 'health', p: 'looks', k: 'karma', b: 'happiness' } as const;
const SYARAT: Record<string, (s: Life) => boolean> = {
  sekolah: s => s.age < 19 && s.edu.stage !== 'none', kerja: s => !!s.job, kuliah: s => s.age >= 18 && s.edu.stage !== 'none',
  miskin: s => orangTua(s).length > 0 && kelasKeluarga(s) <= 1, tengah: s => orangTua(s).length > 0 && [2, 3].includes(kelasKeluarga(s)), kaya: s => orangTua(s).length > 0 && kelasKeluarga(s) >= 4,
  pria, wanita,
};
const ada = (...k: Person['kind'][]) => (s: Life) => s.people.some(p => p.alive && k.includes(p.kind));
function hasil(t: string, id: string): Outcome {
  const m = /^(.+) \[([^\]]*)\]$/.exec(t.trim()); if (!m) throw new Error(`Hasil event ${id} salah format: ${t}`);
  const fx: Fx = {}; const h: Outcome = { t: m[1], fx, w: 1 };
  for (const x of m[2].split(' ').filter(Boolean)) {
    if (x === 'T') fx.run = s => { addPerson(s, 'teman', { age: Math.max(4, s.age), close: 62 }); };
    else if (x[0] === '%') h.w = by(STAT[x[1] as keyof typeof STAT]);
    else if (x[0] === '*') h.w = +x.slice(1);
    else { const k = FX[x[0]], v = +x.slice(1); if (!k || !Number.isFinite(v)) throw new Error(`Efek "${x}" di event ${id} tidak dikenal`); (fx as Record<string, number>)[k] = v; }
  }
  return h;
}
export function urai(cat: Cat, teks: string, x: Partial<GameEvent> = {}): GameEvent[] {
  return teks.trim().split('\n').map(baris => {
    const [kepala, umur, title, text, ...pil] = baris.split(';').map(t => t.trim()); const [, id, tokoh, ta, tb, syarat] = /^([a-z_0-9]+)(?:@(\w+)(?:\((\d+)-(\d+)\))?)?(?:#(\w+))?$/.exec(kepala) ?? []; const [min, max] = umur.split('-').map(Number);
    if (!id || !text || pil.length < 2 || !(min <= max)) throw new Error(`Baris event salah format: ${baris.slice(0, 60)}`);
    const choices: Choice[] = pil.map(p => { const i = p.indexOf('='); return { ...syaratLabel(p.slice(0, i).trim()), o: p.slice(i + 1).split(' ~ ').map(t => hasil(t, id)) }; });
    const semua = baris.toLowerCase(), cek: ((s: Life) => boolean)[] = [];
    if (/ponsel|internet|aplikasi|daring/.test(semua)) cek.push(s => s.country !== 'kp');
    if (syarat) { if (!SYARAT[syarat]) throw new Error(`Syarat ${syarat} tidak dikenal`); cek.push(SYARAT[syarat]); }
    const cocok = (s: Life) => s.people.filter(p => p.alive && p.kind === tokoh && p.age >= +ta && p.age <= +tb);
    const who = ta ? (s: Life) => { const a = cocok(s); return a.length ? pick(s, a) : undefined; } : tokoh === 'pasangan' ? any('pasangan', 'tunangan') : tokoh ? any(tokoh as Person['kind']) : undefined; if (who) cek.push(ta ? s => cocok(s).length > 0 : tokoh === 'pasangan' ? ada('pasangan', 'tunangan') : ada(tokoh as Person['kind']));
    return { id: 'h_' + id, cat, title, text, min, max, choices, w: 3, cd: max < 20 ? 40 : 18, who, ...x, if: cek.length ? (s: Life) => cek.every(f => f(s)) : undefined };
  });
}
