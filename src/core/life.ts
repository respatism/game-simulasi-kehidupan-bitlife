import { berpulang } from '../systems/duka';
import type { Gender, Life, Person, Rupa, TreeNode } from './types';
import { mirip, rupaPenuh, warisi } from '../data/rupa';
import { COUNTRIES, TALENTS, TRAITS } from '../data/world';
import { addPerson, addTree, fname, kids, lname, spouse } from '../systems/people';
import { initMarket, netWorth, refreshAuction, refreshListings } from '../systems/finance';
import { refreshGoods } from '../systems/crime';
import { lahirkanKeluarga, kalimatOrtu, kelasKeluarga } from '../systems/keluarga';
import { KELAS } from '../data/ekonomi';
import { log } from './effects';
import { lore } from '../data/lore';
import { acakEtnis, etnisDari, etnisLain } from '../data/etnis';
import { chance, clamp, gauss, int, pick, rnd, sample } from './util';

export interface NewOpts {
  first: string; last: string; gender: Gender; country: string; /** `negara:kunci`; kosong berarti acak menurut negaranya */ etnis?: string; city: string; likes: Life['likes'];
  stats?: Life['stats']; talent?: string; trait?: string; seed?: number; rupa?: Rupa; god?: boolean; time?: boolean; year?: number;
}
export function blankLife(o: NewOpts): Life {
  const seed = (o.seed ?? Math.floor(Math.random() * 2 ** 31)) | 0;
  const year = o.year ?? new Date().getFullYear(); const id = 'L' + (seed >>> 0).toString(36);
  return {
    v: 1, id, rng: seed, uid: 0, first: o.first, last: o.last, gender: o.gender, seed: Math.abs(seed) + 1, rupa: { ...o.rupa }, likes: o.likes,
    country: o.country, origin: o.country, paspor: o.country, tiba: 0, situasi: null, etnis: o.etnis ?? '', city: o.city, born: year, year, age: 0, alive: true, cause: '',
    stats: o.stats ?? { happiness: 70, health: 90, smarts: 50, looks: 50, karma: 50 }, stress: 5, traits: [], talent: 'none',
    cash: 0, loan: 0, studentLoan: 0, lifestyle: 1,
    edu: { stage: 'none', yearsLeft: 0, grades: 60, popular: 50, hasSma: false, dropped: false, degrees: [], mapel: [50, 50, 50, 50], guru: null, sekolah: 'negeri', klubLv: 0, skripsi: 0, magang: 0, organ: 0, prestasi: [], sertifikat: {} },
    job: null, jobYears: 0, perk: [], riwayat: [], retired: false, pension: 0, freelance: null, businesses: [],
    market: { prices: {}, regime: 'normal', left: 3, news: 'Pasar bergerak wajar.', next: {} }, holdings: {}, props: [], listings: [], items: [], auction: [], people: [], suitors: [], duka: [],
    crime: { heat: 0, respect: 0, rank: 0, syndicate: false, record: [], prison: null, fugitive: false, escapes: 0, goods: {}, prices: {}, heist: null, trial: null, success: 0 },
    fame: { path: null, fame: 0, fans: 0, skill: 10, image: 60, works: [], deals: [], offers: [], scandals: 0, manager: false, saing: null, piala: [], tren: [], genre: {} },
    illness: [], flags: {}, count: {}, used: {}, cooldown: {}, pending: [], log: [], worth: [0], will: { mode: 'rata' },
    challenge: null, challengeDone: 0, challengeFail: false, settings: { god: o.god ?? false, time: o.time ?? true }, assisted: false, immortal: false,
    treeId: '', dynasty: { id: 'D' + id, surname: o.last, tree: {}, past: [] }, gen: 1, ledger: [],
  };
}
export function newLife(o: NewOpts): Life {
  const s = blankLife(o); if (!etnisDari(s.etnis)) s.etnis = acakEtnis(s, s.country); const ibu = etnisLain(s, s.etnis);
  const st = () => Math.round(clamp(55 + gauss(s) * 20, 8, 98));
  if (!o.stats) s.stats = { happiness: int(s, 60, 90), health: int(s, 78, 99), smarts: st(), looks: st(), karma: 50 };
  s.traits = [...new Set([o.trait && TRAITS[o.trait] ? o.trait : pick(s, Object.keys(TRAITS)), pick(s, Object.keys(TRAITS))])];
  s.talent = o.talent ?? (chance(s, 0.3) ? pick(s, Object.keys(TALENTS).slice(1)) : 'none');
  const pa = int(s, 22, 42);
  const dad = addPerson(s, 'ayah', { gender: 'pria', name: `${fname(s, 'pria', s.etnis, s.last)} ${s.last}`, etnis: s.etnis, age: pa, close: int(s, 55, 92), looks: clamp(s.stats.looks + gauss(s) * 15) });
  const mom = addPerson(s, 'ibu', { gender: 'wanita', name: `${fname(s, 'wanita', ibu)} ${lname(s, ibu)}`, etnis: ibu, age: clamp(pa + int(s, -6, 3), 21, 42), close: int(s, 65, 96) });
  const aku = rupaPenuh(s.seed, s.gender, s.rupa, s.etnis); dad.rupa = mirip(dad.seed, aku, 0); mom.rupa = mirip(mom.seed, aku, 1, ibu === s.etnis);
  lahirkanKeluarga(s);
  dad.tree = addTree(s, dad, 0, s.year - dad.age, []).id; mom.tree = addTree(s, mom, 0, s.year - mom.age, []).id;
  s.dynasty.tree[dad.tree].spouses.push(mom.tree); s.dynasty.tree[mom.tree].spouses.push(dad.tree);
  const me = addTree(s, { name: `${s.first} ${s.last}`, gender: s.gender, seed: s.seed, rupa: s.rupa }, 1, s.year, [dad.tree, mom.tree]); me.played = true; s.treeId = me.id;
  const sib = Math.min(Math.max(0, mom.age - 20), rnd(s) < 0.45 ? 0 : rnd(s) < 0.7 ? 1 : 2);
  for (let i = 0; i < sib; i++) { const old = Math.max(0, ...s.people.filter(p => p.kind === 'saudara').map(p => p.age)); if (old + 1 <= mom.age - 20) addSibling(s, int(s, old + 1, Math.min(old + 5, mom.age - 20))); }
  common(s);
  log(s, 'umum', `${s.first} ${s.last} lahir di ${s.city}, ${COUNTRIES[s.country].name}, di keluarga ${KELAS[kelasKeluarga(s)].lahir}.`, 'big');
  log(s, 'umum', lore(s).lahir, 'good');
  const akar = etnisDari(s.etnis), lain = ibu !== s.etnis ? etnisDari(ibu) : undefined;
  if (akar) log(s, 'relasi', `Keluargamu ${akar.nama}${lain ? `, dan keluarga ibumu ${lain.nama}: kamu tumbuh dengan dua adat` : ''}. Pegangannya, "${akar.pegangan[0]}": ${akar.pegangan[1]}`);
  log(s, 'relasi', `${kalimatOrtu(s)}${s.people.length > 2 ? ` Kamu punya ${s.people.length - 2} kakak.` : ''}`);
  return s;
}
export function addSibling(s: Life, age: number) {
  const g: Gender = chance(s, 0.5) ? 'pria' : 'wanita';
  const p = addPerson(s, 'saudara', { gender: g, name: `${fname(s, g, s.etnis, s.last)} ${s.last}`, etnis: s.etnis, age, close: int(s, 40, 80) });
  const [a, b] = ['ayah', 'ibu'].map(k => s.people.find(q => q.kind === k)).map(q => q && rupaPenuh(q.seed, q.gender, q.rupa, q.etnis)); if (a ?? b) p.rupa = warisi(p.seed, (a ?? b)!, b);
  p.tree = addTree(s, p, s.gen, s.year - age, s.dynasty.tree[s.treeId].parents).id; return p;
}
function common(s: Life) { if (!Object.keys(s.market.prices).length) initMarket(s); refreshListings(s); refreshAuction(s); refreshGoods(s); }

