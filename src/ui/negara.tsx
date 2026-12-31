import type { JSX } from 'preact';
import { COUNTRIES } from '../data/world';
import { WILAYAH } from '../data/lore';
export const OpsiNegara = ({ kecuali }: { kecuali?: string }) => <>{WILAYAH.map(([w, ks]) => <optgroup key={w} label={w}>{ks.filter(k => k !== kecuali).map(k => <option key={k} value={k}>{COUNTRIES[k].name}</option>)}</optgroup>)}</>;

/* ---------- bendera sederhana, kanvas 28 × 18 ---------- */
const h = (...c: string[]) => <>{c.map((f, i) => <rect key={i} y={(18 / c.length) * i} width="28" height={18 / c.length + 0.1} fill={f} />)}</>;
const v = (...c: string[]) => <>{c.map((f, i) => <rect key={i} x={(28 / c.length) * i} width={28 / c.length + 0.1} height="18" fill={f} />)}</>;
const star = (x: number, y: number, r: number, f: string) => <path fill={f} d={Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.4 : r; return `${i ? 'L' : 'M'}${(x + q * Math.cos(a)).toFixed(2)} ${(y + q * Math.sin(a)).toFixed(2)}`; }).join('') + 'Z'} />;
const moon = (x: number, y: number, r: number, f: string, bg: string) => <><circle cx={x} cy={y} r={r} fill={f} /><circle cx={x + r * 0.35} cy={y} r={r * 0.8} fill={bg} /></>;
const union = <><rect width="28" height="18" fill="#1f3a7d" /><path d="M0 0L28 18M28 0L0 18" stroke="#fff" stroke-width="3.6" /><path d="M0 0L28 18M28 0L0 18" stroke="#c8202f" stroke-width="1.3" /><path d="M14 0V18M0 9H28" stroke="#fff" stroke-width="6" /><path d="M14 0V18M0 9H28" stroke="#c8202f" stroke-width="3.4" /></>;
const FLAG: Record<string, () => JSX.Element> = {
  id: () => h('#d3202f', '#fff'), my: () => <>{h(...Array.from({ length: 14 }, (_, i) => (i % 2 ? '#fff' : '#cc1f2d')))}<rect width="14" height="10.300" fill="#16246b" />{moon(5.5, 5.2, 3.4, '#fc0', '#16246b')}{star(10, 5.2, 2.6, '#fc0')}</>,
  sg: () => <>{h('#e0263a', '#fff')}{moon(6, 4.5, 3, '#fff', '#e0263a')}{[0, 1, 2, 3, 4].map(i => <g key={i}>{star(10 + 1.7 * Math.sin(i * 1.257), 4.5 - 1.7 * Math.cos(i * 1.257), 0.75, '#fff')}</g>)}</>,
  ph: () => <>{h('#1d3f94', '#ce1f33')}<path d="M0 0L14 9L0 18Z" fill="#fff" /><circle cx="4.700" cy="9" r="2.200" fill="#f9c92c" /></>, th: () => <><rect width="28" height="18" fill="#a51931" /><rect y="3" width="28" height="12" fill="#fff" /><rect y="6" width="28" height="6" fill="#2d2a4a" /></>,
  vn: () => <><rect width="28" height="18" fill="#da251d" />{star(14, 9.3, 5.4, '#ff0')}</>, cn: () => <><rect width="28" height="18" fill="#de2910" />{star(5, 5, 3.3, '#ffde00')}{([[10, 2], [12, 4], [12, 7], [10, 9]] as const).map(([x, y]) => <g key={y}>{star(x, y, 1.1, '#ffde00')}</g>)}</>,
  jp: () => <><rect width="28" height="18" fill="#fff" /><circle cx="14" cy="9" r="5.200" fill="#bc002d" /></>, kr: () => <><rect width="28" height="18" fill="#fff" /><circle cx="14" cy="9" r="4.400" fill="#0f4c9c" /><path d="M9.600 9a4.400 4.400 0 0 1 8.800 0a2.200 2.200 0 0 1-4.400 0a2.200 2.200 0 0 0-4.400 0Z" fill="#cd2e3a" /><path d="M5 3l2.500 2.500M23 3l-2.500 2.500M5 15l2.500-2.500M23 15l-2.500-2.500" stroke="#222" stroke-width="2.200" /></>,
  in: () => <>{h('#f93', '#fff', '#138808')}<circle cx="14" cy="9" r="2.200" fill="none" stroke="#0a2f8a" stroke-width=".9" /><circle cx="14" cy="9" r=".6" fill="#0a2f8a" /></>, sa: () => <><rect width="28" height="18" fill="#0c6b38" /><path d="M8 12.500H20M9.500 11.500v2" stroke="#fff" stroke-width="1.100" /></>,
  tr: () => <><rect width="28" height="18" fill="#e30a17" />{moon(10.5, 9, 4.4, '#fff', '#e30a17')}{star(17, 9, 2.3, '#fff')}</>, gb: () => union, nl: () => h('#ae1c28', '#fff', '#21468b'), fr: () => v('#1b3f94', '#fff', '#ed2939'), de: () => h('#111', '#d00', '#fc0'), it: () => v('#009246', '#fff', '#ce2b37'),
  us: () => <>{h(...Array.from({ length: 13 }, (_, i) => (i % 2 ? '#fff' : '#b22234')))}<rect width="12" height="9.700" fill="#3c3b6e" />{[0, 1, 2, 3, 4, 5].map(i => <circle key={i} cx={2 + (i % 3) * 4} cy={3 + Math.floor(i / 3) * 4} r=".9" fill="#fff" />)}</>,
  br: () => <><rect width="28" height="18" fill="#009b3a" /><path d="M14 2L26 9L14 16L2 9Z" fill="#fedf00" /><circle cx="14" cy="9" r="3.800" fill="#002776" /><path d="M10.400 8q4-.8 7 2" stroke="#fff" stroke-width=".8" fill="none" /></>, mx: () => <>{v('#006847', '#fff', '#ce1126')}<circle cx="14" cy="9" r="2" fill="#8a5a2b" /></>, ar: () => <>{h('#74acdf', '#fff', '#74acdf')}<circle cx="14" cy="9" r="1.900" fill="#f6b40e" /></>,
  au: () => <><rect width="28" height="18" fill="#1b2f77" /><g transform="scale(.5)">{union}</g>{star(7, 13.6, 2.2, '#fff')}{([[21, 3.5], [21, 14.5], [17.5, 8], [24.5, 7]] as const).map(([x, y]) => <g key={x}>{star(x, y, 1.4, '#fff')}</g>)}</>,
  eg: () => <>{h('#ce1126', '#fff', '#111')}<path d="M12.300 7h3.400l-.6 4h-2.200Z" fill="#c09300" /></>, ng: () => v('#008753', '#fff', '#008753'), ke: () => <><rect width="28" height="18" fill="#fff" /><rect width="28" height="5" fill="#111" /><rect y="6" width="28" height="6" fill="#b01c2e" /><rect y="13" width="28" height="5" fill="#0a6b35" /><ellipse cx="14" cy="9" rx="2.600" ry="5.400" fill="#b01c2e" stroke="#fff" stroke-width=".8" /></>,
};
export const BenderaIsi = ({ co }: { co: string }) => (FLAG[co] ?? FLAG.id)();
export const Bendera = ({ co }: { co: string }) => <svg class="bendera" viewBox="0 0 28 18" preserveAspectRatio="none" role="img" aria-label={`Bendera ${COUNTRIES[co]?.name}`}><BenderaIsi co={co} /></svg>;

