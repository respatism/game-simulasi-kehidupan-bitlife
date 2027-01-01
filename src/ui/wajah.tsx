import type { ComponentChildren } from 'preact';
import type { Gender, Life, Person, Rupa, TreeNode } from '../core/types';
import { IRIS, KAIN, KULIT, RAMBUT, rupaPenuh, urai } from '../data/rupa';
/** Potret prosedural. Proporsi, kulit, rambut, raut, dan busana dihitung dari usia, rupa, penampilan, kesehatan, dan suasana hati. */
type Raut = 'tawa' | 'senang' | 'senyum' | 'datar' | 'sedih' | 'tangis' | 'marah' | 'tersipu' | 'kagum' | 'dingin';
export interface PropWajah { seed: number; gender: Gender; age: number; mood?: number; dead?: boolean; size?: number; /** penampilan 0–100; hanya berpengaruh pada orang dewasa */ looks?: number; health?: number; rupa?: Rupa; etnis?: string; rasa?: string | null; kerja?: string; npc?: boolean; label?: string; /** potong dekat ke wajah, untuk contoh ciri kecil */ dekat?: boolean }

/* ---------- alat ---------- */
const hex = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const campur = (a: string, b: string, t: number) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join(''); };
/** usia: lebar kepala, tinggi atas, tinggi bawah, pusat kepala, rahang, setengah bahu, puncak badan, jari mata, letak mata */
const TUMBUH: number[][] = [
  [0, 26, 24.5, 20, 60, 0.84, 19, 84, 4.5, 4.5], [2, 25.5, 24.5, 20.5, 58, 0.84, 20, 83.5, 4.5, 4], [5, 24.3, 24.5, 22, 55, 0.79, 23, 83, 4.4, 3.5], [10, 23, 24, 23, 52, 0.73, 25.5, 82, 4.1, 2.8], [14, 21.8, 24.2, 24.6, 48.7, 0.67, 28, 81, 3.8, 2],
  [18, 21, 24.5, 26, 45.5, 0.62, 31, 79.5, 3.6, 1.4], [35, 21, 24.5, 26, 45.5, 0.63, 32.5, 79, 3.5, 1.4], [55, 21.6, 24.5, 26.3, 45.8, 0.69, 32.5, 79.5, 3.3, 1.5], [72, 21.2, 24, 26.3, 47, 0.7, 30.5, 81, 3, 1.6], [95, 20.2, 23.5, 25.8, 49, 0.66, 28, 82.5, 2.7, 1.6]];
const ukur = (u: number) => { const i = Math.max(1, TUMBUH.findIndex(x => x[0] >= u)), b = TUMBUH[u > 95 ? TUMBUH.length - 1 : i], a = TUMBUH[u > 95 ? TUMBUH.length - 1 : i - 1]; const t = b === a ? 0 : Math.min(1, (u - a[0]) / (b[0] - a[0])); return a.map((v, k) => v + (b[k] - v) * t); };
const RASA: Record<string, Raut> = { bahagia: 'senang', terharu: 'tangis', tertawa: 'tawa', hangat: 'senyum', kagum: 'kagum', tersipu: 'tersipu', lega: 'senyum', luluh: 'senyum', biasa: 'datar', canggung: 'datar', bosan: 'dingin', dingin: 'dingin', curiga: 'dingin', cemburu: 'marah', kecewa: 'sedih', tersinggung: 'marah', marah: 'marah', murka: 'marah', sedih: 'sedih' };
const raut = (m: number): Raut => (m > 88 ? 'tawa' : m > 70 ? 'senang' : m > 48 ? 'senyum' : m > 30 ? 'datar' : m > 12 ? 'sedih' : 'tangis');

