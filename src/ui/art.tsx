import { BenderaIsi, Landmark } from './negara';
import type { Gender, Life } from '../core/types';
const SKIN = ['#f6d3b3', '#eabf95', '#d9a273', '#c08552', '#99643b', '#704526'], HAIR = ['#1c1413', '#2b1b14', '#3e2618', '#5b3820', '#171420'], SHIRT = ['#0f7f78', '#d9552b', '#3d5a9e', '#b0305c', '#5b7a32', '#7b4fa0', '#c98a12'];
/** Wajah prosedural: konsisten per seed, menua sesuai usia. */
export function Face({ seed, gender, age, mood = 60, dead, size = 44 }: { seed: number; gender: Gender; age: number; mood?: number; dead?: boolean; size?: number }) {
  const r = (n: number, m: number) => Math.floor(Math.abs(Math.sin(seed * (n + 1) * 0.7131) * 1e4)) % m;
  const sk = SKIN[r(1, 6)], hr = age > 68 ? '#e4e0dc' : age > 54 ? '#8d8683' : HAIR[r(2, 5)], sh = SHIRT[r(3, 7)], f = gender === 'wanita', st = r(4, 3), kid = age < 13, baby = age < 3; const w = kid ? 17 : 16, cy = 31;
  return <svg viewBox="0 0 64 64" width={size} height={size} class={dead ? 'face dead' : 'face'} aria-hidden="true">
    {f && !baby && <path d={st === 0 ? 'M13 30C11 10 53 10 51 30L54 56H10Z' : st === 1 ? 'M14 30C12 11 52 11 50 30V44H14Z' : 'M15 30C13 12 51 12 49 30V36H15Z'} fill={hr} />}
    {f && st === 2 && !baby && <circle cx="32" cy="10" r="7" fill={hr} />}
    <path d="M10 66C10 51 21 48 32 48S54 51 54 66Z" fill={sh} /><path d="M26 42h12v8c-3 4-9 4-12 0Z" fill={sk} /><path d="M26 45c4 4 8 4 12 0v3c-4 4-8 4-12 0Z" fill="#0002" />
    <ellipse cx="32" cy={cy} rx={w} ry={kid ? 16 : 17.5} fill={sk} /><circle cx={32 - w} cy="33" r="3" fill={sk} /><circle cx={32 + w} cy="33" r="3" fill={sk} />
    {baby ? <path d="M29 15c1-4 7-3 5 1" stroke={hr} stroke-width="2.4" fill="none" stroke-linecap="round" /> : f ? <path d="M15 31C15 11 49 11 49 31C44 26 39 22 34 19C29 24 22 27 15 31Z" fill={hr} />
      : age > 62 && st === 1 ? <path d="M16 32C14 27 15 23 18 21V31ZM48 32C50 27 49 23 46 21V31Z" fill={hr} /> : <path d={st === 0 ? 'M15 30C13 9 51 9 49 30C47 24 45 21 42 20C34 22 24 22 20 21C17 23 16 26 15 30Z' : st === 1 ? 'M15 29C15 12 49 10 49 29C46 24 43 21 32 21S18 24 15 29Z' : 'M15 30C11 12 28 7 36 12C48 9 51 20 49 30C46 25 44 22 40 23C32 23 24 19 20 23C17 25 16 27 15 30Z'} fill={hr} />}
    <circle cx="25.5" cy="33" r={kid ? 2.4 : 2} fill="#231815" /><circle cx="38.5" cy="33" r={kid ? 2.4 : 2} fill="#231815" />
    {!baby && <path d="M22 28.5q3.5-2 6.5 0M35.500 28.5q3.500-2 6.500 0" stroke={hr} stroke-width="1.6" fill="none" stroke-linecap="round" />}
    {(age > 58 || r(5, 6) === 0) && age > 8 && <g fill="none" stroke="#3a2f2c" stroke-width="1.3"><circle cx="25.500" cy="33.500" r="5" /><circle cx="38.500" cy="33.500" r="5" /><path d="M30.500 33h3" /></g>}
    {age > 50 && <path d="M21 39q1 3 3 4M43 39q-1 3-3 4M27 24h10" stroke="#0003" fill="none" stroke-linecap="round" />}
    {!f && age > 24 && r(6, 4) === 0 && <path d="M18 37C19 51 45 51 46 37C43 42 39 40.500 32 40.500S21 42 18 37Z" fill={hr} opacity=".9" />}
    <path d={mood > 55 ? 'M27 41q5 5 10 0' : mood > 30 ? 'M28 42.500h8' : 'M27 44q5-4 10 0'} stroke="#7d2b2b" stroke-width="2" fill="none" stroke-linecap="round" />
    {kid && <g fill="#e8657a" opacity=".35"><circle cx="21.500" cy="38" r="3" /><circle cx="42.500" cy="38" r="3" /></g>}
  </svg>;
}
type Scene = 'rumah' | 'sekolah' | 'kota' | 'penjara' | 'sorot' | 'senja' | 'akhir' | 'malam';
export function sceneOf(s: Life): Scene { return !s.alive ? 'akhir' : s.crime.prison ? 'penjara' : s.crime.fugitive ? 'malam' : s.fame.fame > 35 ? 'sorot' : s.edu.stage !== 'none' ? 'sekolah' : s.job || s.businesses.length ? 'kota' : s.age >= 60 ? 'senja' : 'rumah'; }
const SKY: Record<Scene, [string, string]> = { rumah: ['#8fd3e8', '#e8f6ee'], sekolah: ['#6fc3e4', '#d9f1f4'], kota: ['#5aa9d6', '#fbe3c3'], penjara: ['#59626e', '#8b939c'], sorot: ['#3a1040', '#8e2461'], senja: ['#f08a4b', '#fbd79a'], akhir: ['#3f4a68', '#a99bb5'], malam: ['#101d3d', '#34507f'] };
/** Panggung: latar berubah mengikuti babak hidup, dibingkai tirai. */
export function Stage({ s }: { s: Life }) {
  const k = sceneOf(s), [a, b] = SKY[k]; const seeds = [3, 8, 1, 6, 4, 9, 2, 7];
  return <svg class="scene" viewBox="0 0 400 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color={a} /><stop offset="1" stop-color={b} /></linearGradient><linearGradient id="tir" x2="1" y2="0"><stop stop-color="#7c0f26" /><stop offset=".5" stop-color="#c2203f" /><stop offset="1" stop-color="#8d132c" /></linearGradient></defs>
    <rect width="400" height="170" fill="url(#sky)" />
    {['rumah', 'sekolah', 'kota'].includes(k) && <g fill="#fff" opacity=".75"><path d="M92 42a11 11 0 0 1 21-4a9 9 0 0 1 15 6h-36Z" /><path d="M262 30a9 9 0 0 1 17-3a8 8 0 0 1 13 5h-30Z" /></g>}
    {(k === 'senja' || k === 'akhir') && <circle cx="272" cy="78" r="27" fill={k === 'senja' ? '#fff0c4' : '#e8e2f2'} />}
    {k === 'malam' && <g fill="#fff"><circle cx="290" cy="34" r="13" fill="#f5efd0" />{seeds.map((n, i) => <circle key={i} cx={70 + i * 37} cy={12 + n * 6} r="1.200" />)}</g>}
    {(k === 'kota' || k === 'malam') && seeds.map((n, i) => <g key={i}><rect x={44 + i * 40} y={122 - n * 9} width="34" height={60 + n * 9} fill={k === 'kota' ? ['#2c6f96', '#3c86a8', '#25597d'][i % 3] : '#0b1530'} />{[0, 1, 2, 3].map(j => <rect key={j} x={51 + i * 40 + (j % 2) * 12} y={130 - n * 9 + Math.floor(j / 2) * 14} width="7" height="7" fill={(n + j) % 3 ? '#ffe08a' : '#ffffff40'} />)}</g>)}
    {k === 'kota' && <g class="landmark" transform="translate(214 62) scale(1.4)"><Landmark co={s.country} /></g>}
    {(k === 'rumah' || k === 'senja') && <g transform="translate(196 48) scale(1.25)"><Landmark co={s.country} /></g>}
    {(k === 'rumah' || k === 'senja') && <g><path d="M0 130Q100 92 210 122T400 112V170H0Z" fill={k === 'rumah' ? '#5fae6b' : '#b4623a'} /><g transform="translate(74 74)"><path d="M6 34h70v40H6Z" fill="#fbf4e6" /><path d="M-6 36L41 4L88 36Z" fill="#b63b2e" /><path d="M41 4L88 36H70Z" fill="#8f2a22" /><path d="M34 50h15v24H34Z" fill="#6a4128" /><path d="M14 46h13v12H14ZM56 46h13v12H56Z" fill="#8fd3e8" /></g><g transform="translate(300 66)"><path d="M10 30h7v46h-7Z" fill="#6a4128" /><circle cx="13" cy="22" r="22" fill={k === 'rumah' ? '#3f8f50' : '#8c4a2a'} /><circle cx="5" cy="15" r="12" fill="#ffffff22" /></g></g>}
    {k === 'sekolah' && <g><path d="M0 128Q200 112 400 128V170H0Z" fill="#6cba75" /><path d="M72 66h256v66H72Z" fill="#fff3d6" /><path d="M62 68L88 46H312L338 68Z" fill="#c4472f" />{[0, 1, 2, 4, 5, 6].map(i => <path key={i} d={`M${88 + i * 34} 82h20v22h-20Z`} fill="#6fb7d1" />)}<path d="M187 84h26v48h-26Z" fill="#7b4a2c" /><path d="M328 20v112" stroke="#dfe5e8" stroke-width="3" /><g transform="translate(329 21)"><BenderaIsi co={s.country} /></g></g>}
    {k === 'penjara' && <g><path d="M0 0h400v170H0Z" fill="#6d7681" /><path d="M0 34h400M0 72h400M0 110h400M60 0v34M150 0v34M250 0v34M340 0v34M100 34v38M200 34v38M300 34v38M60 72v38M340 72v38" stroke="#59626e" stroke-width="2" /><path d="M262 22h58v40h-58Z" fill="#b8d9e8" /><path d="M276 22v40M291 22v40M306 22v40" stroke="#333b45" stroke-width="4" /></g>}
    {k === 'sorot' && <g><path d="M130 0L60 170H190Z" fill="#fff2" /><path d="M270 0L210 170H340Z" fill="#fff2" />{seeds.map((n, i) => <circle key={i} cx={60 + i * 41} cy={14 + (n % 4) * 9} r="2.500" fill="#ffd873" />)}<path d="M40 170q12-26 24 0q12-28 26 0q12-22 24 0M280 170q12-26 24 0q12-30 26 0q10-22 24 0" fill="#240a2b" /></g>}
    {k === 'akhir' && <g><path d="M0 128Q200 96 400 128V170H0Z" fill="#4e6b5a" /><path d="M176 136V92a24 24 0 0 1 48 0v44Z" fill="#d6d5dc" /><path d="M212 71a24 24 0 0 1 12 21v44h-12Z" fill="#aeadb8" /><path d="M188 96h20M192 106h12" stroke="#7d7c89" stroke-width="3" /></g>}
    <path d="M0 146H400V170H0Z" fill="#8a4f2a" /><path d="M0 146H400V150H0Z" fill="#c07a45" /><path d="M50 150v20M120 150v20M200 150v20M280 150v20M350 150v20" stroke="#6b3b1d" stroke-width="1.500" />
    <g fill="url(#tir)"><path d="M0 0H52C50 60 40 110 20 152H0Z" /><path d="M400 0H348C350 60 360 110 380 152H400Z" /></g><g stroke="#5e0a1c" stroke-opacity=".5" stroke-width="2" fill="none"><path d="M14 0Q16 80 6 150M32 0Q32 70 18 140M386 0Q384 80 394 150M368 0Q368 70 382 140" /></g>
    <path d="M0 0H400V9Q375 22 350 9Q325 22 300 9Q275 22 250 9Q225 22 200 9Q175 22 150 9Q125 22 100 9Q75 22 50 9Q25 22 0 9Z" fill="#a5182f" /><path d="M0 9Q25 22 50 9Q75 22 100 9Q125 22 150 9Q175 22 200 9Q225 22 250 9Q275 22 300 9Q325 22 350 9Q375 22 400 9" stroke="#ffc53d" stroke-width="2.500" fill="none" />
  </svg>;
}
