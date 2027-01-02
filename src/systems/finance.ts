import type { Item, Life, Property } from '../core/types';
import { namaLokal } from './budaya';
import { COUNTRIES } from '../data/world';
import { ITEMS, PROPS, TICKERS } from '../data/assets';
import { act, apply, bump, has, log } from '../core/effects';
import { chance, clamp, gauss, int, money, pick, range, rnd, uid, use } from '../core/util';
import { kids, spouse } from './people';
import { beban, hargaDunia, tukarUang } from '../data/ekonomi';
import { gajiOrang, uangKeluarga } from './keluarga';

export const price = (s: Life, id: string) => s.market.prices[id]?.at(-1) ?? 0;
export const holdingsValue = (s: Life) => Object.entries(s.holdings).reduce((a, [k, h]) => a + h.qty * price(s, k), 0);
export const propValue = (p: Property) => p.value * (0.7 + p.condition / 330);
export const breakdown = (s: Life) => ({
  tunai: s.cash, investasi: holdingsValue(s), properti: s.props.reduce((a, p) => a + propValue(p), 0),
  koleksi: s.items.reduce((a, i) => a + (i.checked && !i.real ? i.value * 0.05 : i.value), 0), bisnis: s.businesses.reduce((a, b) => a + b.value * b.saham / 100, 0),
  utang: -(s.loan + s.studentLoan + s.props.reduce((a, p) => a + p.mortgage, 0) + s.businesses.reduce((a, b) => a + b.debt, 0)),
});
export const netWorth = (s: Life) => Object.values(breakdown(s)).reduce((a, b) => a + b, 0);

/* ---------- pasar ---------- */
const rollNext = (s: Life) => {
  const r = { normal: 0, boom: 0.13, resesi: -0.24 }[s.market.regime];
  for (const t of TICKERS) {
    let v = t.drift + r * t.beta + t.vol * gauss(s);
    if (t.kind === 'Kripto' && chance(s, 0.12)) v -= 0.5;
    s.market.next[t.id] = clamp(v, t.kind === 'Obligasi' ? -0.06 : -0.88, 3.5);
  }
};
export function initMarket(s: Life) {
  for (const t of TICKERS) { const a = [t.start * range(s, 0.8, 1.2)]; for (let i = 0; i < 7; i++) a.push(Math.max(0.01, a.at(-1)! * (1 + clamp(t.drift + t.vol * gauss(s), -0.7, 2)))); s.market.prices[t.id] = a; }
  rollNext(s);
}
const NEWS = {
  normal: ['Pasar bergerak wajar.', 'Analis berbeda pendapat, investor menunggu.', 'Suku bunga ditahan, pasar tenang.'],
  boom: ['Pasar sedang bergairah, semua orang mendadak jadi analis.', 'Dana asing masuk deras, indeks memecahkan rekor.'],
  resesi: ['Resesi: PHK di mana-mana, emas diburu.', 'Kepercayaan investor runtuh, saham berguguran.'],
};
export function marketYear(s: Life) {
  const m = s.market;
  let div = 0;
  for (const t of TICKERS) {
    const a = m.prices[t.id]; a.push(Math.max(0.01, a.at(-1)! * (1 + (m.next[t.id] ?? 0)))); if (a.length > 30) a.shift();
    const h = s.holdings[t.id]; if (h && t.yield) div += h.qty * a.at(-1)! * t.yield;
  }
  if (--m.left <= 0) {
    const r = rnd(s); m.regime = m.regime === 'normal' ? (r < 0.45 ? 'boom' : r < 0.85 ? 'resesi' : 'normal') : m.regime === 'boom' && r < 0.4 ? 'resesi' : 'normal';
    m.left = int(s, m.regime === 'normal' ? 3 : 1, m.regime === 'normal' ? 7 : 3);
  }
  m.news = pick(s, NEWS[m.regime]); rollNext(s);
  for (const it of s.items) { const d = ITEMS[it.type]; it.value = Math.max(d.min * hargaDunia(s.country) * 0.05, it.value * (1 + d.drift + d.vol * gauss(s))); }
  return div;
}
export function hint(s: Life, id: string): string | null {
  if (s.talent !== 'pasar') return null; const n = s.market.next[id];
  return n > 0.25 ? 'Nalurimu: bakal melesat' : n > 0.03 ? 'Nalurimu: cenderung naik' : n > -0.08 ? 'Nalurimu: datar' : 'Nalurimu: jauhi dulu';
}
export function buy(s: Life, id: string, amount: number) {
  return act(s, null, undefined, () => {
    const a = Math.min(amount, s.cash); if (a <= 0) return 'Uang tunai tidak cukup.'; const p = price(s, id); const h = s.holdings[id] ?? { qty: 0, avg: 0 }; const q = a / p;
    s.holdings[id] = { qty: h.qty + q, avg: (h.qty * h.avg + a) / (h.qty + q) }; s.cash -= a; bump(s, 'trade');
    return { t: `Membeli ${id} senilai ${money(s, a)}.`, tone: 'good' as const };
  });
}
export function sell(s: Life, id: string, frac: number) {
  return act(s, null, undefined, () => {
    const h = s.holdings[id]; if (!h) return 'Kamu tidak memegang aset ini.'; const q = h.qty * frac; const v = q * price(s, id); const g = v - q * h.avg; const tax = Math.max(0, g) * 0.05;
    s.cash += v - tax; h.qty -= q; if (frac >= 1 || h.qty * price(s, id) < 0.01) delete s.holdings[id];
    if (g > 0) bump(s, 'cuan', g); if (Math.abs(g) > 1000) log(s, 'uang', `Menjual ${id}: ${g >= 0 ? 'untung' : 'rugi'} ${money(s, Math.abs(g))}.`, g >= 0 ? 'good' : 'bad');
    return { t: `Menjual ${id} senilai ${money(s, v)}, ${g >= 0 ? 'untung' : 'rugi'} ${money(s, Math.abs(g))}.`, tone: g >= 0 ? 'good' as const : 'bad' as const };
  });
}