/* ---------- rambut: kepala baku berpusat di (50, 45), puncak 20.5, pelipis 29 dan 71 ---------- */
const ATAS = 'M28.5 48C24.5 27 33 14.5 50 14.5S75.500 27 71.500 48';
const SAMPING = 'M28 52C23 27 32 13.500 50 13.500S77 27 72 52C71.500 42 67 34 58 28C52 35 39 38 31.500 40C30 44 29 47 28 52Z', TENGAH = 'M28 52C23 27 32 13.500 50 13.500S77 27 72 52C70 41 62 31 50 25C38 31 30 41 28 52Z', PONI = 'M28 50C23 27 32 13.500 50 13.500S77 27 72 50L70.500 41Q50 36.500 29.500 41Z', TARIK = 'M28.500 45C25 27 33 13.800 50 13.800S75 27 71.500 45C69 33 60 27.500 50 27.500S31 33 28.500 45Z';
const ikal = (n: number, r: number, x: number, y: number, a: number, b: number, c: number) => Array.from({ length: n }, (_, i) => { const t = Math.PI * (a + ((b - a) * i) / (n - 1)); return <circle key={i} cx={50 + Math.cos(t) * x} cy={y - Math.sin(t) * c} r={r} />; });
function rambutBelakang(k: number, h: string, gelap: string): ComponentChildren {
  switch (k) {
    case 3: return <g fill={gelap}>{ikal(9, 6, 21, 40, -0.05, 1.05, 21)}</g>;
    case 6: return <path d="M27 38C21 58 24 72 31 80H69C76 72 79 58 73 38Z" fill={gelap} />;
    case 9: return <path d="M26 42C19 64 21 86 24 98H76C79 86 81 64 74 42C72 10 28 10 26 42Z" fill={gelap} />;
    case 10: return <path d="M25.500 40C20 56 22 68 27 74H73C78 68 80 56 74.500 40C74 9 26 9 25.500 40Z" fill={gelap} />;
    case 11: return <><path d="M60 17C82 8 92 30 86 52C84 62 82 70 85 78C74 76 73 60 74 50C75 38 70 28 60 26Z" fill={h} /><path d="M66 20C80 22 82 40 79 58" stroke={gelap} stroke-width="1.2" fill="none" /></>;
    case 12: return <><circle cx="50" cy="12" r="9.500" fill={h} /><path d="M43 11Q50 5 57 11M44 15Q50 10 56 15" stroke={gelap} fill="none" stroke-width="1.100" /></>;
    case 13: return <g fill={h}><path d="M27 34C14 34 11 50 15 66C17 72 21 72 23 66C26 56 24 46 30 42Z" /><path d="M73 34C86 34 89 50 85 66C83 72 79 72 77 66C74 56 76 46 70 42Z" /></g>;
    case 14: return <path d="M27 40C24 58 28 68 32 74H68C72 68 76 58 73 40Z" fill={gelap} />;
    case 15: return <path d="M26 38C17 46 24 54 18 62C14 70 24 76 20 86C20 94 28 97 32 96H68C72 97 80 94 80 86C76 76 86 70 82 62C76 54 83 46 74 38C70 8 30 8 26 38Z" fill={gelap} />;
    case 16: return <g fill={h}><circle cx="50" cy="32" r="29" />{ikal(13, 7, 27, 36, -0.12, 1.12, 27)}</g>;
    case 18: return <g stroke={h} stroke-width="5" stroke-linecap="round" fill="none">{[24, 30, 70, 76].map((x, i) => <path key={i} d={`M${x < 50 ? 31 : 69} 32C${x - (x < 50 ? 3 : -3)} 46 ${x + (i % 2 ? 2 : -2)} 60 ${x} ${i % 3 ? 82 : 76}`} />)}</g>;
    default: return null;
  }
}
function rambutDepan(k: number, h: string, gelap: string, kilau: string): ComponentChildren {
  const s = (d: string, w = 1) => <path d={d} stroke={gelap} stroke-width={w} fill="none" stroke-linecap="round" opacity=".7" />, j = (d: string) => <path d={d} fill={h} />, kil = (d = 'M36 24Q44 18.500 54 19.500') => <path d={d} stroke={kilau} stroke-width="2" fill="none" stroke-linecap="round" opacity=".5" />;
  switch (k) {
    case 0: return <>{j('M28.500 46C25.500 28 34 17 50 17S74.500 28 71.500 46C70.500 37 68 32.500 65 30Q50 25 35 30C32 32.500 29.500 37 28.500 46Z')}{kil('M38 23Q44 20.500 52 20.500')}</>;
    case 1: return <>{j(ATAS + 'L70 41Q67 32 59 28.500Q45 35 33 31.500Q30.500 37 30 42Z')}{s('M60 17Q62 23 59 28')}{kil()}</>;
    case 2: return <>{j('M28.500 45C27 32 29 25 33 22C36 9 62 5 70 14C76 21 73 34 71.500 45C70.500 37 68.500 32 65 29.500C55 32 45 28.500 36.500 30C32 33 29.500 38 28.500 45Z')}{s('M38 23C44 14 56 12 66 16M42 27C48 20 56 18 67 21')}{kil('M40 18Q48 11.500 58 11.500')}</>;
    case 3: return <g fill={h}>{ikal(9, 6, 18, 31, 0.02, 0.98, 12)}{ikal(6, 5.5, 12, 27, 0.05, 0.95, 5)}<g fill={kilau} opacity=".35">{ikal(5, 1.5, 13, 27, 0.35, 0.95, 9)}</g></g>;
    case 4: return <>{j('M28 46C25 33 27 26 31 23L28 17L37 18L37 10L46 14L52 7L57 14L66 11L66 19L74 20L70 26C74 31 73 39 72 46L68 36L64 40L60 31L54 38L48 30L42 38L37 32L32 40Z')}{s('M40 20L44 27M56 17L55 26')}</>;
    case 5: return <>{j(ATAS + 'L70 42C66 41 62 37 60 31C57 37 53 39 48 33C45 39 37 41 30 42Z')}{s('M49 16C46 22 47 28 48 33')}{kil()}</>;
    case 6: return <>{j(TENGAH)}{j('M28.500 46C25 58 26 70 30 78C33 70 32 58 31.500 46ZM71.500 46C75 58 74 70 70 78C67 70 68 58 68.500 46Z')}{s('M50 15V25')}{kil('M33 29Q36 22 43 19')}</>;
    case 7: return <path d="M37 25Q44 20.500 52 21.500" stroke="#fff" stroke-width="2.500" fill="none" stroke-linecap="round" opacity=".4" />;
    case 8: return <>{j('M28.500 47C25 39 26 31 30 27C30 34 29.500 40 31 46ZM71.500 47C75 39 74 31 70 27C70 34 70.500 40 69 46Z')}{s('M38 23Q50 17.500 62 23M40 26Q50 21.500 60 26', 0.7)}</>;
    case 9: return <>{j(SAMPING)}{j('M28.500 48C23 62 24 80 27 92C33 82 32 62 31.500 48ZM71.500 48C77 62 76 80 73 92C67 82 68 62 68.500 48Z')}{s('M58 17Q61 23 58 28')}{kil()}</>;
    case 10: return <>{j(PONI)}{j('M28.500 46C24 56 25 66 28 72C33 66 32 56 31.500 46ZM71.500 46C76 56 75 66 72 72C67 66 68 56 68.500 46Z')}{s('M42 27L41 37M50 26V37M58 27L59 37')}{kil()}</>;
    case 11: return <>{j(SAMPING)}{s('M58 17C64 18 68 24 70 32')}{kil()}</>;
    case 12: return <>{j(TARIK)}{s('M50 15C40 18 33 27 31 36M50 15C60 18 67 27 69 36')}{kil()}</>;
    case 13: return <>{j(TENGAH)}{s('M50 15V25')}{kil('M34 28Q37 22 43 19')}<g fill="#e5506d"><circle cx="27" cy="37" r="2.600" /><circle cx="73" cy="37" r="2.600" /></g></>;
    case 14: return <>{j(SAMPING)}<g fill={h} stroke={gelap} stroke-width=".8">{[54, 61, 68, 75, 82].map((y, i) => <ellipse key={y} cx={73 - i * 0.6} cy={y} rx={5 - i * 0.45} ry="4.600" />)}</g><circle cx="70" cy="88" r="2.400" fill="#e5506d" />{kil()}</>;
    case 15: return <>{j(SAMPING)}{j('M29 46C20 54 29 62 23 70C20 78 27 84 27 92C35 84 29 76 33 68C36 60 30 54 32 46ZM71 46C80 54 71 62 77 70C80 78 73 84 73 92C65 84 71 76 67 68C64 60 70 54 68 46Z')}{kil()}</>;
    case 16: return <g fill={h}>{ikal(9, 6, 20, 32, 0, 1, 9)}<g fill={kilau} opacity=".28">{ikal(7, 1.8, 21, 24, 0.2, 0.95, 14)}</g></g>;
    case 17: return <>{j('M28 52C23 27 31 13.500 50 13.500S77 24 72 48C70 41 68 36 64 32C54 41 42 42 32 41L31 50Z')}{j('M69 40C72 46 72 52 70 57L68 48Z')}{s('M62 18C56 26 46 32 34 36')}{kil()}</>;
    case 18: return <>{j(TARIK)}<g stroke={gelap} stroke-width="1.100" fill="none">{[36, 43, 50, 57, 64].map(x => <path key={x} d={`M${x} ${17 + Math.abs(x - 50) * 0.25}Q${50 + (x - 50) * 1.25} 23 ${50 + (x - 50) * 1.3} ${28 + Math.abs(x - 50) * 0.3}`} />)}</g></>;
    default: return null;
  }
}
function tutupKepala(k: number, w: string): ComponentChildren {
  const g = campur(w, '#000000', 0.22), t = campur(w, '#ffffff', 0.35);
  switch (k) {
    case 1: return <><path fill-rule="evenodd" d="M50 11.500C25 11.500 22.500 34 23.500 50C24 66 18 78 12 90Q50 106 88 90C82 78 76 66 76.500 50C77.500 34 75 11.500 50 11.500ZM50 25.500C63.500 25.500 68.500 35 68.500 46.500C68.500 60 60 72.500 50 72.500S31.500 60 31.500 46.500C31.500 35 36.500 25.500 50 25.500Z" fill={w} /><path d="M31.500 46.500C31.500 60 40 72.500 50 72.500S68.500 60 68.500 46.500M30 60C34 78 52 84 74 82M27 68C34 86 50 92 66 92" stroke={g} stroke-width="1.200" fill="none" /><path d="M33 27Q40 17 52 16.500" stroke={t} stroke-width="2" fill="none" stroke-linecap="round" opacity=".6" /></>;
    case 2: return <><path d="M28.500 33L33 12.500Q50 8 67 12.500L71.500 33Q50 26 28.500 33Z" fill={w} /><path d="M28.500 33Q50 26 71.500 33L70.700 29Q50 22 29.300 29Z" fill={g} /></>;
    case 3: return <><path d="M26 37C20 20 32 7 50 7S80 20 74 37Q50 22 26 37Z" fill={w} /><path d="M26 37Q48 30 70 14M28 27Q44 25 60 9M74 37Q62 26 44 21" stroke={g} stroke-width="1.400" fill="none" /><circle cx="50" cy="22" r="2.200" fill={t} /></>;
    case 4: return <><path d="M28 32C26 17 36 11 50 11S74 17 72 32Z" fill={w} /><path d="M26 32C40 26 66 26 84 34C70 35 44 35 26 35Z" fill={g} /><circle cx="50" cy="11.500" r="1.800" fill={g} /></>;
    case 5: return <><path d="M27.500 33C25 14 38 9 50 9S75 14 72.500 33Z" fill={w} /><path d="M26.500 29H73.500V36.500Q50 32.500 26.500 36.500Z" fill={g} /><circle cx="50" cy="7.500" r="4.500" fill={t} /></>;
    case 6: return <path d="M28 37C26 17 74 17 72 37C69 23 61 19.500 50 19.500S31 23 28 37Z" fill={w} />;
    case 7: return <g transform="translate(69 24)">{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="0" cy="-4.500" rx="3.200" ry="4.500" fill={w} transform={`rotate(${a})`} />)}<circle r="2.600" fill="#ffd45e" /></g>;
    case 8: return <><ellipse cx="50" cy="31" rx="37" ry="7" fill="#e2bd72" /><path d="M31 30C31 15 38 10 50 10S69 15 69 30Q50 35 31 30Z" fill="#edcd8a" /><path d="M31 26.500Q50 31.500 69 26.500V30Q50 35 31 30Z" fill={w} /></>;
    default: return null;
  }
}

