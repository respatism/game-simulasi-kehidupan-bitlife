import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { Delta, Life, Tone } from '../core/types';
import { money } from '../core/util';
import { rtl } from '../i18n';
import { life, paint, selesaiEdit, ui } from './store';

export function Btn({ children, on, off, why, kind = '', wide }: { children: ComponentChildren; on: () => void; off?: boolean; why?: string; kind?: '' | 'main' | 'danger' | 'ghost'; wide?: boolean }) {
  return <button type="button" class={`btn ${kind} ${wide ? 'wide' : ''}`} disabled={off} onClick={on}>{off && why ? why : children}</button>;
}
export function Card({ title, sub, side, icon, children, tone }: { title?: ComponentChildren; sub?: ComponentChildren; side?: ComponentChildren; icon?: ComponentChildren; children?: ComponentChildren; tone?: string }) {
  return <section class={`card ${tone ?? ''}`}>{(title || side) && <header>{icon}<div class="grow">{title && <h3>{title}</h3>}{sub && <p>{sub}</p>}</div>{side && <div class="side">{side}</div>}</header>}{children}</section>;
}
export const Acts = ({ children }: { children: ComponentChildren }) => <div class="acts">{children}</div>;
export function Bar({ v, max = 100, label, text, mark, tone }: { v: number; max?: number; label: string; text?: string; mark?: number; tone?: string }) {
  const p = Math.max(0, Math.min(100, (v / max) * 100));
  return <div class={`bar ${tone ?? ''}`}><span>{label}</span><b>{text ?? Math.round(v)}</b><i role="progressbar" aria-label={label} aria-valuenow={Math.round(p)}><em style={{ width: p + '%' }} />{mark !== undefined && <u style={{ insetInlineStart: mark + '%' }} />}</i></div>;
}
/** Elemen yang sudah memakai gerakan mendatar sendiri; geseran yang dimulai di sini tidak memindahkan tab. */
const DIAM = 'input,select,textarea,.line,.tabs,.mz,.gulir';
const bisaGeser = (e: Element | null, batas: Element) => { for (; e && e !== batas; e = e.parentElement) if (e.scrollWidth > e.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return true; return false; };
/** Geser kiri/kanan di `area` untuk pindah tab. Gerakan tegak tetap menggulir seperti biasa. */
export function useGeser(area: () => HTMLElement | null | undefined, keys: string[], cur: string, set: (k: string) => void) {
  const now = useRef({ keys, cur, set }); now.current = { keys, cur, set };
  useEffect(() => {
    const el = area(); if (!el) return; let x = 0, y = 0, t = 0, aktif = false;
    const mulai = (e: TouchEvent) => { const a = e.target as Element; aktif = e.touches.length === 1 && !a.closest(DIAM) && !bisaGeser(a, el); x = e.touches[0].clientX; y = e.touches[0].clientY; t = e.timeStamp; if (x < 20 || x > innerWidth - 20) aktif = false; };
    const gerak = (e: TouchEvent) => { if (!aktif) return; if (e.touches.length > 1) { aktif = false; return; } const dx = Math.abs(e.touches[0].clientX - x), dy = Math.abs(e.touches[0].clientY - y); if (dy > 14 && dy > dx) aktif = false; };
    const selesai = (e: TouchEvent) => {
      if (!aktif) return; aktif = false; const dx = (e.changedTouches[0].clientX - x) * (rtl() ? -1 : 1), dy = Math.abs(e.changedTouches[0].clientY - y); const cepat = e.timeStamp - t < 280;
      if (Math.abs(dx) < (cepat ? 40 : 70) || Math.abs(dx) < dy * 1.6) return;
      const { keys, cur, set } = now.current; const to = keys[keys.indexOf(cur) + (dx < 0 ? 1 : -1)]; if (!to) return; set(to);
    };
    const batal = () => { aktif = false; }; const on = { passive: true } as const;
    el.addEventListener('touchstart', mulai, on); el.addEventListener('touchmove', gerak, on); el.addEventListener('touchend', selesai, on); el.addEventListener('touchcancel', batal, on);
    return () => { el.removeEventListener('touchstart', mulai); el.removeEventListener('touchmove', gerak); el.removeEventListener('touchend', selesai); el.removeEventListener('touchcancel', batal); };
  }, []);
}
/** Deret tab. Isi di induknya bisa digeser; tab aktif selalu digulir ke tengah. */
export function Tabs({ list, cur, set }: { list: [string, string][]; cur: string; set: (k: string) => void }) {
  const r = useRef<HTMLDivElement>(null); const dulu = useRef(cur); useGeser(() => r.current?.parentElement, list.map(x => x[0]), cur, set);
  useLayoutEffect(() => {
    const b = r.current!, a = b.querySelector<HTMLElement>('[aria-selected=true]'); if (a) b.scrollTo({ left: a.offsetLeft - (b.clientWidth - a.offsetWidth) / 2, behavior: dulu.current === cur || matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    if (dulu.current === cur) return; const p = b.parentElement!; const i = list.findIndex(x => x[0] === dulu.current), j = list.findIndex(x => x[0] === cur); dulu.current = cur;
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) for (const c of p.children) if (c !== b) c.animate?.([{ transform: `translateX(${j > i !== rtl() ? 28 : -28}px)`, opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 170, easing: 'ease-out' });
  }, [cur]);
  const key = (e: KeyboardEvent) => { const d = (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0) * (rtl() ? -1 : 1); const to = d && list[list.findIndex(x => x[0] === cur) + d]; if (!to) return; e.preventDefault(); set(to[0]); requestAnimationFrame(() => r.current?.querySelector<HTMLElement>('[aria-selected=true]')?.focus()); };
  return <div class="tabs" role="tablist" ref={r} onKeyDown={key}>{list.map(([k, l]) => <button type="button" role="tab" key={k} aria-selected={k === cur} tabIndex={k === cur ? 0 : -1} onClick={() => set(k)}>{l}</button>)}</div>;
}
export function Deltas({ d, s }: { d?: Delta[]; s: Life }) {
  if (!d?.length) return null; const inv = ['Stres', 'Buron', 'Utang'];
  return <ul class="deltas">{d.map(x => <li key={x.k} class={(x.v > 0) !== inv.includes(x.k) ? 'up' : 'down'}>{x.k} {x.v > 0 ? '+' : '−'}{x.money ? money(s, Math.abs(x.v)) : Math.abs(x.v)}</li>)}</ul>;
}
export function Modal({ children, close, label, tone, kelas = '', atas }: { children: ComponentChildren; close?: () => void; label: string; tone?: Tone; kelas?: string; atas?: ComponentChildren }) {
  const r = useRef<HTMLDivElement>(null);
  useEffect(() => { const prev = document.activeElement as HTMLElement | null; r.current?.focus(); const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close?.(); if (e.key === 'Tab') { const f = [...r.current!.querySelectorAll<HTMLElement>('button:not(:disabled),input,select,textarea')]; if (!f.length) return; const a = document.activeElement; if (e.shiftKey && (a === f[0] || a === r.current)) { e.preventDefault(); f.at(-1)!.focus(); } else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus(); } } }; addEventListener('keydown', k); return () => { removeEventListener('keydown', k); prev?.focus?.(); }; }, []);
  return <div class={`veil ${kelas}`} onClick={e => { if (e.target === e.currentTarget) close?.(); }}>{atas}<div class={`modal ${tone ?? ''}`} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} ref={r}>{children}</div></div>;
}
/** Grafik garis satu seri dengan crosshair + tooltip. */
export function Line({ data, h = 120, fmt, x, label }: { data: number[]; h?: number; fmt?: (n: number) => string; x: (i: number) => string; label: string }) {
  const r = useRef<HTMLDivElement>(null); const [w, setW] = useState(300); const [at, setAt] = useState<number | null>(null); const f = fmt ?? (n => money(life(), n));
  useEffect(() => { const o = new ResizeObserver(() => setW(r.current?.clientWidth || 300)); o.observe(r.current!); return () => o.disconnect(); }, []);
  const d = data.length > 1 ? data : [data[0] ?? 0, data[0] ?? 0]; const lo = Math.min(...d), hi = Math.max(...d), sp = hi - lo || 1; const X = (i: number) => 5 + (i / (d.length - 1)) * (w - 10), Y = (v: number) => h - 8 - ((v - lo) / sp) * (h - 18); const p = d.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(''); const base = lo < 0 ? (hi > 0 ? Y(0) : Y(hi)) : h;
  const mv = (e: PointerEvent) => { const b = r.current!.getBoundingClientRect(); setAt(Math.max(0, Math.min(d.length - 1, Math.round(((e.clientX - b.left - 5) / (w - 10)) * (d.length - 1))))); }; const i = at ?? d.length - 1;
  return <div class="line" ref={r} onPointerMove={mv} onPointerDown={mv} onPointerLeave={() => setAt(null)}><svg width={w} height={h} role="img" aria-label={`${label}: dari ${f(d[0])} ke ${f(d.at(-1)!)}`}><path class="area" d={`${p}L${X(d.length - 1)} ${base}L${X(0)} ${base}Z`} />{lo < 0 && hi > 0 && <path class="zero" d={`M0 ${Y(0)}H${w}`} />}<path class="ln" d={p} />{at !== null && <path class="cross" d={`M${X(i)} 0V${h}`} />}<circle cx={X(i)} cy={Y(d[i])} r="4.500" /></svg>{at !== null && <span class="tip" style={X(i) > w / 2 ? { right: w - X(i) + 10 } : { left: X(i) + 10 }}>{x(i)}<b>{f(d[i])}</b></span>}</div>;
}
/** Pesan singkat hasil aksi. Selalu punya tempat sendiri di tata letak, jadi tidak menutupi menu. */
export function Toast({ di }: { di: 'dasar' | 'orang' | 'menu' }) {
  const t = ui.toast; return <div class={`toast ${di} ${t?.tone ?? ''}`} role="status" hidden={!t} onClick={() => { ui.toast = null; paint(); }}>{t && <div key={t.k}><p>{t.t}</p>{ui.file && <Deltas d={t.deltas} s={ui.file.life} />}</div>}</div>;
}
/** Baris yang menempel di atas selama God Mode sedang mengubah sesuatu. */
export const BarisEdit = () => <div class="edit" role="status"><b>Sedang mengedit</b><Btn on={() => selesaiEdit(true)}>Batalkan</Btn><Btn kind="main" on={() => selesaiEdit()}>Selesai</Btn></div>;
export const Empty = ({ children }: { children: ComponentChildren }) => <p class="empty">{children}</p>;
