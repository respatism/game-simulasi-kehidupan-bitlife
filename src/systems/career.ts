/** Pintu masuk semua sistem karier. Isinya ada di sekolah, kantor, usaha, dan lepas. */
import type { Life } from '../core/types';
import { BUSINESSES, FREELANCE, TRACKS } from '../data/careers';
import { GAYA_BOS, SEKOLAH } from '../data/karier';
import { kantorBaru } from './kantor';
import { isiPapan } from './lepas';
import { PATHS } from './fame';
import { guruBaru, inSchool } from './sekolah';
import { usahaBaru } from './usaha';
export * from './sekolah'; export * from './kantor'; export * from './usaha'; export * from './lepas';
/** Lengkapi simpanan lama yang belum mengenal rekan, papan pesanan, dan strategi usaha. Undian utama tidak bergeser. */
export function lengkapiKarier(s: Life) {
  const rng = s.rng; const e = s.edu; if (!SEKOLAH[e.sekolah]) e.sekolah = 'negeri'; if (e.mapel.length !== 4 || e.mapel.some(x => !Number.isFinite(x))) e.mapel = [50, 50, 50, 50]; if (!e.guru && inSchool(s) && e.stage !== 'paketc') guruBaru(s);
  if (s.job && !TRACKS.some(t => t.id === s.job!.track)) s.job = null; if (s.fame.path && !PATHS[s.fame.path]) s.fame.path = null; if (s.freelance && !FREELANCE[s.freelance.skill]) s.freelance = null; s.businesses = s.businesses.filter(b => BUSINESSES[b.type]);
  const j = s.job; if (j && (!Array.isArray(j.rekan) || !GAYA_BOS[j.gaya])) { const n = j.bossName, d = j.boss; Object.assign(j, kantorBaru(s), { ritme: 1, mulai: s.age - j.years, proyek: { ok: 0, gagal: 0, terakhir: '' } }); if (n) { j.bossName = n; j.bos.name = n; } j.boss = d; }
  s.businesses = s.businesses.map(b => (Array.isArray(b.laba) && b.pesaing ? b : usahaBaru(s, b.type, b)));
  const f = s.freelance; if (f && !Array.isArray(f.papan)) { s.freelance = { ...f, tarif: 1, alat: 0, papan: [], langganan: [], porto: [] }; isiPapan(s); }
  s.rng = rng;
}