/* ---------- busana: badan baku, leher di (50, 79), bahu 17–83 ---------- */
const BADAN = 'M16 102C16 89 27 84 41 81L44 79H56L59 81C73 84 84 89 84 102Z';
function busana(k: string, w: string, sk: string): ComponentChildren {
  const g = campur(w, '#000000', 0.22), t = campur(w, '#ffffff', 0.4), b = <path d={BADAN} fill={w} />, v = (y: number, c = sk) => <path d={`M42.500 79.500L50 ${y}L57.500 79.500Z`} fill={c} />, kerah = (c: string) => <path d="M42 78.500L50 88L41 92L37.500 81ZM58 78.500L50 88L59 92L62.500 81Z" fill={c} />;
  switch (k) {
    case 'bayi': return <><path d={BADAN} fill={w} /><path d="M39 81C39 93 61 93 61 81C56 86 44 86 39 81Z" fill="#fff" /><path d="M50 87.500l1 1.900 2.100.3-1.500 1.500.4 2.100-2-1-2 1 .4-2.100-1.500-1.500 2.100-.3Z" fill="#ffbf3f" /></>;
    case 'seragam': return <><path d={BADAN} fill="#fbfbf7" />{v(87)}{kerah('#fff')}<path d="M37.500 81L41 92L50 88L59 92L62.500 81" stroke="#d5d8d6" fill="none" /><path d="M48 88h4l1.600 12h-7.200Z" fill={w} /></>;
    case 'kemeja': return <>{b}{v(88)}{kerah(t)}<path d="M50 88V102" stroke={g} /><g fill={t}><circle cx="52" cy="93" r=".9" /><circle cx="52" cy="98" r=".9" /></g></>;
    case 'jas': return <><path d={BADAN} fill={w} /><path d="M41 80L50 102L59 80Z" fill="#fff" /><path d="M47.800 84h4.400l1 3-2 15h-2.400l-2-15Z" fill={w === '#2c2f38' ? '#b92941' : '#2c2f38'} /><path d="M41 79.500L34 86L40 90L38 92L50 102ZM59 79.500L66 86L60 90L62 92L50 102Z" fill={g} /></>;
    case 'hoodie': return <><path d="M30 88C28 74 72 74 70 88C64 92 36 92 30 88Z" fill={g} />{b}<path d="M36 82C36 92 64 92 64 82C60 89 40 89 36 82Z" fill={g} /><path d="M45 88V97M55 88V95" stroke={t} stroke-width="1.400" stroke-linecap="round" /></>;
    case 'batik': return <>{b}<g stroke={t} fill="none" stroke-width="1.100">{[[26, 95], [36, 91], [33, 100], [64, 91], [74, 95], [67, 100]].map(([x, y]) => <g key={x}><ellipse cx={x} cy={y} rx="3.600" ry="2" transform={`rotate(-35 ${x} ${y})`} /><circle cx={x} cy={y} r=".7" /></g>)}</g>{v(88)}{kerah(g)}<path d="M50 88V102" stroke={t} /></>;
    case 'kebaya': return <>{b}<path d="M41 80Q44 92 50 95Q56 92 59 80Z" fill={sk} /><path d="M41 80Q44 92 50 95Q56 92 59 80" stroke={t} stroke-width="2.200" stroke-dasharray="1.500 1.500" fill="none" /><circle cx="50" cy="97" r="1.700" fill="#ffd45e" /></>;
    case 'sweter': return <>{b}<path d="M41 80C41 89 59 89 59 80L61.500 81.500C61 93 39 93 38.500 81.500Z" fill={t} /><path d="M20 95H80" stroke={t} stroke-width="2" stroke-dasharray="3 3" /></>;
    case 'kulit': return <><path d={BADAN} fill="#2b2624" /><path d="M43 80L50 102L57 80Z" fill={w} /><path d="M41.500 79L33 85L41 91L50 102L46 90ZM58.500 79L67 85L59 91L50 102L54 90Z" fill="#413936" /><path d="M45 92L49 101" stroke="#c9c9c9" /></>;
    case 'tinggi': return <>{b}<path d="M42.500 74Q50 77 57.500 74V84Q50 88 42.500 84Z" fill={g} /></>;
    case 'penjara': return <><path d={BADAN} fill="#e8772e" /><path d="M41 80C42 88 58 88 59 80" stroke="#fff" stroke-width="2" fill="none" /><rect x="60" y="91" width="13" height="5.500" rx="1" fill="#fff" /><path d="M62 94h9" stroke="#333" /></>;
    case 'medis': return <><path d={BADAN} fill="#fdfdfd" />{v(90, '#67b6b3')}<path d="M42 79L38 84L44 90L50 100L56 90L62 84L58 79" stroke="#cfd8d8" fill="none" stroke-width="1.300" /><path d="M39.500 82C38 94 47 95 46 89M60.500 82C62 90 60 93 58 95" stroke="#39454f" stroke-width="1.600" fill="none" /><circle cx="57.500" cy="96" r="2.200" fill="#8d99a3" /></>;
    case 'dinas': return <><path d={BADAN} fill="#33475f" />{v(86)}{kerah('#3f5673')}<path d="M19 91L29 86.500L31 90L20 95ZM81 91L71 86.500L69 90L80 95Z" fill="#e3b84b" /><path d="M64 92l1.300 2.600 2.900.4-2.100 2 .5 2.900-2.600-1.400-2.600 1.400.5-2.900-2.100-2 2.900-.4Z" fill="#e3b84b" /></>;
    case 'koki': return <><path d={BADAN} fill="#fff" /><path d="M42 79C43 86 57 86 58 79L60 82C58 90 42 90 40 82Z" fill={w} /><g fill="#9aa3a8">{[92, 98].map(y => <g key={y}><circle cx="44" cy={y} r="1.100" /><circle cx="56" cy={y} r="1.100" /></g>)}</g></>;
    case 'lapangan': return <><path d={BADAN} fill="#3f6d8f" />{v(86)}<path d="M30 84L36 102M70 84L64 102" stroke="#ffcf3f" stroke-width="5" /><path d="M17 98H83" stroke="#ffcf3f" stroke-width="3.500" /></>;
    case 'raga': return <>{b}{v(86)}<path d="M42 79.500L50 86L58 79.500" stroke="#fff" stroke-width="2" fill="none" /><path d="M25 86L23 102M75 86L77 102" stroke="#fff" stroke-width="2.500" /><text x="50" y="99.500" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">10</text></>;
    default: return <>{b}<path d="M42 79.500C43 87 57 87 58 79.500Z" fill={sk} /><path d="M41.500 80C42.500 88.500 57.500 88.500 58.500 80" stroke={g} stroke-width="1.300" fill="none" /></>;
  }
}
const PILIHAN_BAJU = ['', 'kaus', 'kemeja', 'jas', 'hoodie', 'batik', 'kebaya', 'sweter', 'kulit', 'tinggi'];
function pakaian(p: PropWajah, pilih: number): string {
  const k = (p.kerja ?? '').toLowerCase(), u = p.age; if (k === 'penjara') return 'penjara'; if (u < 3) return 'bayi'; if (pilih && u >= 5) return PILIHAN_BAJU[pilih]; if (k === 'sekolah') return 'seragam';
  if (/dokter|perawat|apotek|medis|bidan/.test(k)) return 'medis'; if (/polisi|satpam|prajurit|pilot|tentara/.test(k)) return 'dinas'; if (/koki|kuliner|dapur/.test(k)) return 'koki'; if (/buruh|kuli|montir|teknisi|kurir|pabrik$|insinyur/.test(k) && !/pemilik/.test(k)) return 'lapangan'; if (/atlet/.test(k)) return 'raga';
  if (/pemilik|direktur|manajer|pengacara|hukum|pejabat|diplomat|keuangan|politik|bank|kantor|presiden|ceo/.test(k)) return 'jas'; if (/pegawai|guru|dosen|akuntan|wartawan|arsitek|riset|media/.test(k)) return 'kemeja';
  const n = urai(p.seed, 27, 5); if (u < 13) return ['kaus', 'kaus', 'hoodie', 'kaus', 'sweter'][n]; if (u < 30) return ['kaus', 'hoodie', 'kemeja', 'kulit', 'sweter'][n]; if (u < 58) return ['kaus', 'kemeja', 'kemeja', 'sweter', 'batik'][n]; return ['sweter', 'batik', p.gender === 'wanita' ? 'kebaya' : 'batik', 'sweter', 'kemeja'][n];
}

