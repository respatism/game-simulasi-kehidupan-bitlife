import type { Life, Person, Result } from '../core/types';
import { AKSI, BARANG, BOCAH, BUKA_KECIL, HADIAH, HUBUNGAN, PERAN, PINTA, RASA, SIFAT, TANGGAP, TERIMA, UMUM, WATAK, type Aksi, type KRasa } from '../data/reaksi';
import { loreToken } from '../data/lore';
import { act, apply, bump, has, log } from '../core/effects';
import { cap, chance, clamp, int, money, pick, range, use, usable, weighted } from '../core/util';
import { addPerson, first } from './people';
import { gajiOrang } from './keluarga';

const LOVE = ['pacar', 'tunangan', 'pasangan'], RUMAH = ['ayah', 'ibu', 'saudara', 'anak', 'pasangan'];
export const BATAS_TEMU = 3;
const isi = (s: Life, p: Person, t: string) => cap(t.replaceAll('{n}', first(p)).replace(/\{(\w+)\}/g, (m, k) => loreToken(s, k) ?? m));
/** Pilih kalimat yang belum muncul di catatan akhir-akhir ini. */
function segar(s: Life, p: Person, xs: string[]): string {
  const baru = s.log.slice(-120).map(l => l.text).join('\n'); const a = xs.map(x => isi(s, p, x)); const b = a.filter(x => !baru.includes(x)); return pick(s, b.length ? b : a);
}
/** Masih marah atau sedih karena kejadian tahun ini atau tahun lalu. */
export const suasana = (s: Life, p: Person): KRasa | null => p.rasa && p.rasa in RASA && s.age - (p.rasaTh ?? -9) <= 1 ? p.rasa as KRasa : null;

