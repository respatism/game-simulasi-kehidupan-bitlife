import { int, pick, rnd } from '../core/util';
/** Kabur dari penjara: kamu melangkah 1, penjaga melangkah 2 (utamakan arah mendatar). */
export type P = [number, number];
export interface Maze { w: number; h: number; walls: string[]; you: P; guard: P; exit: P; best: number }
const D: P[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const wk = (x: number, y: number, d: number) => (d === 0 ? `h${x},${y}` : d === 2 ? `h${x},${y + 1}` : d === 3 ? `v${x},${y}` : `v${x + 1},${y}`);
export function open(m: Maze, a: P, d: number) { const [x, y] = [a[0] + D[d][0], a[1] + D[d][1]]; return x >= 0 && y >= 0 && x < m.w && y < m.h && !m.walls.includes(wk(a[0], a[1], d)); }
export const step = (a: P, d: number): P => [a[0] + D[d][0], a[1] + D[d][1]];
export function guardMove(m: Maze, g: P, y: P): P {
  let p = g; for (let i = 0; i < 2; i++) { const dx = Math.sign(y[0] - p[0]), dy = Math.sign(y[1] - p[1]); if (dx && open(m, p, dx > 0 ? 1 : 3)) p = step(p, dx > 0 ? 1 : 3); else if (dy && open(m, p, dy > 0 ? 2 : 0)) p = step(p, dy > 0 ? 2 : 0); } return p;
}
const eq = (a: P, b: P) => a[0] === b[0] && a[1] === b[1];
/** BFS atas (posisi kamu, posisi penjaga); -1 bila tak ada jalan. */
export function solve(m: Maze): number[] | null {
  const k = (a: P, b: P) => a[0] + a[1] * m.w + (b[0] + b[1] * m.w) * 100; const seen = new Set([k(m.you, m.guard)]); let q: { y: P; g: P; path: number[] }[] = [{ y: m.you, g: m.guard, path: [] }];
  while (q.length) { const nx: typeof q = []; for (const s of q) for (let d = 0; d < 5; d++) { if (d < 4 && !open(m, s.y, d)) continue; const y = d < 4 ? step(s.y, d) : s.y; if (eq(y, s.g)) continue; const path = [...s.path, d]; if (eq(y, m.exit)) return path; const g = guardMove(m, s.g, y); if (eq(g, y)) continue; const id = k(y, g); if (!seen.has(id)) { seen.add(id); nx.push({ y, g, path }); } } q = nx; }
  return null;
}
export function makeMaze(seed: number, level = 0): Maze {
  const r = { rng: seed | 0 }; const w = 6 + Math.min(2, level), h = 6; let easy: Maze | null = null;
  for (let t = 0; t < 400; t++) {
    const walls = new Set<string>(); const n = Math.round(w * h * (0.42 + rnd(r) * 0.2));
    for (let i = 0; i < n; i++) walls.add(rnd(r) < 0.5 ? `v${int(r, 1, w - 1)},${int(r, 0, h - 1)}` : `h${int(r, 0, w - 1)},${int(r, 1, h - 1)}`);
    const m: Maze = { w, h, walls: [...walls], you: [int(r, 0, w - 1), int(r, 0, h - 1)], guard: [int(r, 0, w - 1), int(r, 0, h - 1)], exit: pick(r, [[w - 1, 0], [0, h - 1], [w - 1, h - 1], [0, 0]] as P[]), best: 0 };
    if (eq(m.you, m.guard) || eq(m.you, m.exit)) continue; const s = solve(m); if (!s) continue; m.best = s.length; if (s.length >= 8 + level * 2) return m; if (!easy || s.length > easy.best) easy = m;
  }
  return easy ?? { w, h, walls: [], you: [0, 0], guard: [w - 1, h - 1], exit: [0, 1], best: 1 };
}
