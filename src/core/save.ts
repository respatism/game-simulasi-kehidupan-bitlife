import type { Life, LogEntry } from './types';
import { blankLife } from './life';
import { COUNTRIES } from '../data/world';
import { etnisDari } from '../data/etnis';
import { rapikanRupa } from '../data/rupa';
import { TICKERS } from '../data/assets';
import { initMarket } from '../systems/finance';
import { lengkapiKarier } from '../systems/career';

/** Snapshot otomatis berbagi log dengan garis waktu aktif (hanya menyimpan panjangnya) agar hemat ruang. */
export interface Snap { age: number; year: number; label: string; manual: boolean; life: Life; logLen: number }
export interface SaveFile { app: 'lakon'; v: 1; savedAt: number; life: Life; snaps: Snap[] }
export interface Profile { muted: boolean; theme: 'auto' | 'light' | 'dark'; done: Record<string, { name: string; age: number; assisted: boolean }>; last: number; /** id event yang pernah dilihat, terbaru di akhir */ lihat: string[]; /** bahasa pilihan pemain; kosong berarti mengikuti perangkat */ bahasa?: string }
export const SLOTS = 6;
const mem = new Map<string, string>();
export let persistent = true;
const get = (k: string) => { try { return localStorage.getItem(k) ?? mem.get(k) ?? null; } catch { persistent = false; return mem.get(k) ?? null; } };
const put = (k: string, v: string): boolean => { mem.set(k, v); try { localStorage.setItem(k, v); persistent = true; return true; } catch { persistent = false; return false; } };
const key = (i: number) => `lakon:slot:${i}`;

export function writeSlot(i: number, f: SaveFile): boolean {
  f.savedAt = Date.now(); if (put(key(i), JSON.stringify(f))) return true;
  // kuota penuh: korbankan snapshot otomatis lebih dulu
  return put(key(i), JSON.stringify({ ...f, snaps: f.snaps.filter(s => s.manual).slice(-2) }));
}
export function readSlot(i: number): SaveFile | null { const r = get(key(i)); if (!r) return null; try { return parseSave(JSON.parse(r)); } catch { return null; } }
export function clearSlot(i: number) { mem.delete(key(i)); try { localStorage.removeItem(key(i)); } catch { /* penyimpanan tidak tersedia */ } }
const DEF: Profile = { muted: false, theme: 'auto', done: {}, last: -1, lihat: [] };
export function readProfile(): Profile {
  let p = { ...DEF, lihat: [] as string[] }; let ada = false;
  try { const j = JSON.parse(get('lakon:profil') ?? '{}'); ada = Array.isArray(j.lihat); p = { ...p, ...j, lihat: ada ? j.lihat.filter((x: unknown) => typeof x === 'string') : [] }; } catch { /* profil rusak: mulai baru */ }
  // pemain lama: anggap event di simpanan yang ada sudah pernah dilihat
  if (!ada) { const S = new Set<string>(); for (let i = 0; i < SLOTS; i++) for (const k of Object.keys(readSlot(i)?.life.count ?? {})) if (k.startsWith('ev:')) S.add(k.slice(3)); p.lihat = [...S]; }
  return p;
}
/** Catat event yang baru tampil; yang dilihat lagi pindah ke urutan terbaru. */
export function catatLihat(p: Profile, ids: string[]) { if (ids.length) p.lihat = [...p.lihat.filter(x => !ids.includes(x)), ...ids].slice(-500); }
export function writeProfile(p: Profile) { put('lakon:profil', JSON.stringify(p)); }

