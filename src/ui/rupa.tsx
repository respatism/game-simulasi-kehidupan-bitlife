import { useState } from 'preact/hooks';
import type { Gender, KunciRupa, Rupa } from '../core/types';
import { CIRI, KUNCI_RUPA, rupaAcak, rupaPenuh } from '../data/rupa';
import { Acts, Btn } from './kit';
import { Face, type PropWajah } from './wajah';
const GRUP = ['Wajah', 'Mata', 'Rambut', 'Hiasan', 'Busana'] as const;
const PRATINJAU = [5, 16, 30, 50, 75];
/** Penyunting rupa. Dipakai saat membuat karakter dan di God Mode, untuk diri sendiri maupun orang lain. */
export function EditorRupa({ seed, gender, etnis, rupa, usia, looks, npc, set }: { seed: number; gender: Gender; etnis?: string; rupa: Rupa; /** usia sekarang; ikut ditampilkan di deret pratinjau */ usia?: number; looks?: number; npc?: boolean; set: (r: Rupa) => void }) {
  const [g, setG] = useState<typeof GRUP[number]>('Wajah'), r = rupaPenuh(seed, gender, rupa, etnis, npc), dasar: PropWajah = { seed, gender, etnis, looks, npc, mood: 62, age: 28 };
  const usiaLihat = usia === undefined ? PRATINJAU : [usia, ...PRATINJAU.filter(a => Math.abs(a - usia) > 6)].slice(0, 5).sort((a, b) => a - b);
  const tampil = (k: KunciRupa) => !(k === 'bulu' && gender === 'wanita') && !(k === 'kain' && !r.kepala) && !(k === 'uban' && r.rambut === 7);
  return <div class="rupa"><div class="tua-muda" aria-label="Pratinjau di beberapa usia">{usiaLihat.map(a => <figure key={a}><Face {...dasar} age={a} rupa={rupa} size={64} label={`Wajah di usia ${a} tahun`} /><figcaption>{a === usia ? `Kini, ${a}` : a} th</figcaption></figure>)}</div>
    <div class="seg" role="group" aria-label="Bagian yang diubah">{GRUP.map(x => <button type="button" key={x} aria-pressed={g === x} onClick={() => setG(x)}>{x}</button>)}</div>
    {KUNCI_RUPA.filter(k => CIRI[k].grup === g && tampil(k)).map(k => { const c = CIRI[k], urut = c.urut ?? c.pilih.map((_, i) => i); return <fieldset key={k}><legend>{c.nama}<b>{c.pilih[r[k]]}</b></legend>
      <div class={c.warna ? 'warna' : 'gaya'}>{urut.map(i => <button type="button" key={i} id={`rupa-${k}-${i}`} aria-pressed={r[k] === i} aria-label={`${c.nama}: ${c.pilih[i]}`} onClick={() => set({ ...rupa, [k]: i })}>{c.warna ? <i style={{ background: c.warna[i] }} /> : <><Face {...dasar} age={k === 'uban' ? 52 : k === 'kaca' && i === 0 ? 68 : 28} rupa={{ ...rupa, [k]: i }} size={58} dekat={g === 'Wajah' || g === 'Mata' || k === 'bulu'} /><span>{c.pilih[i]}</span></>}</button>)}</div></fieldset>; })}
    <Acts><Btn on={() => set(rupaAcak(Math.random, gender, r.kulit))}>Acak rupa</Btn><Btn off={!Object.keys(rupa).length} why="Masih alami" on={() => set({})}>Kembalikan rupa alami</Btn></Acts></div>;
}
