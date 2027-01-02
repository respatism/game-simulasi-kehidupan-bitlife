import type { Life } from '../core/types';
import { COUNTRIES } from '../data/world';
import { act, apply, has, log } from '../core/effects';
import { chance, clamp, gauss, int, pick, rnd, use } from '../core/util';
import { alive, partner } from './people';

export const ILLNESS: Record<string, { name: string; min: number; w: number; dmg: number; cost: number; cure: number; chronic?: boolean }> = {
  flu: { name: 'Flu berat', min: 1, w: 9, dmg: 4, cost: 60, cure: 0.95 }, tifus: { name: 'Tifus', min: 4, w: 3, dmg: 9, cost: 400, cure: 0.9 }, maag: { name: 'Maag akut', min: 14, w: 3, dmg: 4, cost: 200, cure: 0.8 },
  depresi: { name: 'Depresi', min: 14, w: 0, dmg: 5, cost: 900, cure: 0.6 }, hipertensi: { name: 'Hipertensi', min: 38, w: 4, dmg: 4, cost: 500, cure: 0.35, chronic: true }, diabetes: { name: 'Diabetes', min: 35, w: 3, dmg: 5, cost: 800, cure: 0.25, chronic: true },
  jantung: { name: 'Penyakit jantung', min: 45, w: 3, dmg: 12, cost: 12000, cure: 0.55, chronic: true }, kanker: { name: 'Kanker', min: 35, w: 1.6, dmg: 17, cost: 32000, cure: 0.45, chronic: true }, demensia: { name: 'Demensia', min: 68, w: 4, dmg: 8, cost: 3000, cure: 0.08, chronic: true },
};
export function sick(s: Life, id: string) { if (s.illness.some(i => i.id === id)) return; s.illness.push({ id, sev: 1, years: 0 }); log(s, 'umum', `Dokter mendiagnosis kamu mengidap ${ILLNESS[id].name.toLowerCase()}.`, 'bad'); apply(s, { happiness: -6 }); }
export function treat(s: Life, id: string) {
  use(s, 'obat:' + id); const d = ILLNESS[id];
  return act(s, 'umum', undefined, () => { apply(s, { cash: -d.cost }); if (chance(s, clamp(d.cure * COUNTRIES[s.country].health, 0.05, 0.97))) { s.illness = s.illness.filter(i => i.id !== id); apply(s, { health: d.dmg, happiness: 6 }); return { t: `Pengobatan ${d.name.toLowerCase()} berhasil.`, tone: 'good' as const }; } apply(s, { health: 3 }); return `Pengobatan ${d.name.toLowerCase()} menahan gejalanya, tapi belum menyembuhkan.`; });
}
export interface SelfAct { id: string; name: string; desc: string; cost: number; min: number; jail?: boolean; run: (s: Life) => string }
const say = (s: Life, ...x: string[]) => pick(s, x);
export const SELF: SelfAct[] = [
  { id: 'gym', name: 'Olahraga', desc: 'Sehat dan penampilan naik', cost: 0, min: 8, run: s => { apply(s, { health: int(s, 2, 5) + (s.talent === 'olahraga' ? 2 : 0), looks: int(s, 0, 3), stress: -6 }); return say(s, 'Kamu lari pagi keliling lapangan.', 'Kamu berenang sampai jari keriput.', 'Kamu bersepeda ke pinggir kota.'); } },
  { id: 'baca', name: 'Membaca buku', desc: 'Cerdas naik', cost: 0, min: 6, jail: true, run: s => { apply(s, { smarts: int(s, 1, 4) + (has(s, 'kutubuku') ? 2 : 0), stress: -3 }); return say(s, 'Kamu menamatkan novel tebal dalam seminggu.', 'Kamu membaca sejarah pelayaran sampai subuh.', 'Buku sains populer membuatmu melihat hujan secara berbeda.'); } },
  { id: 'meditasi', name: 'Meditasi', desc: 'Stres turun banyak', cost: 0, min: 8, jail: true, run: s => { apply(s, { stress: -int(s, 9, 16), happiness: 3 }); return say(s, 'Napasmu melambat, begitu juga isi kepalamu.', 'Sepuluh menit hening terasa seperti liburan.'); } },
  { id: 'salon', name: 'Perawatan diri', desc: 'Penampilan naik', cost: 180, min: 12, run: s => { apply(s, { looks: int(s, 2, 5), happiness: 4 }); return say(s, 'Potongan rambut barumu membuat orang menoleh.', 'Kulitmu terasa baru.'); } },
  { id: 'liburan', name: 'Liburan', desc: 'Bahagia naik, relasi dekat', cost: 1800, min: 18, run: s => { apply(s, { happiness: int(s, 9, 16), stress: -18, family: 5 }); return say(s, 'Kamu berlibur ke pulau kecil tanpa sinyal.', 'Kamu naik kereta malam dan bangun di kota asing.', 'Kamu mendaki gunung dan melihat lautan awan.'); } },
  { id: 'konser', name: 'Nonton konser', desc: 'Bahagia naik', cost: 90, min: 13, run: s => { apply(s, { happiness: int(s, 5, 10), stress: -6 }); return say(s, 'Suaramu habis karena ikut bernyanyi.', 'Hujan turun di lagu terakhir. Sempurna.'); } },
  { id: 'relawan', name: 'Jadi relawan', desc: 'Karma naik', cost: 0, min: 12, run: s => { apply(s, { karma: int(s, 4, 9), happiness: 3 }); return say(s, 'Kamu mengajar membaca di kampung pinggir sungai.', 'Kamu ikut membersihkan pantai.', 'Kamu membagikan makanan setelah banjir.'); } },
  { id: 'donasi', name: 'Donasi 5% tabungan', desc: 'Karma naik sesuai jumlah', cost: 0, min: 16, run: s => { const a = s.cash * 0.05; s.cash -= a; apply(s, { karma: clamp(Math.log10(Math.max(1, a)) * 3, 1, 18) }); s.count.donasi = (s.count.donasi ?? 0) + a; return 'Kamu menyumbangkan sebagian tabunganmu.'; } },
  { id: 'psikolog', name: 'Konseling', desc: 'Stres turun, bantu depresi', cost: 350, min: 12, run: s => { apply(s, { stress: -20, happiness: 6 }); for (const d of s.duka) d.berat *= 0.6; if (s.illness.some(i => i.id === 'depresi') && chance(s, 0.5)) { s.illness = s.illness.filter(i => i.id !== 'depresi'); return 'Setelah berbulan-bulan konseling, depresimu mereda.'; } return 'Psikologmu mengajukan satu pertanyaan yang terus kamu pikirkan.'; } },
  { id: 'cek', name: 'Cek kesehatan', desc: 'Sehat naik sedikit', cost: 250, min: 1, run: s => { apply(s, { health: int(s, 2, 6) }); return s.stats.health > 70 ? 'Hasil labmu bersih.' : 'Dokter menyarankan istirahat dan kurangi garam.'; } },
  { id: 'operasi', name: 'Operasi plastik', desc: 'Berisiko, bisa jadi lebih buruk', cost: 9000, min: 18, run: s => { const ok = chance(s, 0.78); apply(s, ok ? { looks: int(s, 8, 18) } : { looks: -int(s, 8, 20), health: -6, happiness: -8 }); return ok ? 'Hasil operasinya halus dan alami.' : 'Operasinya gagal. Cermin terasa seperti orang asing.'; } },
  { id: 'kasino', name: 'Kasino', desc: 'Pertaruhkan 10% tabungan', cost: 0, min: 21, run: s => { const a = s.cash * 0.1; const win = chance(s, 0.45); s.cash += win ? a : -a; apply(s, win ? { happiness: 7 } : { happiness: -6 }); return win ? 'Bola roulette berhenti di angkamu.' : 'Bandar tersenyum. Kamu tidak.'; } },
];
export function selfAct(s: Life, a: SelfAct) { use(s, 'diri:' + a.id); return act(s, ['liburan', 'operasi', 'kasino'].includes(a.id) ? 'umum' : null, undefined, () => { s.cash -= a.cost; return { t: a.run(s), tone: 'neutral' as const }; }); }