/* ---------- properti ---------- */
export function refreshListings(s: Life) {
  s.listings = Array.from({ length: 6 }, () => {
    const type = pick(s, Object.keys(PROPS).filter(k => k !== 'pulau' || chance(s, 0.25))); const d = PROPS[type];
    const v = Math.round(d.min * Math.pow(d.max / d.min, rnd(s)) * Math.pow(1.012, s.age));
    return { id: uid(s, 'h'), type, name: namaLokal(s, d.name, d.names), value: v, condition: int(s, 30, 95), mortgage: 0, use: 'kosong' as const, bought: s.year, rent: Math.round(v * d.rent) };
  });
}
export const income = (s: Life) => (s.job?.salary ?? 0) + s.pension + s.businesses.reduce((a, b) => a + Math.max(0, b.lastProfit), 0) + s.props.reduce((a, p) => a + (p.use === 'sewa' ? p.rent : 0), 0);
export const canMortgage = (s: Life, p: Property) => s.age >= 18 && s.cash >= propValue(p) * 0.2 && propValue(p) * 0.8 * 0.11 < income(s) * 0.55 && s.loan < 50000;
export function buyProp(s: Life, p: Property, kpr: boolean) {
  return act(s, 'uang', undefined, () => {
    const v = propValue(p); s.listings = s.listings.filter(x => x.id !== p.id); s.cash -= kpr ? v * 0.2 : v; p.mortgage = kpr ? v * 0.8 : 0; p.bought = s.year; p.use = 'kosong'; s.props.push(p); bump(s, 'beliProp'); apply(s, { happiness: 6 });
    return { t: `Membeli ${p.name} seharga ${money(s, v)}${kpr ? ' lewat KPR' : ' tunai'}.`, tone: 'big' as const };
  });
}
export function sellProp(s: Life, p: Property) {
  return act(s, 'uang', undefined, () => { const v = propValue(p) * 0.97; s.cash += v - p.mortgage; s.props = s.props.filter(x => x.id !== p.id); return { t: `Menjual ${p.name} seharga ${money(s, v)}${p.mortgage > 1 ? `, ${money(s, p.mortgage)} dipakai melunasi KPR` : ''}.`, tone: 'good' as const }; });
}
export const renoCost = (p: Property) => p.value * 0.08;
export function renovate(s: Life, p: Property) {
  use(s, 'reno:' + p.id);
  return act(s, 'uang', undefined, () => {
    s.cash -= renoCost(p); if (chance(s, 0.1)) { p.condition = clamp(p.condition + 8); return { t: `Kontraktor kabur di tengah renovasi ${p.name}.`, tone: 'bad' as const }; }
    p.condition = clamp(p.condition + 32); p.value *= range(s, 1.05, 1.14); p.rent *= 1.1; return { t: `Renovasi ${p.name} selesai, nilainya naik.`, tone: 'good' as const };
  });
}
export function setUse(s: Life, p: Property, u: Property['use']) { if (u === 'huni') s.props.forEach(x => { if (x.use === 'huni') x.use = 'kosong'; }); p.use = u; }

