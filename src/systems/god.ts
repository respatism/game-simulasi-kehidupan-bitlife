import type { Life, Person, Rupa } from '../core/types';
import { log } from '../core/effects';
import { arrest, release } from './crime';
import { initMarket } from './finance';
/** Aksi God Mode. Semuanya menandai kehidupan sebagai "dibantu". */
export const god = {
  edit(s: Life, fn: () => void) { fn(); s.assisted = true; },
  heal(s: Life) { s.illness = []; s.stats.health = 100; s.stress = 0; s.assisted = true; },
  free(s: Life) { s.crime.record = []; s.crime.heat = 0; s.crime.fugitive = false; s.crime.trial = null; s.pending = s.pending.filter(p => p.id !== 'sidang'); if (s.crime.prison) release(s, 'Campur tangan takdir.'); s.assisted = true; },
  jail(s: Life) { if (!s.crime.prison) arrest(s, 'Takdir yang usil', 4); s.assisted = true; },
  regime(s: Life, r: Life['market']['regime']) { s.market.regime = r; s.market.left = 3; const keep = s.market.prices; initMarket(s); s.market.prices = keep; s.assisted = true; log(s, 'uang', { normal: 'Pasar mendadak tenang.', boom: 'Pasar mendadak bergairah.', resesi: 'Resesi datang tanpa peringatan.' }[r]); },
  /** Ubah rupa diri sendiri atau orang lain, sekaligus gambarnya di silsilah. */
  rupa(s: Life, r: Rupa, p?: Person) { if (p) p.rupa = { ...r }; else s.rupa = { ...r }; const n = s.dynasty.tree[p ? p.tree ?? '' : s.treeId]; if (n) n.rupa = { ...r }; s.assisted = true; },
  person(s: Life, p: Person, k: 'close' | 'smarts' | 'looks' | 'health', v: number) { p[k] = v; s.assisted = true; },
};
