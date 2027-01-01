import { useEffect, useReducer } from 'preact/hooks';
import { toast } from './store';
/** Layar penuh. Safari lama memakai awalan webkit; iPhone dan bingkai tertutup tidak mengizinkannya sama sekali. */
type D = Document & { webkitFullscreenElement?: Element; webkitFullscreenEnabled?: boolean; webkitExitFullscreen?: () => void };
type E = HTMLElement & { webkitRequestFullscreen?: () => void };
const d = document as D, akar = document.documentElement as E;
const aktif = () => !!(d.fullscreenElement ?? d.webkitFullscreenElement);
export const bisaPenuh = () => !!(d.fullscreenEnabled ?? d.webkitFullscreenEnabled);
export async function penuh() {
  try { if (aktif()) await (d.exitFullscreen ? d.exitFullscreen() : d.webkitExitFullscreen?.()); else await (akar.requestFullscreen ? akar.requestFullscreen({ navigationUI: 'hide' }) : akar.webkitRequestFullscreen?.()); }
  catch { toast({ t: 'Peramban ini menolak layar penuh. Coba pasang Lakon ke layar utama.', tone: 'bad' }); }
}
export function pakaiPenuh() { const [, f] = useReducer((x: number) => x + 1, 0); useEffect(() => { const g = () => f(0); for (const k of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(k, g); return () => { for (const k of ['fullscreenchange', 'webkitfullscreenchange']) document.removeEventListener(k, g); }; }, []); return aktif(); }