/* ---------- koleksi ---------- */
export function refreshAuction(s: Life) {
  s.auction = Array.from({ length: 5 }, (_, i): Item => {
    const type = i === 0 ? pick(s, ['motor', 'mobil']) : pick(s, Object.keys(ITEMS)); const d = ITEMS[type]; const v = Math.round(d.min * hargaDunia(s.country) * Math.pow(d.max / d.min, rnd(s)));
    return { id: uid(s, 'i'), type, name: pick(s, d.names), value: v, bought: Math.round(v * range(s, 0.8, 1.25)), real: !chance(s, d.fake), checked: d.fake === 0, year: s.year };
  });
}
export function buyItem(s: Life, it: Item) {
  return act(s, 'uang', undefined, () => { s.auction = s.auction.filter(x => x.id !== it.id); s.cash -= it.bought; s.items.push(it); bump(s, 'koleksi'); apply(s, { happiness: 4 }); return { t: `Kamu membeli ${it.name} (${ITEMS[it.type].name.toLowerCase()}) seharga ${money(s, it.bought)}.`, tone: 'good' as const }; });
}
export const checkCost = (i: Item) => Math.max(30, i.bought * 0.03);
export function appraise(s: Life, it: Item) {
  return act(s, null, undefined, () => { s.cash -= checkCost(it); it.checked = true; return it.real ? { t: `${it.name}: asli.`, tone: 'good' as const } : { t: `${it.name}: palsu!`, tone: 'bad' as const }; });
}
export function sellItem(s: Life, it: Item) {
  return act(s, 'uang', undefined, () => {
    s.items = s.items.filter(x => x.id !== it.id); const caught = !it.real && !it.checked && chance(s, 0.6);
    const v = (!it.real && (it.checked || caught)) ? it.value * 0.05 : it.value * 0.95; s.cash += v;
    return { t: `Menjual ${it.name} seharga ${money(s, v)}${caught ? '. Pembeli menemukan bahwa barangnya palsu' : ''}.`, tone: v >= it.bought ? 'good' as const : 'bad' as const };
  });
}

/* ---------- pinjaman & gaya hidup ---------- */
export const LIFESTYLE = [['Irit', 4300], ['Biasa', 8200], ['Nyaman', 26000], ['Mewah', 130000]] as const;
export const maxLoan = (s: Life) => Math.max(0, Math.min(500000, income(s) * 1.2 + s.props.reduce((a, p) => a + (p.value - p.mortgage) * 0.3, 0)) - s.loan);
export function borrow(s: Life, a: number) { use(s, 'pinjam'); return act(s, 'uang', undefined, () => { s.loan += a; s.cash += a; return `Meminjam ${money(s, a)} dari bank, bunga 9% per tahun.`; }); }
export function repay(s: Life) { return act(s, 'uang', undefined, () => { const a = Math.min(s.cash, s.loan); s.loan -= a; s.cash -= a; const b = Math.min(s.cash, s.studentLoan); s.studentLoan -= b; s.cash -= b; return { t: `Membayar utang ${money(s, a + b)}.`, tone: 'good' as const }; }); }
export function livingCost(s: Life) {
  if (s.crime.prison || s.age < 18) return 0;
  // sebelum 25 dan belum bekerja: masih menumpang di rumah orang tua
  const home = s.age < 25 && !s.job && !s.props.length && s.people.some(p => p.alive && (p.kind === 'ayah' || p.kind === 'ibu'));
  const sp = spouse(s), base = LIFESTYLE[s.lifestyle][1] * beban(s.country) * (['kuliah', 'vokasi', 's2'].includes(s.edu.stage) || home ? 0.35 : 1);
  return (base * (s.props.some(p => p.use === 'huni') ? 0.65 : 1) + kids(s).filter(k => k.age < 19).length * 1500 - (sp ? 900 + Math.min(base * 0.5, gajiOrang(s, sp) * 0.15) : 0)) * (has(s, 'hemat') ? 0.8 : has(s, 'boros') ? 1.25 : 1);
}