export function aksiUntuk(s: Life, p: Person): Aksi[] {
  return (Object.keys(AKSI) as Aksi[]).filter(k => {
    if (k === 'rayu') return LOVE.includes(p.kind) && s.age >= 18 && p.age >= 18;
    if (k === 'maaf') return p.close < 50 || ['marah', 'murka', 'tersinggung', 'kecewa', 'cemburu'].includes(suasana(s, p) ?? '');
    if (k === 'traktir') return s.age >= 10; if (k === 'nasihat') return s.age >= 8 && p.age >= 12;
    if (k === 'curhat' || k === 'hina') return s.age >= 4 && p.age >= 6; if (k === 'bantu') return s.age >= 6; return true;
  });
}
/** Bobot setiap perasaan: watak, kedekatan, suasana hati, riwayat, dan keadaan pemain ikut menentukan. */
export function bobot(s: Life, p: Person, dasar: Partial<Record<KRasa, number>>, x: { maaf?: boolean; hina?: boolean; ulang?: number } = {}): [KRasa, number][] {
  const S = SIFAT[p.trait] ?? {}, H = HUBUNGAN[p.kind] ?? {}, lalu = suasana(s, p), kesal = lalu && RASA[lalu].baik < 0 && !x.maaf; const ada = { ...dasar };
  // cemburu hanya masuk akal dari orang yang merasa memiliki
  if (!x.maaf && !x.hina && (LOVE.includes(p.kind) || p.trait === 'cemburuan') && ada.cemburu === undefined) ada.cemburu = s.flags.selingkuh && LOVE.includes(p.kind) ? 9 : 3;
  return (Object.entries(ada) as [KRasa, number][]).map(([k, w]) => {
    const R = RASA[k]; const g = R.baik > 0 ? 'baik' : R.baik < 0 ? 'buruk' : null; let v = w * (S[k] ?? 1) * (H[k] ?? 1) * (g ? (S[g] ?? 1) * (H[g] ?? 1) : 1);
    if (!x.hina) {
      if (R.baik > 0) v *= 0.3 + p.close / 70; else if (R.baik < 0) v *= 2.2 - p.close / 55;
      if (kesal) v *= R.baik > 0 ? 0.35 : R.baik < 0 ? 2.5 : 1.3; else if (lalu && RASA[lalu].baik > 0 && R.baik > 0) v *= 1.15;
    }
    if (R.baik > 0 && has(s, 'karismatik')) v *= 1.3; if (R.baik < 0 && s.stress > 70) v *= 1.3;
    if (k === 'curiga' && s.stats.karma < 35) v *= 1.7; if (k === 'luluh') v *= 0.5 + s.stats.karma / 100; if (k === 'kagum' && (s.fame.fame > 40 || s.stats.smarts > 80)) v *= 1.6;
    if (x.ulang && !x.hina) v *= R.baik > 0 ? 0.65 ** x.ulang : k === 'bosan' ? 1 + x.ulang * 2.5 : 1;
    return [k, v];
  });
}
/** Kalimat tanggapan: gabungan kalimat khas aksi, watak, hubungan, dan yang umum. */
function tanggapan(s: Life, p: Person, aksi: Aksi | 'hadiah', k: KRasa): string {
  if (p.age < 12 || (s.age < 12 && p.age < 16)) return segar(s, p, BOCAH[k] ?? UMUM[k]);
  const khas = aksi === 'hadiah' ? TERIMA[k] ?? [] : TANGGAP[`${aksi}.${k}`] ?? [], dewasa = s.age >= 16 || p.kind !== 'pasangan';
  return segar(s, p, [...khas, ...khas, ...(WATAK[`${p.trait}.${k}`] ?? []), ...(dewasa ? PERAN[`${p.kind}.${k}`] ?? [] : []), ...(khas.length > 1 ? [] : UMUM[k] ?? [])]);
}
function rasakan(s: Life, p: Person, k: KRasa, kali = 1) {
  const R = RASA[k]; apply(s, { rel: int(s, R.rel[0], R.rel[1]) * kali, happiness: R.b, stress: R.t }, p); p.rasa = k; p.rasaTh = s.age; bump(s, 'rasa:' + k);
}
/** Buntut percakapan: tidak selalu ada, dan itulah yang membuat hubungan terasa hidup. */
function buntut(s: Life, p: Person, k: KRasa): string {
  const R = RASA[k], n = first(p), dewasa = s.age >= 16 && p.age >= 16;
  if (p.kind === 'musuh' && R.baik > 0 && p.close > 40) { p.kind = 'teman'; return `Permusuhan kalian berakhir hari itu.`; }
  if (p.kind === 'kenalan' && R.baik > 0 && p.close >= 15) { p.kind = 'teman'; p.close = Math.max(p.close, 30); return `Rasanya seperti tidak pernah berpisah. ${n} kembali menjadi temanmu.`; }
  if (R.baik < 0 && p.kind === 'teman' && p.close < 12 && chance(s, 0.6)) { p.kind = 'musuh'; return `${n} kini menganggapmu musuh.`; }
  if (['pacar', 'tunangan'].includes(p.kind) && R.baik < 0 && p.close < 18 && chance(s, 0.6)) { p.kind = 'mantan'; apply(s, { happiness: -10, stress: 6 }); return `${n} mengakhiri hubungan kalian malam itu juga.`; }
  if (!chance(s, 0.34)) return '';
  const lain = s.people.filter(q => q.alive && q !== p && RUMAH.includes(q.kind)), pilihan: [number, () => string][] = [];
  const add = (w: number, if_: boolean, f: () => string) => { if (if_) pilihan.push([w, f]); };
  if (R.baik > 0) {
    add(3, dewasa && p.money > 800 && k !== 'luluh', () => { const v = Math.min(p.money * 0.05, 30 + gajiOrang(s, p) * 0.02); p.money -= v; s.cash += v; return `Sebelum pulang, ${n} menyelipkan ${money(s, v)} ke tanganmu.`; });
    add(3, p.smarts > 60 && s.age >= 6, () => { apply(s, { smarts: 2 }); return `Dari obrolan itu kamu belajar hal baru.`; });
    add(3, s.age >= 5 && s.people.filter(q => q.alive && q.kind === 'teman').length < 7, () => { const t = addPerson(s, 'teman', { age: Math.max(4, s.age + int(s, -2, 2)), close: int(s, 45, 65) }); return `${n} mengenalkanmu kepada ${t.name}, dan kalian langsung cocok.`; });
    add(3, RUMAH.includes(p.kind) && lain.length > 0, () => { lain.forEach(q => { q.close = clamp(q.close + 3); }); return 'Suasana rumah ikut menghangat.'; });
    add(2, !!s.job && dewasa, () => { apply(s, { kpi: 3, boss: 3 }); return `${n} kebetulan kenal atasanmu, dan memujimu di depannya.`; });
    add(2, true, () => { apply(s, { health: 3 }); return 'Kamu tidur lebih nyenyak dari biasanya.'; });
    add(2, p.trait === 'dermawan' || p.trait === 'hangat', () => { apply(s, { karma: 3 }); return `Kebaikan ${n} menular sampai ke orang-orang di sekitarmu.`; });
  } else if (R.baik < 0) {
    add(4, RUMAH.includes(p.kind) && lain.length > 0, () => { lain.forEach(q => { q.close = clamp(q.close - 3); }); const q = pick(s, lain); return `${first(q)} memihak ${n}, dan rumah terasa dingin.`; });
    add(3, s.age >= 12 && s.fame.fame > 15, () => { apply(s, { image: -5 }); return 'Besoknya kabar pertengkaran kalian muncul di media.'; });
    add(3, s.edu.stage !== 'none', () => { apply(s, { popular: -4 }); return 'Ceritanya menyebar di sekolah sebelum jam makan siang.'; });
    add(3, k === 'marah' || k === 'murka', () => { apply(s, { stress: 4 }); return `Kalimat terakhir ${n} terngiang sampai kamu sulit tidur.`; });
    add(2, k === 'murka' && dewasa && s.cash > 300, () => { const v = Math.min(s.cash * 0.1, 400); apply(s, { cash: -v }); return `Kamu mengganti barang yang pecah seharga ${money(s, v)}.`; });
    add(3, k !== 'murka' && p.trait !== 'keras kepala', () => { apply(s, { rel: 6 }, p); return `Malamnya ${n} mengirim pesan: "Maaf, aku terbawa emosi."`; });
    add(2, true, () => { apply(s, { rel: -4 }, p); return `${n} tidak menjawab teleponmu selama sebulan.`; });
  } else add(1, k === 'sedih' || k === 'canggung', () => { apply(s, { rel: 4 }, p); return `Beberapa hari kemudian ${n} mengajakmu mengulanginya, kali ini dengan benar.`; });
  return weighted(s, pilihan, x => x[0])?.[1]() ?? '';
}
const kecilkan = (t: string) => t[0].toLowerCase() + t.slice(1);
const rangkai = (...t: string[]) => t.filter(Boolean).join(' ');
const hasil = (k: KRasa, t: string) => ({ t, tone: RASA[k].tone, rasa: RASA[k].nama });