/** Gaya rambut yang masuk akal pada usia itu. Pilihan sendiri selalu dihormati sejak usia sekolah. */
function gaya(r: { rambut: number }, p: PropWajah, pilih: boolean): number {
  const u = p.age, f = p.gender === 'wanita', n = urai(p.seed, 25, 6); if (u < 2) return -1; if (u < 5) return f ? [13, 10, 13, 17, 10, 13][n] : [0, 1, 5, 0, 3, 5][n]; if (pilih) return r.rambut;
  if (u < 13) return f ? (r.rambut === 12 || r.rambut === 17 ? 13 : r.rambut) : [2, 6].includes(r.rambut) ? 5 : r.rambut;
  if (!f && u > 42 + n * 4 && urai(p.seed, 26, 5) < 2) return u > 64 && n % 2 ? 7 : 8;
  if (!f && u > 55 && [2, 4, 5].includes(r.rambut)) return 1; if (f && u > 38 && r.rambut === 13) return u > 62 ? 12 : 15; if (f && u > 62 && [14, 9].includes(r.rambut)) return [12, 10, 17][n % 3]; return r.rambut;
}

export function Face(p: PropWajah) {
  const { seed, gender, age, mood = 60, dead, size = 44, looks = 55, health = 85 } = p; const r = rupaPenuh(seed, gender, p.rupa, p.etnis, p.npc), f = gender === 'wanita', n = (k: number, m: number) => urai(seed, k, m);
  let [, W, H1, H2, cy, rahang, bahu, atas, mr, my] = ukur(age); const dewasa = age >= 18, bayi = age < 3, anak = age < 13;
  const q = dewasa ? Math.max(-1, Math.min(1, (looks - 50) / 50)) : 0, tua = Math.max(0, Math.min(1, (age - 38) / 42)), sakit = Math.max(0, (40 - health) / 40);
  if (f && age > 13) { rahang -= 0.05; bahu -= 2.5; } else if (age > 15) { rahang += 0.04; W += 0.3; bahu += 1.5; }
  if (r.muka === 1) { W += 1; rahang += 0.06; H2 -= 1.2; } else if (r.muka === 2) rahang += 0.09; else if (r.muka === 3) { W += 0.5; rahang -= 0.06; } else if (r.muka === 4) { W -= 1; H2 += 1.3; } if (q > 0.4 && !f) rahang += 0.02;
  // warna
  let sk = KULIT[r.kulit]; if (sakit) sk = campur(sk, '#c9cdb6', sakit * 0.45); if (age > 65) sk = campur(sk, '#d8b9a0', 0.1); const garis = campur(sk, '#5b2a1b', 0.42), bayang = campur(sk, '#5b2a1b', 0.17), sinar = campur(sk, '#ffffff', 0.35);
  const mulai = 36 + n(28, 16), u = r.uban === 1 ? 0 : r.uban === 2 ? (age - 26) / 18 : (age - mulai) / 26, ub = Math.max(0, Math.min(1, u)), dasar = age < 13 && r.warna > 8 ? RAMBUT[n(2, 5)] : RAMBUT[r.warna];
  const h = campur(dasar, '#eeecea', ub * 0.94), hg = campur(h, '#000000', ub > 0.6 ? 0.14 : 0.3), hk = campur(h, '#ffffff', 0.45), alisW = campur(dasar === RAMBUT[6] ? '#9a7238' : dasar, '#dad6d2', ub * 0.75);
  const g = gaya(r, p, p.rupa?.rambut !== undefined), tutup = age >= (p.rupa?.kepala !== undefined ? 3 : 13) ? r.kepala : 0, hijab = tutup === 1, sembunyi = hijab || tutup === 3;
  const T = `translate(50 ${cy}) scale(${(W / 21).toFixed(3)} ${(H1 / 24.5).toFixed(3)}) translate(-50 -45)`, B = `translate(50 102) scale(${(bahu / 33).toFixed(3)} ${((102 - atas) / 22.5).toFixed(3)}) translate(-50 -102)`;
  // muka
  const top = cy - H1, bot = cy + H2, j = W * rahang, dagu = W * (r.muka === 2 ? 0.34 : r.muka === 3 ? 0.14 : 0.24), pipi = tua * 0.9;
  const sisi = (s: 1 | -1) => s > 0 ? `C${50 + W * 0.72} ${top} ${50 + W} ${cy - H1 * 0.52} ${50 + W} ${cy + 1}C${50 + W} ${cy + H2 * 0.45} ${50 + j + pipi + 1} ${cy + H2 * 0.68} ${50 + j * 0.92 + pipi} ${cy + H2 * 0.78}C${50 + j * 0.72} ${cy + H2 * 0.95} ${50 + dagu} ${bot} 50 ${bot}` : `C${50 - dagu} ${bot} ${50 - j * 0.72} ${cy + H2 * 0.95} ${50 - j * 0.92 - pipi} ${cy + H2 * 0.78}C${50 - j - pipi - 1} ${cy + H2 * 0.68} ${50 - W} ${cy + H2 * 0.45} ${50 - W} ${cy + 1}C${50 - W} ${cy - H1 * 0.52} ${50 - W * 0.72} ${top} 50 ${top}Z`;
  const R: Raut = dead ? 'datar' : p.rasa && RASA[p.rasa] ? RASA[p.rasa] : raut(mood), merem = dead || R === 'tawa' || (age < 1 && n(29, 2) === 0);
  // mata
  const ey = cy + my, dx = W * (bayi ? 0.46 : 0.43), besar = mr * (1 + Math.max(0, q) * 0.1 + (f && dewasa ? 0.04 : 0)), lebar = besar * [1.22, 1.4, 1.42, 1.36, 1.38][r.mata], buka = besar * [1, 0.8, 0.56, 0.74, 0.78][r.mata] * (1 - tua * 0.16) * (R === 'dingin' ? 0.72 : R === 'kagum' ? 1.15 : R === 'sedih' || R === 'tangis' ? 0.86 : 1), putar = [0, 0, -3, 8, -8][r.mata], miringMata = q < -0.35 ? 0.9 : 0;
  const bulat = Math.min(besar * 0.72, buka * 1.02), lentik = (f && age > 4) || q > 0.55;
  const mata = (s: 1 | -1) => <g key={s} transform={`translate(${50 + s * dx} ${ey + (s > 0 ? miringMata : 0)}) scale(${s} 1) rotate(${putar * 0.5})`}>
    {merem ? <path d={dead ? `M${-lebar} 0Q0 ${buka * 0.9} ${lebar} 0` : `M${-lebar} 1Q0 ${-buka * 1.3} ${lebar} 1`} stroke="#2a1a16" stroke-width="1.700" fill="none" stroke-linecap="round" />
      : <><path d={`M${-lebar} 0Q0 ${-buka * 2} ${lebar} 0Q0 ${buka * 2} ${-lebar} 0Z`} fill={campur('#ffffff', '#f2dfc4', tua * 0.6)} /><ellipse cx="0" cy="0" rx={bulat} ry={Math.min(bulat, buka)} fill={IRIS[r.iris]} /><ellipse cx="0" cy="0" rx={bulat * 0.5} ry={Math.min(bulat * 0.5, buka)} fill="#140c0a" /><circle cx={s * -bulat * 0.35} cy={-bulat * 0.38} r={bulat * 0.3} fill="#fff" />{q > 0.5 && <circle cx={s * bulat * 0.4} cy={bulat * 0.3} r={bulat * 0.16} fill="#fff" />}
        <path d={`M${-lebar} 0Q0 ${-buka * 2.050} ${lebar} 0`} stroke="#2a1a16" stroke-width={lentik ? 1.7 : 1.25} fill="none" stroke-linecap="round" />{r.mata !== 2 && !bayi && <path d={`M${-lebar * 0.75} ${-buka * 1.05}Q0 ${-buka * 2.3 - 0.7} ${lebar * 0.85} ${-buka * 0.95}`} stroke={garis} stroke-width=".7" fill="none" opacity=".7" />}
        {lentik && <path d={`M${lebar} 0L${lebar + 1.7} -1.700M${lebar * 0.7} ${-buka * 0.62}L${lebar * 0.7 + 1.4} ${-buka * 0.62 - 1.7}`} stroke="#2a1a16" stroke-width={q > 0.3 ? 1.1 : 0.85} stroke-linecap="round" />}</>}
    {tua > 0.15 && <path d={`M${lebar + 1.6} -0.500l${1.5 + tua * 1.8} -1.700M${lebar + 1.8} 1.100h${1.6 + tua * 2}M${lebar + 1.4} 2.600l${1.4 + tua * 1.7} 1.600`} stroke={garis} stroke-width=".8" opacity={tua} stroke-linecap="round" />}
    {(tua > 0.3 || sakit > 0.1 || q < -0.5) && <path d={`M${-lebar * 0.8} ${buka + 2}Q0 ${buka + 4.3} ${lebar * 0.9} ${buka + 1.6}`} stroke={garis} stroke-width=".9" fill="none" opacity={Math.min(0.9, 0.3 + tua * 0.6 + sakit)} />}</g>;
  const ay = ey - besar * 1.05 - (anak ? 3.2 : 3.6) - (R === 'kagum' ? 1.8 : 0) + (r.mata === 2 ? 0.8 : 0), am = R === 'marah' ? 2.6 : R === 'sedih' || R === 'tangis' ? -2.2 : 0, tebal = (bayi ? 0.7 : anak ? 1.1 : f ? 1.45 : 2.1) * [1, 1.35, 0.7, 1.1, 1][r.alis], lengkung = [1.9, 1.6, 2, 0.4, 3][r.alis];
  const alis = (s: 1 | -1) => <path key={s} d={`M${50 + s * (dx - lebar * 0.95)} ${ay + am}Q${50 + s * dx} ${ay - lengkung} ${50 + s * (dx + lebar * 1.05)} ${ay + 0.8 - am * 0.4}`} stroke={alisW} stroke-width={tebal} fill="none" stroke-linecap="round" />;
  // hidung dan mulut
  const hy = cy + H2 * (bayi ? 0.36 : 0.33), hs = anak ? 0.72 : 1 + tua * 0.14, by = cy + H2 * (bayi ? 0.62 : 0.6), bs = (anak ? 0.82 : 1) * (1 + Math.max(0, q) * 0.04), pb = [0.75, 1, 1.35, 1.1][r.bibir], bw = bayi ? campur(sk, '#c9556a', 0.45) : campur(sk, f && dewasa ? '#c2304a' : '#a8463f', f && dewasa ? 0.5 + Math.max(0, q) * 0.15 : 0.38), gelapB = '#7a2326', ompong = (age >= 6 && age <= 7) || age > 79;
  const HIDUNG = ['M-2 0Q0 1.900 2 0', 'M.6 -7.500C.8 -4 -1.500 -2 -2.200 -.2Q-.2 1.700 2.200 .2', 'M-3.400 -.6Q-3.600 1.400 -1.500 1Q0 2 1.500 1Q3.600 1.400 3.400 -.6', 'M-2.800 -1.200Q-3.400 1.200 -1.200 .9Q0 1.800 1.200 .9Q3.400 1.200 2.800 -1.200', 'M1 -6C.8 -4 -2 -2.600 -2.400 -1Q-1.600 .9 1.800 -.1'];
  const mulut = (() => {
    const bibir = !anak && dewasa && !dead ? <g fill={bw}><path d={`M-5.200 0Q-2.200 ${-2 * pb} 0 ${-1 * pb}Q2.200 ${-2 * pb} 5.200 0Q0 .8 -5.200 0Z`} /><path d={`M-4.800 .2Q0 ${3.3 * pb} 4.800 .2Q0 1 -4.800 .2Z`} /></g> : null;
    switch (R) {
      case 'tawa': case 'senang': { const b = R === 'tawa' ? 7.4 : 5.4; return <><path d={`M-6.400 -.6Q0 1.500 6.400 -.6Q5 ${b} 0 ${b}Q-5 ${b} -6.400 -.6Z`} fill={gelapB} /><path d="M-5.300 .2Q0 2 5.300 .2L4.700 2.100Q0 3.600 -4.700 2.100Z" fill="#fff" />{ompong && <path d="M-.9 1h2v2.100h-2Z" fill={gelapB} />}{R === 'tawa' && <path d="M-2.700 6.200Q0 3.900 2.700 6.200Q0 7.500 -2.700 6.200Z" fill="#e8707c" />}<path d={`M-6.400 -.6Q0 1.500 6.400 -.6`} stroke={bw} stroke-width={f && dewasa ? 1.6 : 0.9} fill="none" stroke-linecap="round" /></>; }
      case 'senyum': case 'tersipu': return <>{bibir && <g transform="translate(0 .6)">{bibir}</g>}<path d="M-5.400 -.6Q0 3 5.400 -.6" stroke={gelapB} stroke-width={bibir ? 1 : 1.5} fill="none" stroke-linecap="round" /></>;
      case 'kagum': return <ellipse cx="0" cy="1.500" rx="2.800" ry="3.600" fill={gelapB} stroke={bw} stroke-width="1.100" />;
      case 'marah': return <><path d="M-5 2Q0 -1.600 5 2L4.200 3.400Q0 .8 -4.200 3.400Z" fill="#fff" stroke={gelapB} stroke-width="1" /></>;
      case 'sedih': case 'tangis': return <>{bibir}<path d="M-4.600 2Q0 -2 4.600 2" stroke={gelapB} stroke-width="1.400" fill="none" stroke-linecap="round" /></>;
      default: return <>{bibir}<path d={`M-4.600 ${q < -0.35 ? 0.9 : 0.2}Q0 .9 4.600 .1`} stroke={gelapB} stroke-width={bibir ? 0.9 : 1.4} fill="none" stroke-linecap="round" /></>;
    }
  })();
  const kaca = age < 4 ? 0 : r.kaca === 0 ? (age > 56 && n(30, 5) < 3 ? 2 + n(31, 2) : 0) : r.kaca === 1 ? 0 : r.kaca, bulu = !f && age >= 19 ? r.bulu : 0, baju = pakaian(p, r.baju), wb = KAIN[r.warnaBaju], kx = W * 0.62, ky = cy + H2 * 0.4, mk = lebar + 1.9;
  const rona = bayi || anak ? 0.42 : R === 'tersipu' ? 0.6 : R === 'marah' ? 0.35 : f ? 0.16 + Math.max(0, q) * 0.2 : Math.max(0, q) * 0.12;
  return <svg viewBox={p.dekat ? '24 22 52 52' : '0 0 100 100'} width={size} height={size} class={dead ? 'face dead' : 'face'} role={p.label ? 'img' : undefined} aria-label={p.label} aria-hidden={p.label ? undefined : true}>
    {!sembunyi && g >= 0 && <g transform={T}>{rambutBelakang(g, h, hg)}</g>}
    <path d={`M${50 - W * 0.4} ${cy + H2 * 0.55}V${atas + 5}Q50 ${atas + 11} ${50 + W * 0.4} ${atas + 5}V${cy + H2 * 0.55}Z`} fill={bayang} /><g transform={B}>{busana(baju, wb, sk)}</g>
    {tua > 0.45 && !hijab && <path d={`M${50 - 4} ${bot + 2}v5M${50 + 4} ${bot + 2}v5`} stroke={garis} stroke-width=".8" opacity={tua * 0.8} />}
    {!hijab && <><ellipse cx={50 - W} cy={cy + 3.5} rx={3.2 + tua * 0.5} ry={4.6 + tua * 1.3} fill={sk} /><ellipse cx={50 + W} cy={cy + 3.5} rx={3.2 + tua * 0.5} ry={4.6 + tua * 1.3} fill={bayang} /><path d={`M${50 - W - 1.2} ${cy + 1.6}q-1.300 2 .4 4M${50 + W + 1.2} ${cy + 1.6}q1.300 2 -.4 4`} stroke={garis} stroke-width=".8" fill="none" opacity=".7" /></>}
    {hijab && <g transform={T}><ellipse cx="50" cy="49" rx="21" ry="26" fill={campur(KAIN[r.kain], '#000000', 0.3)} /></g>}
    <path d={`M50 ${top}${sisi(1)}${sisi(-1)}`} fill={sk} />
    <path d={`M${50 + W * 0.99} ${cy}C${50 + W} ${cy + H2 * 0.45} ${50 + j + 1} ${cy + H2 * 0.68} ${50 + j * 0.9} ${cy + H2 * 0.78}C${50 + j * 0.7} ${cy + H2 * 0.95} ${50 + dagu} ${bot} 50 ${bot}C${50 + W * 0.5} ${cy + H2 * 0.8} ${50 + W * 0.82} ${cy + H2 * 0.5} ${50 + W * 0.99} ${cy}Z`} fill={bayang} opacity=".55" />
    {rona > 0 && <g fill="#e5506d" opacity={rona}><ellipse cx={50 - kx} cy={ky} rx="4.300" ry="2.800" /><ellipse cx={50 + kx} cy={ky} rx="4.300" ry="2.800" /></g>}
    {q > 0.45 && <path d={`M${50 - kx - 2} ${ky - 3.4}q2.500 -1.600 5 -.8`} stroke={sinar} stroke-width="1.500" fill="none" stroke-linecap="round" opacity=".8" />}
    {r.ciri === 1 && age > 3 && <g fill={garis} opacity=".7">{[[-7, 0], [-9.5, 1.8], [-5.5, 2.4], [7, 0.3], [9.5, 2], [5.5, 2.5], [0.5, -1.5]].map(([x, y]) => <circle key={x} cx={50 + x} cy={ky - 1 + y} r=".65" />)}</g>}
    {r.ciri === 2 && <circle cx={50 + (seed % 2 ? 7.5 : -8)} cy={by - 2.5} r="1" fill="#3a1d16" />}{r.ciri === 3 && !['marah', 'sedih', 'tangis'].includes(R) && <path d={`M${50 - 9.6 * bs} ${by - 1.6}q-1.200 1.800 0 3.400M${50 + 9.6 * bs} ${by - 1.6}q1.200 1.800 0 3.400`} stroke={garis} stroke-width="1" fill="none" stroke-linecap="round" />}{r.ciri === 4 && age > 9 && <path d={`M${50 + dx + 1} ${ay - 3}l2.400 5.500M${50 + dx} ${ay - 0.6}l3.200 -1.100`} stroke={campur(sk, '#ffffff', 0.45)} stroke-width="1" stroke-linecap="round" />}{r.ciri === 5 && <ellipse cx={50 - W * 0.68} cy={cy - 5} rx="3" ry="2" fill={garis} opacity=".45" transform={`rotate(-25 ${50 - W * 0.68} ${cy - 5})`} />}
    {age >= 13 && age <= 17 && n(32, 3) === 0 && <g fill="#d9574f" opacity=".65"><circle cx="43" cy={cy - 9} r=".9" /><circle cx="58" cy={cy - 11} r=".8" /><circle cx="60" cy={ky + 2} r=".9" /></g>}
    {tua > 0.1 && <g stroke={garis} fill="none" stroke-linecap="round" opacity={Math.min(1, 0.25 + tua * 0.75)}><path d={`M${50 - 5.5} ${hy + 1}Q${50 - 8.5 - tua} ${by - 2} ${50 - 8} ${by + 1.6}M${50 + 5.5} ${hy + 1}Q${50 + 8.5 + tua} ${by - 2} ${50 + 8} ${by + 1.6}`} stroke-width={0.8 + tua * 0.4} />{tua > 0.22 && <path d={`M40 ${cy - 10.5}Q50 ${cy - 12.2} 60 ${cy - 10.5}`} stroke-width=".8" />}{tua > 0.45 && <path d={`M39 ${cy - 13.5}Q50 ${cy - 15.4} 61 ${cy - 13.5}M49 ${ay - 1}v3.200M51.500 ${ay - 0.8}v2.800`} stroke-width=".8" />}{tua > 0.7 && <path d={`M${50 - W * 0.8} ${ky + 3}q2 3 1.300 6M${50 + W * 0.8} ${ky + 3}q-2 3 -1.300 6M${50 - 3} ${by - 4.4}v1.800M${50 + 3} ${by - 4.4}v1.800`} stroke-width=".8" />}</g>}
    {tua > 0.75 && <g fill={garis} opacity=".4"><ellipse cx={50 - W * 0.6} cy={cy - 9} rx="1.300" ry=".9" /><ellipse cx={50 + W * 0.72} cy={cy + 9} rx="1.100" ry=".8" /></g>}
    {bulu === 1 && <path d={`M${50 - W * 0.9} ${cy + 7}C${50 - j} ${bot + 1} ${50 + j} ${bot + 1} ${50 + W * 0.9} ${cy + 7}C${50 + W * 0.66} ${by - 6} 58 ${by - 5.500} 50 ${by - 5}C42 ${by - 5.500} ${50 - W * 0.66} ${by - 6} ${50 - W * 0.9} ${cy + 7}Z`} fill={h} opacity=".2" />}
    {bulu === 4 && <path d={`M${50 - W * 0.98} ${cy + 4}C${50 - W} ${cy + H2 * 0.8} ${50 - j * 0.7} ${bot + 4.500} 50 ${bot + 5}C${50 + j * 0.7} ${bot + 4.500} ${50 + W} ${cy + H2 * 0.8} ${50 + W * 0.98} ${cy + 4}C${50 + W * 0.8} ${by - 5} 58 ${by - 5.500} 50 ${by - 4.500}C42 ${by - 5.500} ${50 - W * 0.8} ${by - 5} ${50 - W * 0.98} ${cy + 4}Z`} fill={h} />}
    {bulu === 3 && <path d={`M45 ${by + 4}Q50 ${by + 2.800} 55 ${by + 4}Q54.500 ${bot + 3} 50 ${bot + 4}Q45.500 ${bot + 3} 45 ${by + 4}Z`} fill={h} />}
    {bulu === 4 && <ellipse cx="50" cy={by + 1} rx="6.200" ry="3" fill={sk} />}<g transform={`translate(50 ${by}) scale(${bs.toFixed(2)}) rotate(${q < -0.55 ? 4 : 0})`}>{bayi && age < 1 && n(33, 3) === 0 ? <><ellipse rx="5" ry="3.600" fill="#8fc7e8" /><circle r="1.900" fill="#fff" /></> : mulut}</g>
    {(bulu === 2 || bulu === 3 || bulu === 4) && <path d={`M50 ${by - 4.200}C46 ${by - 5} 42.500 ${by - 3} 41 ${by - 0.3}C44.500 ${by - 1.800} 47.500 ${by - 1.700} 50 ${by - 2.100}C52.500 ${by - 1.700} 55.500 ${by - 1.800} 59 ${by - 0.3}C57.500 ${by - 3} 54 ${by - 5} 50 ${by - 4.200}Z`} fill={h} />}
    <path d={HIDUNG[bayi ? 0 : r.hidung]} transform={`translate(50 ${hy}) scale(${hs})`} stroke={garis} stroke-width="1.300" fill="none" stroke-linecap="round" stroke-linejoin="round" />
    {mata(-1)}{mata(1)}{alis(-1)}{alis(1)}
    {(R === 'tangis' || (R === 'sedih' && mood < 18)) && !merem && <path d={`M${50 - dx} ${ey + buka + 2}q-2.300 4 0 5.400q2.300 -1.400 0 -5.400Z`} fill="#6fc0ee" />}{R === 'tawa' && mood > 96 && <path d={`M${50 + dx + lebar + 1} ${ey + 1}q-1.600 3 .2 4q1.800 -1 -.2 -4Z`} fill="#6fc0ee" />}
    {!sembunyi && <g transform={T}>{g < 0 ? <g stroke={h} stroke-width="2.600" fill="none" stroke-linecap="round"><path d="M46 22C46 14 55 13 55 18C55 21 51 21 51 18" /><path d="M36 27Q40 21 45 21M64 27Q60 21 55 21" stroke-width="1.700" opacity=".55" /></g> : rambutDepan(tutup && [2, 4, 5, 8].includes(tutup) && [2, 3, 4, 16].includes(g) ? 0 : g, h, hg, hk)}</g>}
    {q < -0.5 && !sembunyi && ![0, 7, 8].includes(g) && <path d={`M${50 - 9} ${top - 5}q-2 -4 -5 -4M${50 + 11} ${top - 4}q3 -3 6 -2`} stroke={h} stroke-width="1" fill="none" stroke-linecap="round" />}
    {tutup > 0 && <g transform={T}>{tutupKepala(tutup, KAIN[tutup === 2 && p.rupa?.kain === undefined ? 8 : r.kain])}</g>}{f && bayi && <g transform={T} fill="#e5506d"><path d="M50 19L42.500 14.500V23.500ZM50 19L57.500 14.500V23.500Z" /><circle cx="50" cy="19" r="1.900" /></g>}
    {r.anting > 0 && !hijab && age > 4 && [-1, 1].map(s => <g key={s} transform={`translate(${50 + s * (W + 0.6)} ${cy + 8.6})`} stroke="#e7b53c" fill="none" stroke-width="1.200">{r.anting === 1 ? <circle r=".9" fill="#ffd45e" /> : r.anting === 2 ? <circle cy="2.400" r="2.400" /> : <><path d="M0 0v4" /><circle cy="5.500" r="1.500" fill="#e5506d" stroke="none" /></>}</g>)}
    {kaca > 1 && <g fill={kaca === 4 ? '#1d2026' : '#dff1f7'} fill-opacity={kaca === 4 ? 0.92 : 0.22} stroke={kaca === 4 ? '#111' : '#3a2f2c'} stroke-width="1.300">{[-1, 1].map(s => kaca === 2 ? <circle key={s} cx={50 + s * dx} cy={ey + 0.4} r={mk} /> : <rect key={s} x={50 + s * dx - mk} y={ey - mk * 0.72} width={mk * 2} height={mk * 1.55} rx="2.200" />)}<path d={`M${50 - dx + mk} ${ey - 0.3}Q50 ${ey - 1.800} ${50 + dx - mk} ${ey - 0.3}M${50 - dx - mk} ${ey - 0.5}L${50 - W} ${ey - 1}M${50 + dx + mk} ${ey - 0.5}L${50 + W} ${ey - 1}`} fill="none" /></g>}
    {q > 0.72 && !dead && age < 65 && <g fill="#ffd45e"><path d="M13 27l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500Z" /><path d="M87 15l1 2.800 2.800 1-2.800 1-1 2.800-1-2.800-2.800-1 2.800-1Z" /></g>}
  </svg>;
}

