import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause } from 'lucide-preact';
import { useEffect, useState } from 'preact/hooks';
import { guardMove, makeMaze, open, step, type P } from '../minigame/maze';
import { escapeResult } from '../systems/crime';
import { Btn, Modal } from './kit';
import { life, paint, run, ui } from './store';
import { sfx } from './sfx';
export function MazeModal() {
  const s = life(); const [m] = useState(() => makeMaze(s.rng, s.crime.escapes)); const [you, setY] = useState<P>(m.you); const [g, setG] = useState<P>(m.guard); const [end, setEnd] = useState<'' | 'win' | 'lose'>(''); const [n, setN] = useState(0);
  const mv = (d: number) => { if (end || (d < 4 && !open(m, you, d))) return; const y = d < 4 ? step(you, d) : you; setY(y); setN(n + 1); if (y[0] === m.exit[0] && y[1] === m.exit[1]) { setEnd('win'); sfx('good'); return; } const q = guardMove(m, g, y); setG(q); if (q[0] === y[0] && q[1] === y[1] || y[0] === g[0] && y[1] === g[1]) { setEnd('lose'); sfx('bad'); } else sfx('tap'); };
  useEffect(() => { const k = (e: KeyboardEvent) => { const d = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(e.key); if (d >= 0) { e.preventDefault(); mv(d); } else if (e.key === '.') mv(4); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); });
  const fin = () => { ui.maze = false; run(x => escapeResult(x, end === 'win')); paint(); }; const c = 40;
  const B = ({ d, l, children }: { d: number; l: string; children: preact.ComponentChildren }) => <button type="button" class={`btn d${d}`} aria-label={l} disabled={!!end || (d < 4 && !open(m, you, d))} onClick={() => mv(d)}>{children}</button>;
  return <Modal label="Kabur dari penjara"><div class="mz"><div><h2>Kabur dari penjara</h2><p>Capai pintu hijau. Setiap kamu melangkah sekali, penjaga melangkah dua kali dan selalu mendahulukan arah kiri-kanan. Pakai tembok untuk menjebaknya.</p></div>
    <svg class="maze" viewBox={`-3 -3 ${m.w * c + 6} ${m.h * c + 6}`} role="img" aria-label="Denah penjara"><rect width={m.w * c} height={m.h * c} class="floor" />{Array.from({ length: m.w * m.h }, (_, i) => <rect key={i} x={(i % m.w) * c + 1} y={Math.floor(i / m.w) * c + 1} width={c - 2} height={c - 2} class="tile" />)}<rect x={m.exit[0] * c + 4} y={m.exit[1] * c + 4} width={c - 8} height={c - 8} rx="4" class="exit" />
      {m.walls.map(w => { const [x, y] = w.slice(1).split(',').map(Number); return <path key={w} class="wall" d={w[0] === 'v' ? `M${x * c} ${y * c}v${c}` : `M${x * c} ${y * c}h${c}`} />; })}<rect width={m.w * c} height={m.h * c} class="rim" />
      <g class="pawn" style={{ transform: `translate(${g[0] * c}px,${g[1] * c}px)` }}><path d="M8 34c0-10 5-13 12-13s12 3 12 13Z" fill="#23406e" /><circle cx="20" cy="16" r="7" fill="#eabf95" /><path d="M11 13q9-9 18 0Z" fill="#16294a" /></g><g class="pawn" style={{ transform: `translate(${you[0] * c}px,${you[1] * c}px)` }}><path d="M8 34c0-10 5-13 12-13s12 3 12 13Z" fill="#e8762c" /><path d="M9 29h22M12 24h16" stroke="#fff" stroke-width="2" /><circle cx="20" cy="15" r="7" fill="#eabf95" /></g></svg>
    <div>{end ? <><p><b>{end === 'win' ? `Kamu lolos dalam ${n} langkah!` : 'Kamu tertangkap.'}</b></p><Btn kind="main" wide on={fin}>Lanjut</Btn></> : <div class="pad"><B d={0} l="Atas"><ArrowUp /></B><B d={3} l="Kiri"><ArrowLeft /></B><B d={4} l="Tunggu"><Pause /></B><B d={1} l="Kanan"><ArrowRight /></B><B d={2} l="Bawah"><ArrowDown /></B></div>}
    {!end && <p><small>Langkah {n}. Jalur terpendek {m.best} langkah. Menyerah dihitung tertangkap.</small> <button type="button" class="link" onClick={() => setEnd('lose')}>Menyerah</button></p>}</div></div></Modal>;
}