export function healthYear(s: Life): string | null {
  const st = s.stats; const old = s.age;
  apply(s, { stress: -7 - (has(s, 'santai') ? 5 : 0) - (s.retired ? 5 : 0) + (s.crime.prison ? 6 : 0) + (s.loan > 20000 ? 3 : 0) });
  const close = s.people.filter(p => p.alive && p.close > 60).length; const base = 56 + Math.min(16, close * 3) + (partner(s)?.close ?? 0) * 0.08 + (s.age < 12 ? 14 : 0) + (has(s, 'boros') ? 4 : 0) - s.stress * 0.22 - (s.crime.prison ? 12 : 0);
  st.happiness = clamp(st.happiness + (base - st.happiness) * 0.16 + gauss(s) * 2);
  const tough = has(s, 'tangguh') ? 0.65 : 1;
  // tubuh bergerak menuju batas sehat sesuai usia: pulih cepat saat muda, menurun saat menua
  const ceil = clamp(94 - Math.max(0, old - 30) * 0.62 * tough + (s.talent === 'olahraga' ? 6 : 0), 20, 99); const gap = ceil - st.health;
  st.health = clamp(st.health + gap * (gap > 0 ? (old < 40 ? 0.22 : 0.14) : 0.12) - (s.stress > 65 ? 2 : 0) - (st.happiness < 15 ? 1 : 0) + gauss(s) * 1.2);
  if (old > 28) st.looks = clamp(st.looks - (old > 60 ? 0.9 : 0.5)); if (old > 72) st.smarts = clamp(st.smarts - 0.6);
  if (has(s, 'jujur')) apply(s, { karma: 0.5 }); if (has(s, 'licik')) apply(s, { karma: -0.5 });
  for (const i of s.illness) { const d = ILLNESS[i.id]; i.years++; st.health = clamp(st.health - d.dmg * i.sev * tough); if (d.chronic) i.sev = Math.min(2, i.sev + 0.08); }
  s.illness = s.illness.filter(i => ILLNESS[i.id].chronic || chance(s, 0.4));
  if (rnd(s) < (0.04 + Math.max(0, old - 38) * 0.0026 + (100 - st.health) * 0.001) * tough) { const o = Object.entries(ILLNESS).filter(([k, d]) => old >= d.min && d.w && !s.illness.some(i => i.id === k)); if (o.length) { const total = o.reduce((a, x) => a + x[1].w, 0); let r = rnd(s) * total; for (const [k, d] of o) if ((r -= d.w) < 0) { sick(s, k); break; } } }
  if (st.happiness < 18 && old >= 14 && chance(s, 0.3)) sick(s, 'depresi');
  if (s.immortal) { st.health = Math.max(st.health, 25); return null; }
  const worst = [...s.illness].filter(i => ILLNESS[i.id].chronic && ILLNESS[i.id].dmg >= 8).sort((a, b) => ILLNESS[b.id].dmg - ILLNESS[a.id].dmg)[0];
  if (st.health <= 0) return worst ? ILLNESS[worst.id].name : 'Kesehatan yang memburuk';
  const p = 0.000028 * Math.exp(0.102 * (old - COUNTRIES[s.country].life * 0.6)) * (1.7 - st.health / 100) * tough + (worst ? 0.018 * worst.sev : 0);
  if (rnd(s) < p) return worst ? ILLNESS[worst.id].name : old > 60 ? pick(s, ['Usia tua', 'Meninggal dalam tidur', 'Serangan jantung', 'Stroke']) : pick(s, ['Serangan jantung mendadak', 'Kecelakaan lalu lintas', 'Aneurisma']);
  return null;
}
export const orphan = (s: Life) => alive(s, 'ayah', 'ibu').length === 0;