/* ---------- pembungkus untuk data permainan ---------- */
type Ukuran = { size?: number; dead?: boolean; label?: string };
const kerjaDiri = (s: Life) => (s.crime.prison ? 'penjara' : s.age < 18 && s.edu.stage !== 'none' ? 'sekolah' : s.job ? s.job.track : s.fame.path === 'aktor' ? 'presiden' : '');
export const WajahDiri = ({ s, ...u }: { s: Life } & Ukuran) => <Face {...u} seed={s.seed} gender={s.gender} age={s.age} mood={s.stats.happiness} looks={s.stats.looks} health={s.stats.health} rupa={s.rupa} etnis={s.etnis} kerja={kerjaDiri(s)} dead={u.dead ?? !s.alive} />;
export const WajahOrang = ({ p, rasa, ...u }: { p: Person; rasa?: string | null } & Ukuran) => <Face {...u} seed={p.seed} gender={p.gender} age={p.age} mood={p.close} looks={p.looks} health={p.health} rupa={p.rupa} etnis={p.etnis} rasa={rasa} kerja={p.age >= 6 && p.age < 18 ? 'sekolah' : p.job} npc dead={u.dead ?? !p.alive} />;
/** Simpul silsilah: pakai data orangnya bila masih tercatat, agar wajahnya sama di semua layar. */
export function WajahSimpul({ s, n, ...u }: { s: Life; n: TreeNode } & Ukuran) {
  const p = s.people.find(q => q.tree === n.id), aku = n.id === s.treeId; return <Face {...u} seed={n.seed} gender={n.gender} age={(n.died ?? s.year) - n.born} looks={aku ? s.stats.looks : p?.looks} rupa={aku ? s.rupa : p?.rupa ?? n.rupa} etnis={aku ? s.etnis : p?.etnis} npc={!aku && !n.played} dead={u.dead ?? !!n.died} />;
}
