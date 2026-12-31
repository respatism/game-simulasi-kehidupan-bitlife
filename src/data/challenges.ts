import type { Life } from '../core/types';
import { money, num } from '../core/util';
import { netWorth } from '../systems/finance';
import { kids } from '../systems/people';
import { log } from '../core/effects';

export interface Goal { l: (s: Life) => string; v: (s: Life) => [number, number]; money?: boolean }
export interface Challenge { id: string; name: string; tag: 'Kekayaan' | 'Karier' | 'Keluarga' | 'Hukum' | 'Ketenaran' | 'Hidup'; desc: string; setup?: (s: Life) => void; goals: Goal[]; fail?: (s: Life) => string | null }
const g = (l: string | ((s: Life) => string), v: Goal['v'], m = false): Goal => ({ l: typeof l === 'string' ? () => l : l, v, money: m });
const n = (k: string) => (s: Life) => s.count[k] ?? 0;
const poor = (s: Life) => { s.flags.kelas = 1; s.people.forEach(p => { if (p.kind === 'ayah' || p.kind === 'ibu') p.money = Math.min(p.money, 300); }); };
export const CHALLENGES: Challenge[] = [
  { id: 'nol', name: 'Dari Nol ke Puncak', tag: 'Kekayaan', desc: 'Lahir di keluarga tanpa tabungan, lalu kumpulkan kekayaan bersih tujuh digit sebelum usia 60.', setup: poor, goals: [g(s => `Kekayaan bersih ${money(s, 1e6)}`, s => [Math.max(0, netWorth(s)), 1e6], true), g('Miliki 2 properti', s => [s.props.length, 2])], fail: s => (s.age > 60 ? 'Usiamu melewati 60 tahun.' : null) },
  { id: 'taat', name: 'Warga Teladan', tag: 'Hukum', desc: 'Capai usia 70 tanpa satu pun kejahatan, dengan karma tinggi.', goals: [g('Usia 70', s => [s.age, 70]), g('Karma 75', s => [s.stats.karma, 75])], fail: s => (n('kriminal')(s) || n('selundup')(s) || n('heistCoba')(s) || n('suap')(s) || s.crime.record.length ? 'Kamu melanggar hukum.' : null) },
  { id: 'buron', name: 'Buronan Abadi', tag: 'Hukum', desc: 'Kabur dari penjara dua kali dan bertahan sebagai buronan total 10 tahun.', goals: [g('Kabur dari penjara 2 kali', s => [s.crime.escapes, 2]), g('10 tahun jadi buronan', s => [n('tahunBuron')(s), 10])] },
  { id: 'bos', name: 'Raja Pelabuhan', tag: 'Hukum', desc: 'Naik dari pesuruh menjadi bos besar sindikat dan sukseskan 3 perampokan.', goals: [g('Pangkat Bos besar', s => [s.crime.rank, 5]), g('3 perampokan sukses', s => [n('heist')(s), 3])] },
  { id: 'ceo', name: 'Tangga Kaca', tag: 'Karier', desc: 'Mulai sebagai staf, akhiri sebagai CEO.', goals: [g('Jadi CEO', s => [n('ceo')(s), 1]), g('6 kali promosi', s => [n('promosi')(s), 6])] },
  { id: 'presiden', name: 'Menuju Istana', tag: 'Karier', desc: 'Menangkan jabatan tertinggi negeri dengan karma tetap di atas 50.', goals: [g('Jadi Presiden', s => [n('presiden')(s), 1]), g('Karma 50', s => [s.stats.karma, 50])] },
  { id: 'bintang', name: 'Bintang Kampung', tag: 'Ketenaran', desc: 'Dari keluarga sederhana ke ketenaran 90 dan sejuta penggemar.', setup: poor, goals: [g('Fame 90', s => [s.fame.fame, 90]), g(() => `${num(1e6)} penggemar`, s => [s.fame.fans, 1e6]), g('1 piala penghargaan', s => [n('piala')(s), 1])] },
  { id: 'dinasti', name: 'Akar yang Panjang', tag: 'Keluarga', desc: 'Lanjutkan keluargamu sampai generasi ke-4.', goals: [g('Generasi ke-4', s => [s.gen, 4])] },
  { id: 'setia', name: 'Sampai Rambut Memutih', tag: 'Keluarga', desc: 'Menikah 40 tahun dengan satu orang dan besarkan 3 anak yang dekat denganmu.', goals: [g('40 tahun pernikahan', s => [n('maxNikah')(s), 40]), g('3 anak dengan hubungan 60+', s => [kids(s).filter(k => k.close >= 60).length, 3])], fail: s => (n('cerai')(s) ? 'Kamu bercerai.' : null) },
  { id: 'serigala', name: 'Serigala Bursa', tag: 'Kekayaan', desc: 'Raup keuntungan besar hanya dari pasar, tanpa pernah bangkrut.', goals: [g(s => `Laba jual ${money(s, 500000)}`, s => [n('cuan')(s), 500000], true)], fail: s => (n('bangkrut')(s) ? 'Kamu bangkrut.' : null) },
  { id: 'sarjana', name: 'Haus Ilmu', tag: 'Hidup', desc: 'Raih 4 gelar dan kecerdasan 95.', goals: [g('4 gelar', s => [s.edu.degrees.length, 4]), g('Cerdas 95', s => [s.stats.smarts, 95])] },
  { id: 'dunia', name: 'Warga Dunia', tag: 'Hidup', desc: 'Tinggal di berbagai negeri dan jalani tradisi khas lima negara.', goals: [g('Tradisi 5 negara', s => [n('budaya')(s), 5]), g('Pindah negara 4 kali', s => [n('pindah')(s), 4])] },
  { id: 'abad', name: 'Satu Abad', tag: 'Hidup', desc: 'Rayakan ulang tahun ke-100 dengan hati gembira.', goals: [g('Usia 100', s => [s.age, 100]), g('Bahagia 60', s => [s.stats.happiness, 60])] },
];
export const progress = (s: Life, c: Challenge) => c.goals.map(x => { const [a, b] = x.v(s); return { label: x.l(s), cur: Math.min(a, b), max: b, money: x.money, done: a >= b }; });
export function checkChallenge(s: Life) {
  if (!s.challenge || s.challengeDone || s.challengeFail) return; const c = CHALLENGES.find(x => x.id === s.challenge); if (!c) return;
  const f = c.fail?.(s);
  if (f) { s.challengeFail = true; log(s, 'umum', `Misi "${c.name}" gagal. ${f}`, 'bad'); return; }
  if (progress(s, c).every(p => p.done)) { s.challengeDone = s.age; log(s, 'umum', `Misi "${c.name}" selesai di usia ${s.age}!`, 'big'); }
}