export const biayaAksi = (k: Aksi) => AKSI[k].biaya ?? 0;
export function interaksi(s: Life, p: Person, k: Aksi): Result | void {
  if (!usable(s, `talk:${p.id}`, BATAS_TEMU) || !aksiUntuk(s, p).includes(k) || s.cash < biayaAksi(k)) return; const ulang = s.used[`talk:${p.id}:${k}`] ?? 0; use(s, `talk:${p.id}`); use(s, `talk:${p.id}:${k}`); bump(s, 'interaksi');
  return act(s, 'relasi', p, () => {
    const A = AKSI[k], kecil = s.age < 12 || p.age < 12; if (A.biaya) s.cash -= A.biaya; if (k === 'hina') apply(s, { karma: -3 }); if (k === 'maaf' || k === 'bantu') apply(s, { karma: 1 });
    const R = weighted(s, bobot(s, p, A.w, { maaf: k === 'maaf', hina: k === 'hina', ulang }), x => x[1])![0];
    const buka = segar(s, p, kecil && BUKA_KECIL[k] || A.buka), jawab = tanggapan(s, p, k, R); rasakan(s, p, R);
    return hasil(R, rangkai(buka, jawab, buntut(s, p, R)));
  });
}
export const HADIAH_KELAS = [['Kecil', 40, 0.8], ['Bagus', 500, 1.25], ['Mewah', 8000, 1.9]] as const;
export function gift(s: Life, p: Person, i: number): Result {
  use(s, `gift:${p.id}`); const [, biaya, kali] = HADIAH_KELAS[i];
  return act(s, 'relasi', p, () => {
    s.cash -= biaya; apply(s, { karma: 1 }); const w = { ...HADIAH[i].w }; if (p.trait === 'materialistis') { if (i === 0) w.kecewa = 30; else { w.bahagia = 60; w.kagum = 25; } } if (p.kind === 'musuh') w.marah = 8;
    const k = weighted(s, bobot(s, p, w), x => x[1])![0], barang = segar(s, p, BARANG[i]), t = tanggapan(s, p, 'hadiah', k); rasakan(s, p, k, RASA[k].baik > 0 ? kali * (p.trait === 'materialistis' ? 1.25 : 1) : 0.7);
    let balas = ''; if (RASA[k].baik > 0 && p.age >= 12 && chance(s, p.trait === 'dermawan' ? 0.5 : 0.18)) { apply(s, { happiness: 4 }); balas = `Minggu depannya ${first(p)} membalas dengan ${kecilkan(isi(s, p, pick(s, BARANG[0].slice(1, 5))))}.`; }
    return hasil(k, rangkai(`Kamu memberi ${first(p)} ${kecilkan(barang)}.`, t, balas));
  });
}
export function askMoney(s: Life, p: Person): Result {
  use(s, `ask:${p.id}`);
  return act(s, 'uang', p, () => {
    const q = suasana(s, p), ketus = q && RASA[q].baik < 0 ? 0.35 : 1, D = p.trait === 'dermawan' ? 2.2 : p.trait === 'materialistis' ? 0.4 : 1, dekat = p.close / 60, sering = s.count['minta:' + p.id] ?? 0; bump(s, 'minta:' + p.id);
    const punya = p.money > 150, k = weighted(s, ['royal', 'beri', 'ceramah', 'halus', 'tersinggung', 'marah'] as const, x => ({
      royal: punya ? 6 * dekat * D * ketus : 0, beri: punya ? 34 * dekat * D * ketus / (1 + sering * 0.25) : 0, ceramah: punya ? 22 * dekat * ketus * (p.age > s.age + 15 ? 1.5 : 0.5) : 0,
      halus: punya ? 16 : 60, tersinggung: 12 * (1.5 - p.close / 100) * (1 + sering * 0.5), marah: 5 * (1.6 - p.close / 100) * (1 + sering * 0.5) * (p.trait === 'bijak' ? 0.2 : 1) }[x]))!;
    const t = segar(s, p, PINTA[k]), R: KRasa = ({ royal: 'bahagia', beri: 'hangat', ceramah: 'biasa', halus: 'canggung', tersinggung: 'tersinggung', marah: 'marah' } as const)[k]; p.rasa = R; p.rasaTh = s.age;
    if (k === 'halus' || k === 'tersinggung' || k === 'marah') { apply(s, { rel: { halus: -2, tersinggung: -7, marah: -13 }[k], stress: k === 'marah' ? 4 : 1 }, p); return { t, tone: k === 'halus' ? 'neutral' as const : 'bad' as const, rasa: RASA[R].nama }; }
    const v = Math.round(Math.min(p.money * range(s, 0.02, 0.08), Math.max(200, gajiOrang(s, p) * 0.5)) * (k === 'royal' ? 2.5 : 1)); p.money -= v; apply(s, { cash: v, rel: k === 'royal' ? 2 : -3, stress: k === 'ceramah' ? 3 : 0 }, p); return { t: `${t} Kamu menerima ${money(s, v)}.`, tone: 'good' as const, rasa: k === 'ceramah' ? 'Menceramahi' : RASA[R].nama };
  });
}

