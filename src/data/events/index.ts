import type { GameEvent } from '../../core/types';
import { MUDA } from './muda';
import { KERJA, RELASI, SENJA, UMUM } from './dewasa';
import { HUKUM, SISTEM, TERKENAL } from './khusus';
export const EVENTS: GameEvent[] = [...MUDA, ...RELASI, ...KERJA, ...UMUM, ...SENJA, ...TERKENAL, ...HUKUM, ...SISTEM];
export const EVENT_MAP = new Map(EVENTS.map(x => [x.id, x]));
