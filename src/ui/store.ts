import { useEffect, useReducer } from 'preact/hooks';
import type { Life, Result } from '../core/types';
import { ingat, ageUp, die, prune, resolve, type Resolved } from '../core/engine';
import { settleCash } from '../core/effects';
import { checkChallenge } from '../data/challenges';
import { catatLihat, readProfile, readSlot, rewind, SLOTS, snapshot, writeProfile, writeSlot, type SaveFile, type Snap } from '../core/save';
import { muatBahasa, type Bhs } from '../i18n';
import { setMuted, sfx } from './sfx';

export type PanelId = 'karier' | 'harta' | 'relasi' | 'aksi' | 'alat';
export const ui = {
  screen: 'menu' as 'menu' | 'create' | 'game', slot: -1, file: null as SaveFile | null, profile: readProfile(),
  panel: null as PanelId | null, tabs: { karier: 'sekolah', harta: 'ringkas', relasi: 'orang', aksi: 'diri', alat: 'misi' } as Record<PanelId, string>,
  toast: null as (Result & { k: number }) | null, tanggap: null as (Result & { k: number; orang: string }) | null, resolved: null as Resolved | null, ask: null as { title: string; text: string; ok: string; fn: () => void } | null,
  person: null as string | null, /** kunci God Mode: null berarti terkunci */ edit: null as { apa: string; awal: string } | null, maze: false, mission: null as string | null, saveOk: true,
};
const subs = new Set<() => void>(); let saveT = 0, toastT = 0, tk = 0;
export const paint = () => subs.forEach(f => f());
export function useUI() { const [, f] = useReducer((x: number) => x + 1, 0); useEffect(() => { const g = () => f(0); subs.add(g); return () => { subs.delete(g); }; }, []); return ui; }
export const life = () => ui.file!.life;
export function saveNow() { clearTimeout(saveT); if (ui.file && ui.slot >= 0) { ui.saveOk = writeSlot(ui.slot, ui.file); ui.profile.last = ui.slot; writeProfile(ui.profile); } }
export function commit() {
  const s = ui.file?.life;
  if (s) { settleCash(s); if (s.alive && s.stats.health <= 0 && !s.immortal) die(s, 'Tubuh yang tak sanggup lagi'); prune(s); checkChallenge(s); if (s.challengeDone && s.challenge && (!ui.profile.done[s.challenge] || (ui.profile.done[s.challenge].assisted && !s.assisted))) { ui.profile.done[s.challenge] = { name: `${s.first} ${s.last}`, age: s.challengeDone, assisted: s.assisted }; writeProfile(ui.profile); } }
  clearTimeout(saveT); saveT = window.setTimeout(saveNow, 250); paint();
}
export function toast(r: Result) { ui.toast = { ...r, k: ++tk }; clearTimeout(toastT); toastT = window.setTimeout(() => { ui.toast = null; paint(); }, 4200); paint(); }
/** God Mode baru bisa mengubah sesuatu setelah tombol Edit ditekan; Batal mengembalikan keadaan semula. */
export function mulaiEdit(apa: string) { ui.edit = { apa, awal: JSON.stringify(life()) }; sfx('tap'); paint(); }
export function selesaiEdit(batal = false) { if (ui.edit && batal) { ui.file!.life = JSON.parse(ui.edit.awal); ui.edit = null; commit(); } ui.edit = null; sfx('tap'); paint(); }
/** Reaksi orang ditampilkan di kartunya sendiri, utuh dan menetap sampai aksi berikutnya. */
export function runOrang(id: string, fn: (s: Life) => Result | void) {
  const s = life(); if (!s.alive || s.pending.length) return; const r = fn(s); if (!r) return; ui.tanggap = { ...r, orang: id, k: ++tk }; ui.toast = null; commit(); sfx(!s.alive ? 'end' : r.tone ?? 'tap');
}
export function tutupOrang() { ui.person = null; ui.tanggap = null; ui.edit = null; paint(); }
/** Satu pintu untuk semua aksi pemain di luar event. */
export function run(fn: (s: Life) => Result | void) {
  const s = life(); if (!s.alive || s.pending.length) return; const r = fn(s); commit(); if (r?.t) toast(r); sfx(!s.alive ? 'end' : r?.tone ?? 'tap');
}
export function doAge() {
  const s = life(); if (!s.alive || s.pending.length || ui.resolved || ui.maze) return; if (s.settings.time) snapshot(ui.file!); ui.edit = null; ageUp(s); catatLihat(ui.profile, s.pending.map(p => p.id)); ingat(ui.profile.lihat); ui.toast = null; ui.person = null; ui.tanggap = null; commit(); sfx(s.alive ? 'age' : 'end');
}
export function choose(i: number) { const r = resolve(life(), i); if (!r) return; ui.resolved = r; commit(); sfx(!life().alive ? 'end' : r.tone ?? 'neutral'); }
export function closeResolved() { ui.resolved = null; sfx('tap'); paint(); }
export function goBack(sn: Snap) { ui.edit = null; rewind(ui.file!, sn); ui.resolved = null; ui.person = null; ui.panel = null; commit(); toast({ t: `Waktu berputar kembali ke usia ${ui.file!.life.age}.`, tone: 'good' }); sfx('big'); }
export function openSlot(i: number) { const f = readSlot(i); if (!f) return; ui.edit = null; ui.slot = i; ui.file = f; ui.screen = 'game'; ui.panel = null; ui.resolved = null; ui.person = null; sfx('tap'); paint(); }
export function startLife(s: Life, slot: number) { ui.edit = null; ui.slot = slot; ui.file = { app: 'lakon', v: 1, savedAt: Date.now(), life: s, snaps: [] }; ui.screen = 'game'; ui.panel = null; ui.mission = null; ui.resolved = null; ui.person = null; commit(); saveNow(); sfx('big'); }
export function toMenu() { saveNow(); ui.edit = null; ui.screen = 'menu'; ui.file = null; ui.slot = -1; ui.panel = null; ui.resolved = null; ui.person = null; ui.toast = null; paint(); }
export function freeSlot() { for (let i = 0; i < SLOTS; i++) if (!readSlot(i)) return i; return -1; }
export function go(p: PanelId | null, tab?: string) { ui.edit = null; ui.toast = null; ui.panel = p; if (p && tab) ui.tabs[p] = tab; sfx('tap'); paint(); }
export function confirm(title: string, text: string, ok: string, fn: () => void) { ui.ask = { title, text, ok, fn }; paint(); }
export function applyPrefs() { setMuted(ui.profile.muted); const r = document.documentElement; if (ui.profile.theme !== 'auto') { r.dataset.theme = ui.profile.theme; r.dataset.own = '1'; } else if (r.dataset.own) { delete r.dataset.theme; delete r.dataset.own; } }
/** Ganti bahasa seketika; bila kamus gagal diunduh, bahasa lama dipertahankan. */
export async function gantiBahasa(b: Bhs) { if (await muatBahasa(b)) { setPref({ bahasa: b }); sfx('tap'); } else toast({ t: 'Bahasa itu belum bisa dimuat. Periksa sambungan internetmu, lalu coba lagi.', tone: 'bad' }); }
export function setPref(p: Partial<typeof ui.profile>) { Object.assign(ui.profile, p); writeProfile(ui.profile); applyPrefs(); paint(); }
ingat(ui.profile.lihat);
addEventListener('pagehide', saveNow); document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
