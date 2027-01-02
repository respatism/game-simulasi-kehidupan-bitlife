import { Fragment, options, type VNode } from 'preact';
import { buatMesin, type Bhs } from './mesin';
export type { Bhs };
/** Judul permainan disesuaikan, bukan sekadar diterjemahkan: semuanya bermain di gagasan "hidup sebagai sandiwara". */
export const BAHASA: Record<Bhs, { nama: string; judul: string; moto: string }> = {
  id: { nama: 'Bahasa Indonesia', judul: 'Lakon', moto: 'Simulasi Kehidupan' },
  en: { nama: 'English', judul: 'Life on Stage', moto: 'Life Simulator' },
  zh: { nama: '简体中文', judul: '人生戏', moto: '人生模拟' },
  hi: { nama: 'हिन्दी', judul: 'जीवन नाटक', moto: 'जीवन सिमुलेशन' },
  es: { nama: 'Español', judul: 'Vida en Escena', moto: 'Simulador de vida' },
  ar: { nama: 'العربية', judul: 'مسرح الحياة', moto: 'محاكاة الحياة' },
  fr: { nama: 'Français', judul: 'Scènes de vie', moto: 'Simulateur de vie' },
  pt: { nama: 'Português', judul: 'Vida em Cena', moto: 'Simulador de vida' },
  ru: { nama: 'Русский', judul: 'Роль жизни', moto: 'Симулятор жизни' },
  ja: { nama: '日本語', judul: '人生の舞台', moto: '人生シミュレーション' },
  de: { nama: 'Deutsch', judul: 'Lebensrolle', moto: 'Lebenssimulation' },
  ko: { nama: '한국어', judul: '인생 무대', moto: '인생 시뮬레이션' },
};
export const DAFTAR = Object.keys(BAHASA) as Bhs[];
const URL_KAMUS = import.meta.glob('./kamus/*.json', { query: '?url', import: 'default', eager: true }) as Record<string, string>;
let kini: Bhs = 'id', mesin: ReturnType<typeof buatMesin> | null = null, kunci: string[] | null = null; const siap = new Map<Bhs, ReturnType<typeof buatMesin>>();
export const bahasa = () => kini;
export const judul = () => BAHASA[kini].judul;
export const rtl = () => kini === 'ar';
/** Terjemahkan teks Indonesia ke bahasa yang sedang dipakai. */
export const tr = (s: string): string => (mesin ? mesin.tr(s) : s);

/** Versi satu berkas menyimpan kamus (gzip base64) di dalam HTML; versi biasa mengunduhnya saat diperlukan. */
async function ambil(n: string): Promise<string[]> {
  const di = (globalThis as { KAMUS?: Record<string, string> }).KAMUS?.[n];
  if (di) { const b = Uint8Array.from(atob(di), c => c.charCodeAt(0)); return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).json(); }
  const r = await fetch(new URL(URL_KAMUS[`./kamus/${n}.json`], document.baseURI)); if (!r.ok) throw new Error(String(r.status)); return r.json();
}
/** Kunjungan pertama mengunduh kamus sebelum service worker aktif; diminta sekali lagi supaya tersimpan untuk main luring. */
export function simpanLuring() { if (kini !== 'id') for (const n of ['kunci', kini]) void fetch(new URL(URL_KAMUS[`./kamus/${n}.json`], document.baseURI)).catch(() => { /* dicoba lagi pada kunjungan berikutnya */ }); }
export async function muatBahasa(b: Bhs): Promise<boolean> {
  try {
    if (b !== 'id' && !siap.has(b)) { const [k, v] = await Promise.all([kunci ?? ambil('kunci'), ambil(b)]); if (k.length !== v.length) return false; kunci = k; siap.set(b, buatMesin(k, v, b)); }
  } catch { return false; }
  kini = b; mesin = b === 'id' ? null : siap.get(b)!; const d = document.documentElement; d.lang = b === 'zh' ? 'zh-Hans' : b; d.dir = b === 'ar' ? 'rtl' : 'ltr'; document.title = judul();
  document.querySelector('meta[name=description]')?.setAttribute('content', tr('Simulasi kehidupan dari lahir sampai wafat, lintas generasi. Gratis, tanpa iklan, bisa dimainkan offline.'));
  const m = document.querySelector<HTMLLinkElement>('link[rel=manifest]'); if (m && import.meta.env.PROD) m.href = b === 'id' ? './manifest.webmanifest' : `./manifest-${b}.webmanifest`; return true;
}
/** Pilihan tersimpan, lalu pemain lama tetap Indonesia, lalu bahasa perangkat, lalu Inggris. */
export function bahasaAwal(pilihan: string | undefined, lama: boolean): Bhs {
  if (pilihan && pilihan in BAHASA) return pilihan as Bhs; if (lama) return 'id';
  for (const l of navigator.languages ?? [navigator.language]) { const k = l.toLowerCase().split('-')[0]; const b = k === 'in' || k === 'ms' ? 'id' : k; if (b in BAHASA) return b as Bhs; } return 'en';
}

/* ---------- pasang di Preact: semua teks di elemen HTML/SVG lewat sini ---------- */
const ATR = ['aria-label', 'title', 'placeholder', 'alt', 'label']; const hampa = (x: unknown) => x === null || x === undefined || typeof x === 'boolean'; const teks = (x: unknown): x is string | number => typeof x === 'string' || typeof x === 'number';
/** Potongan teks yang bersebelahan digabung dulu ("Usia ", 12) supaya cocok dengan kalimat di kamus. */
function anak(c: unknown): unknown {
  if (teks(c)) return tr(String(c)); if (!Array.isArray(c)) return c; const out: unknown[] = []; let buka = -1, isi = ''; const tutup = () => { if (buka >= 0) out[buka] = tr(isi); buka = -1; isi = ''; };
  for (const x of c) { if (teks(x)) { if (buka < 0) { buka = out.length; } isi += x; out.push(null); } else if (hampa(x)) out.push(null); else { tutup(); out.push(Array.isArray(x) ? anak(x) : x); } } tutup(); return out;
}
const dulu = options.vnode;
options.vnode = (v: VNode) => {
  const t = v.type as unknown, p = v.props as Record<string, unknown>;
  if (mesin && (typeof t === 'string' || t === Fragment) && p && p.translate !== false) {
    if (t === 'option' && p.value === undefined) p.value = Array.isArray(p.children) ? p.children.join('') : p.children;
    if (p.children !== undefined && t !== 'style') p.children = anak(p.children); if (t !== Fragment) for (const a of ATR) if (typeof p[a] === 'string') p[a] = tr(p[a] as string);
  }
  dulu?.(v);
};