/* ---------- landmark, kanvas 80 × 60, alas di y = 60 ---------- */
const P = (d: string, f: string) => <path d={d} fill={f} />;
const MARK: Record<string, () => JSX.Element> = {
  id: () => <>{P('M4 60V52H76V60ZM12 52V44H68V52ZM20 44V36H60V44Z', '#77736b')}{P('M28 36q0-16 12-18q12 2 12 18ZM38 19h4V8h-4Z', '#8f8a80')}{P('M8 52q0-7 4-7t4 7ZM64 52q0-7 4-7t4 7ZM18 44q0-7 4-7t4 7ZM54 44q0-7 4-7t4 7Z', '#8f8a80')}</>,
  my: () => <>{P('M20 60V24l3-6h8l3 6V60ZM46 60V24l3-6h8l3 6V60Z', '#a9b7c2')}{P('M26 18L27 2L28 18ZM52 18L53 2L54 18ZM34 34H46V38H34Z', '#8798a5')}{P('M20 30H34V32H20ZM20 42H34V44H20ZM46 30H60V32H46ZM46 42H60V44H46Z', '#6e808e')}</>,
  sg: () => <>{P('M12 60L15 22H25L26 60ZM33 60L34 22H45L46 60ZM54 60L55 22H65L68 60Z', '#c9d3da')}{P('M4 22Q10 13 40 14Q72 14 78 18L72 23H8Z', '#8395a1')}</>,
  ph: () => <>{P('M0 60L34 12Q40 8 46 12L80 60Z', '#6d8a78')}{P('M34 12Q40 8 46 12L51 19Q44 15 40 20Q35 15 29 19Z', '#cfd8d2')}{P('M36 9q-3-6 4-8q8 2 3 8Z', '#fff9')}</>,
  th: () => <>{P('M14 60V54H66V60ZM20 54V48H60V54Z', '#c98b1f')}{P('M24 48Q26 30 36 26L40 0L44 26Q54 30 56 48Z', '#efb93a')}{P('M6 60V44L10 34L14 44V60ZM66 60V44L70 34L74 44V60Z', '#d79a28')}</>,
  vn: () => <>{P('M22 60V48H58V60ZM26 46V34H54V46ZM30 32V20H50V32Z', '#b98a4b')}{P('M12 48Q22 46 26 40H54Q58 46 68 48L66 50H14ZM18 34Q26 32 30 26H50Q54 32 62 34L60 36H20ZM24 20Q34 17 40 6Q46 17 56 20L54 22H26Z', '#a3362b')}</>,
  cn: () => <>{P('M8 60V54H72V60Z', '#d9d2c3')}{P('M20 54V44H60V54ZM26 38V30H54V38ZM32 24V18H48V24Z', '#b5342c')}{P('M12 44L24 36H56L68 44ZM19 30L30 22H50L61 30ZM26 18L40 5L54 18ZM38 6h4V0h-4Z', '#2f5f8f')}</>,
  jp: () => <>{P('M-12 60L24 16Q32 10 40 16L76 60Z', '#7d92ad')}{P('M24 16Q32 10 40 16L47 25L39 21L32 27L25 21L17 25Z', '#fff')}{P('M44 60V30h5V60ZM68 60V30h5V60ZM38 24Q58 29 79 24V29Q58 33 38 29ZM42 36H75V40H42Z', '#c9392b')}</>,
  kr: () => <>{P('M8 60V44H72V60Z', '#b8aea0')}{P('M18 44V34H62V44ZM26 26V18H54V26Z', '#a43c2f')}{P('M6 36Q16 34 22 26H58Q64 34 74 36L70 38H10ZM14 18Q24 16 30 8H50Q56 16 66 18L62 20H18Z', '#33584f')}{P('M34 60V52a6 6 0 0 1 12 0v8Z', '#4a3a30')}</>,
  in: () => <>{P('M14 60V36H66V60ZM4 60V20h4V60ZM72 60V20h4V60Z', '#f4eee2')}{P('M26 36Q20 18 40 8Q60 18 54 36ZM39 9h2V0h-2ZM16 36q0-8 5-9q5 1 5 9ZM54 36q0-8 5-9q5 1 5 9ZM3 20l3-6l3 6ZM71 20l3-6l3 6Z', '#e4dac8')}{P('M33 60V48Q34 42 40 39Q46 42 47 48V60ZM18 56V46h7V56ZM55 56V46h7V56Z', '#b3a68e')}</>,
  sa: () => <>{P('M30 60V10L36 2Q40 18 44 2L50 10V60Z', '#8fa6b0')}{P('M36 9H44V12H36Z', '#5f7883')}{P('M12 60V34h3V60ZM66 60V38h3V60Z', '#7a5a35')}{P('M13 34q-12-6-13 4q8-6 13-2q5-4 13 2q-1-10-13-4ZM67 38q-12-6-13 4q8-6 13-2q5-4 13 2q-1-10-13-4Z', '#4f8a4b')}</>,
  tr: () => <>{P('M16 60V42H64V60ZM4 60V16L6 6L8 16V60ZM72 60V16L74 6L76 16V60Z', '#c9bba6')}{P('M22 42Q22 20 40 18Q58 20 58 42ZM39 18V10h2v8ZM12 44q0-9 8-9t8 9ZM52 44q0-9 8-9t8 9Z', '#7f95a3')}{P('M35 60V52a5 5 0 0 1 10 0v8Z', '#75664f')}</>,
  gb: () => <>{P('M28 60V18H44V60Z', '#c9a565')}{P('M26 18H46V14L36 -4L26 14Z', '#5d6b63')}<circle cx="36" cy="25" r="5.500" fill="#fffbe8" />{P('M35.500 21h1v4h3v1h-4Z', '#333')}{P('M44 60V44H78V60Z', '#b8955a')}{P('M48 44l2-6l2 6ZM58 44l2-6l2 6ZM68 44l2-6l2 6Z', '#a07f49')}</>,
  nl: () => <>{P('M28 60L33 26H47L52 60Z', '#8a5a3a')}{P('M31 26Q40 12 49 26Z', '#4b3325')}<path d="M40 24L16 2M40 24L64 2M40 24L18 48M40 24L62 48" stroke="#f3ead8" stroke-width="4" />{P('M37 60V50h6V60Z', '#3b2519')}</>,
  fr: () => <>{P('M18 60Q34 40 38 4L40 -4L42 4Q46 40 62 60H52Q48 48 40 48Q32 48 28 60Z', '#7a6a58')}{P('M28 40H52V43H28ZM34 22H46V25H34Z', '#5c4f41')}</>,
  de: () => <>{P('M8 26H72V34H8ZM4 56H76V60H4Z', '#cdb993')}{P('M10 34h6V56h-6ZM22 34h6V56h-6ZM34 34h5V56h-5ZM45 34h5V56h-5ZM54 34h6V56h-6ZM65 34h6V56h-6ZM26 20H54V26H26Z', '#b8a27a')}{P('M32 20l2-8h4l2 4l3-6l3 6h3v4Z', '#55796c')}</>,
  it: () => <><g transform="rotate(7 24 60)">{P('M14 60V10H34V60ZM17 10V3H31V10Z', '#efe6d4')}{P('M14 18H34V20H14ZM14 27H34V29H14ZM14 36H34V38H14ZM14 45H34V47H14Z', '#b7a98d')}</g>{P('M50 60V40q15-8 30 0V60Z', '#d2b487')}{P('M53 60V52a3 3 0 0 1 6 0v8ZM62 60V52a3 3 0 0 1 6 0v8ZM71 60V52a3 3 0 0 1 6 0v8Z', '#8f7650')}</>,
  us: () => <><path d="M-6 40Q18 40 20 8Q40 50 60 8Q62 40 86 40" stroke="#c1452f" stroke-width="2" fill="none" />{P('M17 60V4h6V60ZM57 60V4h6V60ZM-10 46H90V50H-10Z', '#c1452f')}<path d="M30 27V46M40 30V46M50 27V46M8 38V46M72 38V46" stroke="#c1452f" stroke-width="1" /></>,
  br: () => <>{P('M4 60Q20 54 30 34Q40 22 50 34Q60 54 76 60Z', '#3f7d4d')}{P('M38 28L39 8H41L42 28ZM26 10H54V13H26Z', '#f1efe8')}<circle cx="40" cy="6" r="2.600" fill="#f1efe8" /></>,
  mx: () => <>{P('M4 60V52H76V60ZM11 52V44H69V52ZM18 44V36H62V44ZM25 36V28H55V36ZM31 28V18H49V28Z', '#c4a36a')}{P('M35 60V28H45V60Z', '#a78751')}{P('M37 28V21h6v7Z', '#5a4526')}</>,
  ar: () => <>{P('M34 60L36 4L40 -4L44 4L46 60Z', '#ece8de')}{P('M40 -4L44 4L46 60H40Z', '#c9c4b6')}{P('M20 60V56H60V60Z', '#8fb07a')}</>,
  au: () => <>{P('M4 60V54H76V60Z', '#b99c7a')}{P('M8 54Q10 34 26 26Q32 40 28 54ZM24 54Q28 26 46 14Q54 34 46 54ZM44 54Q48 32 62 24Q70 40 62 54ZM62 54Q64 42 74 38Q78 46 74 54Z', '#fbf8f0')}{P('M28 54Q32 40 26 26Q30 40 24 54ZM46 54Q54 34 46 14Q49 36 42 54ZM62 54Q70 40 62 24Q65 40 58 54Z', '#cfc8b8')}</>,
  eg: () => <>{P('M-4 60L26 18L56 60Z', '#e0b45f')}{P('M26 18L56 60H34Z', '#b98a3b')}{P('M42 60L62 32L84 60Z', '#d6a850')}{P('M62 32L84 60H68Z', '#a97c33')}</>,
  ng: () => <>{P('M10 60Q10 22 30 18Q52 14 60 34Q66 48 66 60Z', '#8d7a6b')}{P('M26 24q3 16 0 30M40 20q4 18 1 38', '#75645780')}{P('M69 60Q68 44 72 32L75 33Q72 46 73 60Z', '#7a5a35')}{P('M73 32q-14-6-15 5q9-7 15-3q5-4 12 3q0-12-12-5Z', '#3f8a4d')}</>,
  ke: () => <>{P('M-6 60L22 26L30 32L40 22L78 60Z', '#7f8fa0')}{P('M22 26L30 32L40 22L47 29L40 32L34 38L28 34L20 38L15 34Z', '#fff')}{P('M56 60Q58 44 50 34L53 33L58 42L64 32L67 33Q59 46 61 60Z', '#5a3d22')}{P('M36 33Q44 22 60 22Q76 22 82 33Q60 28 36 33Z', '#5b7f35')}</>,
};
export const Landmark = ({ co }: { co: string }) => (MARK[co] ?? MARK.id)();