/* ---------- hubungan yang bergerak sendiri ---------- */
const INISIATIF: { w: number; if: (p: Person, k: KRasa | null) => boolean; t: string[]; rasa: KRasa; rel: number; b: number }[] = [
  { w: 5, if: (_, k) => !!k && RASA[k].baik < 0, t: ['{n} mengetuk pintumu dan meminta maaf lebih dulu.', '{n} mengirim {makan} tanpa pesan. Itu caranya berdamai.'], rasa: 'luluh', rel: 14, b: 5 },
  { w: 4, if: (_, k) => k === 'marah' || k === 'murka' || k === 'tersinggung', t: ['{n} masih menyimpan kejadian tahun lalu, dan menyebutnya di setiap kesempatan.', '{n} sengaja tidak menyapamu di acara keluarga.'], rasa: 'dingin', rel: -6, b: -3 },
  { w: 4, if: p => p.close > 55, t: ['{n} tiba-tiba menelepon, hanya untuk mendengar suaramu.', '{n} muncul membawa {jajan} di hari terburukmu.', '{n} mengingat tanggal yang kamu sendiri lupa.'], rasa: 'hangat', rel: 7, b: 5 },
  { w: 3, if: p => p.close < 60, t: ['{n} salah paham dengan pesan singkatmu dan marah selama dua minggu.', '{n} mendengar kamu membicarakannya. Separuhnya benar.'], rasa: 'tersinggung', rel: -8, b: -3 },
  { w: 2, if: p => p.close > 40, t: ['{n} sedang melewati tahun yang berat dan jarang keluar rumah.', '{n} menjawab semua orang dengan "aku baik-baik saja". Kamu tidak percaya.'], rasa: 'sedih', rel: -1, b: -2 },
  { w: 2, if: p => p.kind === 'pacar' || p.kind === 'pasangan' || p.trait === 'cemburuan', t: ['{n} bertanya kenapa akhir-akhir ini kamu lebih sering pulang malam.', '{n} merasa kamu lebih peduli pada orang lain.'], rasa: 'cemburu', rel: -6, b: -2 },
];
/** Sesekali orang lain yang memulai: menelepon, tersinggung, atau datang berdamai. */
export function relasiYear(s: Life) {
  if (s.age < 6 || s.crime.prison) return; const o = s.people.filter(p => p.alive && p.age >= 12 && p.kind !== 'kerabat'); if (!o.length || !chance(s, 0.2)) return;
  const p = weighted(s, o, q => (suasana(s, q) ? 3 : 1)); if (!p) return; const q = suasana(s, p), e = weighted(s, INISIATIF, x => (x.if(p, q) ? x.w : 0)); if (!e) return;
  apply(s, { rel: e.rel, happiness: e.b }, p); p.rasa = e.rasa; p.rasaTh = s.age; if (e.rasa === 'luluh' && p.kind === 'musuh') p.kind = 'teman'; log(s, 'relasi', segar(s, p, e.t), e.rel > 0 ? 'good' : 'bad');
}
