import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Delta, Life, Tone } from '../core/types';
import { money } from '../core/util';
import { life } from './store';

export function Btn({ children, on, off, why, kind = '', wide }: { children: ComponentChildren; on: () => void; off?: boolean; why?: string; kind?: '' | 'main' | 'danger' | 'ghost'; wide?: boolean }) {
  return <button type="button" class={`btn ${kind} ${wide ? 'wide' : ''}`} disabled={off} onClick={on}>{off && why ? why : children}</button>;
}
export function Card({ title, sub, side, icon, children, tone }: { title?: ComponentChildren; sub?: ComponentChildren; side?: ComponentChildren; icon?: ComponentChildren; children?: ComponentChildren; tone?: string }) {
  return <section class={`card ${tone ?? ''}`}>{(title || side) && <header>{icon}<div class="grow">{title && <h3>{title}</h3>}{sub && <p>{sub}</p>}</div>{side && <div class="side">{side}</div>}</header>}{children}</section>;
}
export const Acts = ({ children }: { children: ComponentChildren }) => <div class="acts">{children}</div>;
export function Bar({ v, max = 100, label, text, mark, tone }: { v: number; max?: number; label: string; text?: string; mark?: number; tone?: string }) {
  const p = Math.max(0, Math.min(100, (v / max) * 100));
  return <div class={`bar ${tone ?? ''}`}><span>{label}</span><b>{text ?? Math.round(v)}</b><i role="progressbar" aria-label={label} aria-valuenow={Math.round(p)}><em style={{ width: p + '%' }} />{mark !== undefined && <u style={{ left: mark + '%' }} />}</i></div>;
}
export function Tabs({ list, cur, set }: { list: [string, string][]; cur: string; set: (k: string) => void }) {
  return <div class="tabs" role="tablist">{list.map(([k, l]) => <button type="button" role="tab" key={k} aria-selected={k === cur} onClick={() => set(k)}>{l}</button>)}</div>;
}
export function Deltas({ d, s }: { d?: Delta[]; s: Life }) {
  if (!d?.length) return null; const inv = ['Stres', 'Buron', 'Utang'];
  return <ul class="deltas">{d.map(x => <li key={x.k} class={(x.v > 0) !== inv.includes(x.k) ? 'up' : 'down'}>{x.k} {x.v > 0 ? '+' : '−'}{x.money ? money(s, Math.abs(x.v)) : Math.abs(x.v)}</li>)}</ul>;
}
export function Modal({ children, close, label, tone }: { children: ComponentChildren; close?: () => void; label: string; tone?: Tone }) {
  const r = useRef<HTMLDivElement>(null);
  useEffect(() => { const prev = document.activeElement as HTMLElement | null; r.current?.focus(); const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close?.(); if (e.key === 'Tab') { const f = [...r.current!.querySelectorAll<HTMLElement>('button:not(:disabled),input,select,textarea')]; if (!f.length) return; const a = document.activeElement; if (e.shiftKey && (a === f[0] || a === r.current)) { e.preventDefault(); f.at(-1)!.focus(); } else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus(); } } }; addEventListener('keydown', k); return () => { removeEventListener('keydown', k); prev?.focus?.(); }; }, []);
  return <div class="veil" onClick={e => { if (e.target === e.currentTarget) close?.(); }}><div class={`modal ${tone ?? ''}`} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} ref={r}>{children}</div></div>;
}
/** Grafik garis satu seri dengan crosshair + tooltip. */
export function Line({ data, h = 120, fmt, x, label }: { data: number[]; h?: number; fmt?: (n: number) => string; x: (i: number) => string; label: string }) {
  const r = useRef<HTMLDivElement>(null); const [w, setW] = useState(300); const [at, setAt] = useState<number | null>(null); const f = fmt ?? (n => money(life(), n));
  useEffect(() => { const o = new ResizeObserver(() => setW(r.current?.clientWidth || 300)); o.observe(r.current!); return () => o.disconnect(); }, []);
  const d = data.length > 1 ? data : [data[0] ?? 0, data[0] ?? 0]; const lo = Math.min(...d), hi = Math.max(...d), sp = hi - lo || 1; const X = (i: number) => 5 + (i / (d.length - 1)) * (w - 10), Y = (v: number) => h - 8 - ((v - lo) / sp) * (h - 18); const p = d.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(''); const base = lo < 0 ? (hi > 0 ? Y(0) : Y(hi)) : h;
  const mv = (e: PointerEvent) => { const b = r.current!.getBoundingClientRect(); setAt(Math.max(0, Math.min(d.length - 1, Math.round(((e.clientX - b.left - 5) / (w - 10)) * (d.length - 1))))); }; const i = at ?? d.length - 1;
  return <div class="line" ref={r} onPointerMove={mv} onPointerDown={mv} onPointerLeave={() => setAt(null)}><svg width={w} height={h} role="img" aria-label={`${label}: dari ${f(d[0])} ke ${f(d.at(-1)!)}`}><path class="area" d={`${p}L${X(d.length - 1)} ${base}L${X(0)} ${base}Z`} />{lo < 0 && hi > 0 && <path class="zero" d={`M0 ${Y(0)}H${w}`} />}<path class="ln" d={p} />{at !== null && <path class="cross" d={`M${X(i)} 0V${h}`} />}<circle cx={X(i)} cy={Y(d[i])} r="4.500" /></svg>{at !== null && <span class="tip" style={X(i) > w / 2 ? { right: w - X(i) + 10 } : { left: X(i) + 10 }}>{x(i)}<b>{f(d[i])}</b></span>}</div>;
}
export const Empty = ({ children }: { children: ComponentChildren }) => <p class="empty">{children}</p>;