/* ---------- impor aman ---------- */
type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => !!x && typeof x === 'object' && !Array.isArray(x);
/** Isi kolom yang hilang & tolak tipe yang salah, mengikuti bentuk templat. */
function conform(tpl: unknown, v: unknown): unknown {
  if (tpl === null) return v ?? null;
  if (Array.isArray(tpl)) return Array.isArray(v) ? v : tpl;
  if (isObj(tpl)) { if (!isObj(v)) return tpl; const out: Obj = { ...v }; for (const k of Object.keys(tpl)) out[k] = conform(tpl[k], v[k]); return out; }
  if (typeof tpl === 'number') return typeof v === 'number' && Number.isFinite(v) ? v : tpl;
  return typeof v === typeof tpl ? v : tpl;
}
export function conformLife(x: unknown): Life {
  if (!isObj(x) || x.v !== 1 || typeof x.first !== 'string' || typeof x.age !== 'number' || !isObj(x.stats)) throw new Error('Berkas ini bukan simpanan LAKON yang valid.');
  const l = conform(blankLife({ first: 'A', last: 'B', gender: 'pria', country: 'id', city: 'Jakarta', likes: 'semua', seed: 1 }), x) as Life;
  if (!COUNTRIES[l.country]) l.country = 'id';
  l.origin = typeof x.origin === 'string' && COUNTRIES[x.origin] ? x.origin : l.country; // simpanan lama belum punya negara asal
  l.paspor = typeof x.paspor === 'string' && COUNTRIES[x.paspor] ? x.paspor : l.origin;
  if (!l.situasi || !['konflik', 'krisis', 'wabah'].includes(l.situasi.jenis) || !Number.isFinite(l.situasi.sisa)) l.situasi = null;
  l.etnis = typeof x.etnis === 'string' && etnisDari(x.etnis) ? x.etnis : ''; // kosong: pemain bisa memilihnya di Budaya
  l.rupa = rapikanRupa(x.rupa) ?? {}; for (const p of [...l.people, ...l.suitors, ...Object.values(l.dynasty.tree)]) if (isObj(p)) { const r = rapikanRupa(p.rupa); if (r) p.rupa = r; else delete p.rupa; } // simpanan lama: wajah dari seed
  if (!l.dynasty.tree[l.treeId]) throw new Error('Data keluarga di berkas ini rusak.');
  if (TICKERS.some(t => !Array.isArray(l.market.prices[t.id]))) initMarket(l);
  for (const p of l.people) if (!p.alive && !p.wafat) { const t = p.tree ? l.dynasty.tree[p.tree]?.died : undefined; if (t) p.wafat = { th: t, sebab: '' }; }
  lengkapiKarier(l);
  l.log = l.log.filter((e): e is LogEntry => isObj(e) && typeof e.text === 'string');
  return l;
}
export function parseSave(x: unknown): SaveFile {
  if (!isObj(x) || x.app !== 'lakon') throw new Error('Berkas ini bukan simpanan LAKON.');
  const life = conformLife(x.life); const snaps: Snap[] = [];
  for (const s of Array.isArray(x.snaps) ? x.snaps : []) try { if (isObj(s)) snaps.push({ age: Number(s.age), year: Number(s.year), label: String(s.label), manual: !!s.manual, logLen: Number(s.logLen) || 0, life: conformLife(s.life) }); } catch { /* lewati snapshot rusak */ }
  return { app: 'lakon', v: 1, savedAt: Number(x.savedAt) || Date.now(), life, snaps };
}
export type Bundle = { app: 'lakon'; bundle: true; slots: (SaveFile | null)[] };
export function parseImport(text: string): (SaveFile | null)[] {
  let j: unknown; try { j = JSON.parse(text); } catch { throw new Error('Isi berkas bukan JSON yang valid.'); }
  if (isObj(j) && j.bundle && Array.isArray(j.slots)) return j.slots.slice(0, SLOTS).map(x => (x ? parseSave(x) : null));
  return [parseSave(j)];
}

/* ---------- mesin waktu ---------- */
const AUTO = 12;
export function snapshot(f: SaveFile, manual = false, label = '') {
  const life = structuredClone(f.life); const logLen = life.log.length; if (!manual) life.log = [];
  f.snaps.push({ age: life.age, year: life.year, label: label || `Usia ${life.age}`, manual, life, logLen });
  const autos = f.snaps.filter(s => !s.manual); const keep = new Set(autos.slice(-AUTO)); autos.filter(s => s.age % 10 === 0).slice(-8).forEach(s => keep.add(s));
  const man = f.snaps.filter(s => s.manual).slice(-5); f.snaps = f.snaps.filter(s => keep.has(s) || man.includes(s));
}
export function rewind(f: SaveFile, s: Snap) {
  const life = structuredClone(s.life);
  if (s.manual) f.snaps = f.snaps.filter(x => x.manual); else { life.log = f.life.log.slice(0, s.logLen); f.snaps = f.snaps.filter(x => x.manual || x.year < s.year); }
  // nasib dikocok ulang supaya percobaan kedua bisa berbeda
  life.rng = (life.rng ^ Math.floor(Math.random() * 2 ** 31)) | 0; life.assisted = true; f.life = life;
}