export function financeYear(s: Life, extra: [string, number][]) {
  const L: [string, number][] = [...extra]; const tax = COUNTRIES[s.country].tax;
  if (s.pension) L.push(['Pensiun', s.pension]);
  else if (s.age >= 60 && !s.job && !s.crime.prison) L.push(['Santunan lansia', beban(s.country) > 1.1 ? 3000 : 5000]);
  else if (s.age >= 18 && !s.job && !s.retired && !s.businesses.length && !s.crime.prison && !['kuliah', 's2', 'vokasi'].includes(s.edu.stage)) L.push(['Kerja serabutan', 4400]);
  const div = marketYear(s); if (div > 1) L.push(['Dividen dan bunga', div]);
  const growth = { normal: 0.03, boom: 0.09, resesi: -0.07 }[s.market.regime];
  for (const p of s.props) {
    p.value *= 1 + growth + gauss(s) * 0.03; p.condition = clamp(p.condition - int(s, 1, 4)); p.rent *= 1.02;
    if (p.use === 'sewa') { const ok = chance(s, 0.93); L.push([`Sewa ${p.name}`, ok ? p.rent * (0.6 + p.condition / 250) : 0]); if (!ok) log(s, 'uang', `Penyewa ${p.name} kabur tanpa membayar.`, 'bad'); }
    if (p.type !== 'tanah') L.push([`Perawatan ${p.name}`, -p.value * 0.008]);
    if (p.mortgage > 0) { const pay = Math.min(p.mortgage * 1.07, Math.max(p.mortgage * 0.11, p.value * 0.03)); p.mortgage = p.mortgage * 1.07 - pay; if (p.mortgage < 5) { p.mortgage = 0; log(s, 'uang', `KPR ${p.name} lunas!`, 'good'); } L.push([`Cicilan ${p.name}`, -pay]); }
  }
  const taxable = L.filter(x => x[1] > 0).reduce((a, x) => a + x[1], 0); if (taxable > 3000) L.push(['Pajak', -taxable * tax * (taxable > 150000 ? 1.4 : 1)]);
  const c = livingCost(s); if (c > 0) L.push(['Biaya hidup', -c]);
  L.push(...uangKeluarga(s));
  if (s.age >= 60 && !s.crime.prison) { const k = kids(s).filter(a => a.age >= 24 && a.close > 50).reduce((a, x) => a + gajiOrang(s, x), 0) * (beban(s.country) > 1.1 ? 0.1 : 0.03); if (k > 50) L.push(['Kiriman anak', k]); }
  if (s.studentLoan > 0) { s.studentLoan *= 1.03; if (s.job) { const p = Math.min(s.studentLoan, Math.max(600, s.job.salary * 0.08)); s.studentLoan -= p; L.push(['Cicilan pinjaman kuliah', -p]); } }
  if (s.loan > 0) { s.loan *= 1.09; const p = Math.min(s.loan, Math.max(200, s.loan * 0.16)); s.loan -= p; L.push(['Cicilan bank', -p]); }
  s.cash += L.reduce((a, x) => a + x[1], 0); s.ledger = L.filter(x => Math.abs(x[1]) >= 1).map(([label, v]) => ({ label, v }));
  if (s.lifestyle === 3 && s.age >= 18) apply(s, { happiness: 3 }); if (s.lifestyle === 0 && s.age >= 18) apply(s, { happiness: -2 });
  if (s.cash < 0) {
    s.loan += -s.cash * 1.05; s.cash = 0; if (s.lifestyle > 0 && s.age >= 18) s.lifestyle = (s.lifestyle - 1) as Life['lifestyle'];
    log(s, 'uang', 'Pengeluaranmu melebihi pemasukan. Kekurangannya menjadi utang dan gaya hidupmu turun.', 'bad'); apply(s, { stress: 8, happiness: -5 });
  }
  const assets = netWorth(s) + s.loan;
  if (s.loan > 25000 && s.loan > assets * 1.6 + income(s) * 3 && s.age >= 21) bankrupt(s);
  refreshListings(s); refreshAuction(s);
}
export function bankrupt(s: Life) {
  s.props = s.props.filter(p => p.use === 'huni' && p.mortgage < p.value * 0.5).slice(0, 1); s.items = []; s.holdings = {}; s.businesses = []; s.loan = 0; s.cash = Math.min(s.cash, 500); s.flags.bangkrut = s.age; bump(s, 'bangkrut');
  apply(s, { happiness: -25, stress: 20 }); log(s, 'uang', 'Pengadilan menyatakan kamu bangkrut. Utang dihapus, hampir semua aset disita.', 'big');
}
export const worthYear = (s: Life) => { s.worth.push(Math.round(netWorth(s))); };
/** Pindah negara: semua nilai uang ditukar ke mata uang baru memakai kurs pasar. */
export function tukarHarta(s: Life, dari: string, ke: string) {
  const r = tukarUang(dari, ke), x = (o: object, ...ks: string[]) => { const q = o as Record<string, number>; for (const k of ks) if (q[k]) q[k] *= r; };
  x(s, 'cash', 'loan', 'studentLoan', 'pension'); x(s.count, 'cuan', 'hasilGelap');
  for (const h of Object.values(s.holdings)) h.qty *= r; for (const p of s.props) x(p, 'value', 'mortgage', 'rent'); for (const i of s.items) x(i, 'value', 'bought');
  for (const b of s.businesses) { x(b, 'value', 'debt', 'lastProfit'); b.laba = b.laba.map(v => v * r); } for (const g of s.freelance?.papan ?? []) x(g, 'bayar'); for (const p of [...s.people, ...s.suitors]) x(p, 'money'); for (const d of [...s.fame.deals, ...s.fame.offers]) x(d, 'pay'); for (const w of s.fame.works) x(w, 'income');
  s.worth = s.worth.map(w => Math.round(w * r)); for (const g of s.dynasty.past) x(g, 'worth'); for (const l of s.ledger) x(l, 'v'); refreshListings(s); refreshAuction(s);
}