/* ---------- pewarisan ---------- */
export interface Heir { node: TreeNode; person?: Person; age: number; label: string }
export function heirs(s: Life): Heir[] {
  const t = Object.values(s.dynasty.tree); const out: Heir[] = [];
  for (const p of kids(s)) if (p.tree) out.push({ node: s.dynasty.tree[p.tree], person: p, age: p.age, label: 'Anak' });
  const all = s.people.filter(p => p.kind === 'anak' && p.tree).map(p => p.tree!);
  for (const n of t) if (!n.died && n.parents.some(x => all.includes(x))) out.push({ node: n, age: s.year - n.born, label: 'Cucu' });
  return out;
}
export function estate(s: Life) {
  const gross = Math.max(0, netWorth(s)); const tax = Math.max(0, gross - 100000) * 0.15; const net = gross - tax;
  const sp = spouse(s) ? net * 0.25 : 0; const rest = net - sp; const k = kids(s);
  const share = (id?: string) => {
    if (s.will.mode === 'amal') return rest * 0.1 / Math.max(1, k.length);
    if (!k.length) return rest;
    if (!k.some(p => p.id === id)) return rest / k.length * 0.6; // cucu
    if (s.will.mode === 'favorit' && k.some(p => p.id === s.will.heir)) return id === s.will.heir ? rest * (k.length > 1 ? 0.8 : 1) : rest * 0.2 / (k.length - 1);
    return rest / k.length;
  };
  return { gross, tax, sp, rest, share };
}
export function lifeTitle(s: Life): string {
  const w = netWorth(s), c = s.count;
  if (c.presiden) return 'Sang Presiden';
  if (s.crime.rank >= 5) return 'Raja Dunia Bawah';
  if (s.crime.escapes >= 2) return 'Si Licin';
  if (s.fame.fame >= 85) return 'Ikon Sepanjang Masa';
  if (w > 5e7) return 'Taipan'; if (w > 2e6) return 'Sang Jutawan';
  if (s.age >= 100) return 'Satu Abad Lebih';
  if ((c.anak ?? 0) >= 6) return 'Kepala Klan'; if (s.crime.record.length >= 3) return 'Langganan Pengadilan';
  if (s.stats.karma >= 88) return 'Orang Baik yang Dikenang'; if ((c.cerai ?? 0) >= 3) return 'Pengembara Cinta';
  if (s.edu.degrees.some(d => d.level === 's2')) return 'Sang Cendekia'; if (s.jobYears >= 35) return 'Pekerja Setia';
  if (w < -5000) return 'Penunggak Abadi'; if (s.age < 30) return 'Pergi Terlalu Cepat'; return 'Hidup yang Cukup';
}
export function lifeScore(s: Life) {
  return Math.round(Math.max(0, s.age * 3 + s.stats.happiness + s.stats.karma + Math.log10(Math.max(1, netWorth(s))) * 25 + s.fame.fame * 2 + (s.count.anak ?? 0) * 8 + s.edu.degrees.length * 20 - s.crime.record.length * 10));
}
export function continueAs(old: Life, h: Heir): Life {
  const e = estate(old); const n = h.node; const p = h.person;
  const s = blankLife({ first: n.name.slice(0, n.name.length - old.last.length).trim() || n.name, last: old.last, gender: n.gender, country: old.country, etnis: old.etnis, city: old.city, likes: n.gender === 'pria' ? 'wanita' : 'pria', seed: old.rng ^ n.seed, god: old.settings.god, time: old.settings.time, year: n.born });
  s.uid = old.uid; s.dynasty = structuredClone(old.dynasty); s.market = structuredClone(old.market); s.year = old.year; s.age = h.age; s.gen = n.gen; s.treeId = n.id; s.seed = n.seed; s.rupa = { ...(p?.rupa ?? n.rupa) };
  s.dynasty.tree[n.id].played = true; s.paspor = old.paspor; s.situasi = old.situasi && { ...old.situasi };
  s.dynasty.past.push({ name: `${old.first} ${old.last}`, born: old.born, died: old.year, age: old.age, worth: Math.round(netWorth(old)), cause: old.cause, title: lifeTitle(old), score: lifeScore(old) });
  const g = (v?: number) => Math.round(v ?? clamp(55 + gauss(s) * 18));
  s.stats = { happiness: int(s, 45, 65), health: g(p?.health ?? 85), smarts: g(p?.smarts), looks: g(p?.looks), karma: 50 };
  s.traits = sample(s, Object.keys(TRAITS), 2); s.talent = chance(s, 0.35) ? (old.talent !== 'none' && chance(s, 0.5) ? old.talent : pick(s, Object.keys(TALENTS).slice(1))) : 'none';
  s.cash = Math.round(e.share(p?.id) + (p?.money ?? 0) * 0.5); s.fame.fame = Math.round(old.fame.fame * 0.35); s.fame.fans = Math.round(old.fame.fans * 0.1);
  const harta = e.rest + e.sp; s.flags.ekonomi = [1500, 9000, 50000, 400000, 5e6].filter(a => harta >= a).length; // tumbuh di keluarga yang dibangun pendahulunya
  // keluarga yang masih hidup
  const kin = (node: TreeNode, kind: Person['kind'], src?: Person) => addPerson(s, kind, { name: node.name, gender: node.gender, age: s.year - node.born, tree: node.id, seed: node.seed, rupa: src?.rupa ?? node.rupa, etnis: src?.etnis ?? old.etnis, close: src ? int(s, 45, 85) : int(s, 35, 75), ...(src ? { money: src.money, smarts: src.smarts, looks: src.looks, health: src.health, trait: src.trait, job: src.job } : {}) });
  for (const pid of n.parents) { const t = s.dynasty.tree[pid]; if (t && !t.died) kin(t, t.gender === 'pria' ? 'ayah' : 'ibu', old.people.find(q => q.tree === pid)); }
  // yang sudah tiada tetap dikenang, termasuk tokoh yang baru saja dimainkan
  for (const t of Object.values(s.dynasty.tree)) {
    const k = n.parents.includes(t.id) ? (t.gender === 'pria' ? 'ayah' : 'ibu') : t.id !== n.id && t.parents.some(x => n.parents.includes(x)) ? 'saudara' : t.id === old.treeId ? 'kerabat' : null; if (!t.died || !k) continue;
    const baru = t.id === old.treeId, src = old.people.find(q => q.tree === t.id), q = kin(t, k, src); Object.assign(q, { alive: false, age: t.died - t.born, job: undefined, close: baru ? p?.close ?? int(s, 45, 75) : q.close, wafat: { th: t.died, sebab: baru ? old.cause.toLowerCase() : src?.wafat?.sebab ?? '' } });
    if (baru) { q.rupa = { ...old.rupa }; q.looks = old.stats.looks; q.ikatan = p?.ikatan ?? 35 + q.close * 0.4; q.wafat!.rasa = undefined; berpulang(s, q); }
  }
  const ortu = s.people.find(p => p.alive && (p.kind === 'ayah' || p.kind === 'ibu')); if (ortu) ortu.money += Math.round(e.sp);
  for (const t of Object.values(s.dynasty.tree)) {
    if (t.id === n.id || t.died) continue;
    if (t.parents.some(x => n.parents.includes(x))) kin(t, 'saudara', old.people.find(q => q.tree === t.id));
    else if (t.parents.includes(n.id)) { kin(t, 'anak'); s.count.anak = (s.count.anak ?? 0) + 1; }
  }
  // sekolah sesuai usia
  const a = s.age; const ed = s.edu;
  if (a >= 6 && a < 12) { ed.stage = 'sd'; ed.yearsLeft = 12 - a; } else if (a >= 12 && a < 15) { ed.stage = 'smp'; ed.yearsLeft = 15 - a; } else if (a >= 15 && a < 18) { ed.stage = 'sma'; ed.yearsLeft = 18 - a; }
  if (a >= 18) ed.hasSma = true;
  if (a >= 22 && s.stats.smarts > 52) ed.degrees.push({ level: 's1', major: pick(s, s.stats.smarts > 65 ? ['informatika', 'teknik', 'hukum', 'sains', 'bisnis'] : ['bisnis', 'pendidikan', 'seni', 'komunikasi']) });
  ed.grades = clamp(s.stats.smarts + 5);
  if (old.challenge === 'dinasti') { s.challenge = old.challenge; s.challengeDone = old.challengeDone; s.challengeFail = old.challengeFail; }
  s.assisted = old.assisted; s.worth = [Math.round(s.cash)]; common(s);
  log(s, 'umum', `Kamu melanjutkan kisah keluarga ${s.last} sebagai ${n.name}, generasi ke-${s.gen}.`, 'big');
  log(s, 'uang', `Warisan dari ${old.first} telah diterima.`);
  return s;
}
