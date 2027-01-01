import type { GameEvent } from '../../core/types';
import { MUDA } from './muda';
import { KERJA, RELASI, SENJA, UMUM } from './dewasa';
import { EV_LORE } from '../lore';
import { EV_ETNIS } from '../etnis';
import { GENTING } from './situasi';
import { HUKUM, SISTEM, TERKENAL } from './khusus';
export const EVENTS: GameEvent[] = [...MUDA, ...RELASI, ...KERJA, ...UMUM, ...SENJA, ...TERKENAL, ...HUKUM, ...SISTEM, ...EV_LORE, ...EV_ETNIS, ...GENTING];
export const EVENT_MAP = new Map(EVENTS.map(x => [x.id, x]));
