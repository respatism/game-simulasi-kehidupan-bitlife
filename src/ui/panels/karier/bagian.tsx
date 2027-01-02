import type { ComponentChildren } from 'preact';
import type { Tokoh } from '../../../core/types';
import { usable } from '../../../core/util';
import { Face } from '../../wajah';
import { life } from '../../store';
export const habis = (id: string, max = 1) => !usable(life(), id, max); export const SUDAH = 'Sudah tahun ini';
/** Pilihan satu dari beberapa, lengkap dengan akibatnya. */
export function Pilih({ label, list, v, set }: { label: string; list: readonly (readonly [string, string | number])[]; v: number; set: (i: number) => void }) {
  return <div class="pilih"><h4>{label}</h4><div class="seg" role="group" aria-label={label}>{list.map((x, i) => <button type="button" key={x[0]} aria-pressed={i === v} onClick={() => i !== v && set(i)}>{x[0]}</button>)}</div>{typeof list[v]?.[1] === 'string' && <p>{list[v][1]}</p>}</div>;
}
/** Baris tokoh: wajah, keterangan, kedekatan, dan tombolnya. */
export function Orang({ t, ket, dekat, label = 'Kedekatan', rasa, kerja, children }: { t: Tokoh; ket: ComponentChildren; dekat?: number; label?: string; rasa?: string; kerja?: string; children?: ComponentChildren }) {
  return <div class="orang-baris"><Face seed={t.seed} gender={t.gender} age={t.age} mood={dekat ?? 60} rasa={rasa} kerja={kerja} npc size={56} /><div class="grow"><b>{t.name}</b><small>{ket}</small>{dekat !== undefined && <span class="mini" role="progressbar" aria-label={label} aria-valuenow={Math.round(dekat)}><em class={dekat < 30 ? 'low' : ''} style={{ width: dekat + '%' }} /></span>}</div>{children && <div class="acts kecil">{children}</div>}</div>;
}
/** Rincian naik-turun sebuah peluang atau laba. */
export function Faktor({ list, kali = 100 }: { list: [string, number][]; kali?: number }) { const x = list.filter(f => Math.abs(f[1] * kali) >= 0.5); return x.length ? <ul class="faktor">{x.map(([k, v]) => <li key={k} class={v > 0 ? 'pos' : 'neg'}><span>{k}</span><b>{v > 0 ? '+' : '−'}{Math.abs(Math.round(v * kali))}</b></li>)}</ul> : null; }
export const Lipat = ({ title, children, open }: { title: ComponentChildren; children: ComponentChildren; open?: boolean }) => <details class="lipat" open={open}><summary><span>{title}</span></summary><div>{children}</div></details>;
export const Angka = ({ list }: { list: [string, ComponentChildren][] }) => <dl class="angka">{list.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
export const Bintang = ({ n }: { n: number }) => <span class="bintang" role="img" aria-label={`${n} dari 5 bintang`}>{'★'.repeat(n)}<i>{'★'.repeat(5 - n)}</i></span>;
