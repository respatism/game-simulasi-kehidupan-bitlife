import type { GameEvent, Life, Person } from '../../core/types';
import { MUDA } from './muda';
import { KERJA, RELASI, SENJA, UMUM } from './dewasa';
import { EV_LORE } from '../lore';
import { EV_ETNIS } from '../etnis';
import { HARIAN } from './harian';
import { DUKA } from './duka';
import { GENTING } from './situasi';
import { HUKUM, SISTEM, TERKENAL } from './khusus';
const ada = (...k: Person['kind'][]) => (s: Life) => s.people.some(p => p.alive && k.includes(p.kind));
/**
 * Penjaga terakhir untuk semua event: keluarga yang disebut dalam cerita harus masuk akal bagi pemain.
 * Orang tua harus masih hidup; kakek dan nenek hanya disebut sampai usia 50, paman dan bibi sampai 62.
 */
export function sesuaikan(e: GameEvent): GameEvent {
  if (e.manual) return e; const t = [e.title, e.text, ...e.choices.flatMap(c => [c.l, ...c.o.map(o => o.t)])].join(' ').toLowerCase().replace(/(?:jadi|seperti) orang tuamu/g, '');
  const cek: ((s: Life) => boolean)[] = []; if (/\bibumu\b/.test(t)) cek.push(ada('ibu')); if (/\bayahmu\b/.test(t)) cek.push(ada('ayah')); if (/\borang tuamu\b/.test(t)) cek.push(ada('ibu', 'ayah'));
  const tua = e.id.startsWith('et_') ? /(?<!seorang |para )\b(?:kakek|nenek|oma|yiayia|abuelo)(?:mu)?\b(?! buyut)/ : /\b(?:kakekmu|nenekmu)\b/; const batas = tua.test(t) ? 50 : /\b(?:pamanmu|bibimu|tantemu)\b/.test(t) ? 62 : 200;
  if (!cek.length && (e.max ?? 200) <= batas) return e; const lama = e.if;
  return { ...e, max: Math.max((e.min ?? 0) + 5, Math.min(e.max ?? 200, batas)), if: cek.length ? s => cek.every(f => f(s)) && (!lama || lama(s)) : lama };
}
export const EVENTS: GameEvent[] = [...MUDA, ...HARIAN, ...RELASI, ...KERJA, ...UMUM, ...SENJA, ...TERKENAL, ...HUKUM, ...SISTEM, ...DUKA, ...EV_LORE, ...EV_ETNIS, ...GENTING].map(sesuaikan);
export const EVENT_MAP = new Map(EVENTS.map(x => [x.id, x]));
