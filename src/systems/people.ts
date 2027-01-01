import type { Gender, Life, Person, RelKind, TreeNode } from '../core/types';
import { lore } from '../data/lore';
import { acakEtnis, etnisDari, seedWajah } from '../data/etnis';
import { COUNTRIES, NPC_JOBS, PERSON_TRAITS } from '../data/world';
import { BATAS } from '../data/perbatasan';
import { act, apply, bump, has, log } from '../core/effects';
import { chance, clamp, gauss, int, money, pick, range, rnd, uid, use } from '../core/util';

export const REL: Record<RelKind, string> = {
  ayah: 'Ayah', ibu: 'Ibu', saudara: 'Saudara', anak: 'Anak', pacar: 'Pacar', tunangan: 'Tunangan', pasangan: 'Pasangan',
  mantan: 'Mantan', teman: 'Teman', musuh: 'Musuh', kerabat: 'Kerabat',
};
export const alive = (s: Life, ...k: RelKind[]) => s.people.filter(p => p.alive && k.includes(p.kind));
export const partner = (s: Life) => s.people.find(p => p.alive && ['pasangan', 'tunangan', 'pacar'].includes(p.kind));
export const spouse = (s: Life) => s.people.find(p => p.alive && p.kind === 'pasangan');
export const kids = (s: Life) => alive(s, 'anak');

/** Daftar nama menurut etnis; kosong berarti memakai nama umum negaranya. */
export function namaUntuk(co: string, etnis?: string) {
  const e = etnisDari(etnis), c = COUNTRIES[e ? etnis!.split(':')[0] : co]; const isi = (a: string[] | undefined, b: readonly string[]) => (a?.length ? a : b);
  return { pria: isi(e?.male, c.male), wanita: isi(e?.female, c.female), last: isi(e?.last, c.last) };
}
export function fname(s: Life, g: Gender, etnis?: string, last?: string) { const a = namaUntuk(s.country, etnis)[g]; const b = a.filter(n => n !== last); return pick(s, b.length ? b : a); }
export const lname = (s: Life, etnis?: string) => pick(s, namaUntuk(s.country, etnis).last);
export function newPerson(s: Life, kind: RelKind, o: Partial<Person> = {}): Person {
  const gender = o.gender ?? (chance(s, 0.5) ? 'pria' : 'wanita');
  const age = o.age ?? s.age; const etnis = o.etnis ?? acakEtnis(s, s.country); const last = lname(s, etnis);
  return {
    id: uid(s, 'p'), name: `${fname(s, gender, etnis, last)} ${last}`, etnis, gender, age, kind, alive: true,
    close: int(s, 45, 75), smarts: clamp(50 + gauss(s) * 18), looks: clamp(52 + gauss(s) * 18), health: clamp(80 + gauss(s) * 10),
    money: age < 18 ? 0 : Math.round(Math.exp(range(s, 7, 11))), trait: pick(s, PERSON_TRAITS), job: age >= 20 ? pick(s, NPC_JOBS) : undefined,
    years: 0, seed: seedWajah(s, etnis), ...o,
  };
}
export function addPerson(s: Life, kind: RelKind, o: Partial<Person> = {}) { const p = newPerson(s, kind, o); s.people.push(p); return p; }
export function addTree(s: Life, p: Pick<Person, 'name' | 'gender' | 'seed'>, gen: number, born: number, parents: string[]): TreeNode {
  const id = uid(s, 't');
  return s.dynasty.tree[id] = { id, name: p.name, gender: p.gender, born, gen, parents, spouses: [], seed: p.seed };
}

/* ---------- interaksi ---------- */
export const TALK = {
  waktu: { l: 'Habiskan waktu', t: ['Kamu dan {n} jalan-jalan sore tanpa tujuan.', 'Kamu memasak bersama {n}. Dapurnya berantakan.', 'Kamu dan {n} menonton film sampai tertidur.'] },
  bicara: { l: 'Bicara dari hati', t: ['Kamu dan {n} bicara panjang sampai teh menjadi dingin.', '{n} bercerita sesuatu yang belum pernah diceritakan.'] },
  puji: { l: 'Beri pujian', t: ['{n} tersenyum lebar mendengar pujianmu.', 'Pujianmu membuat hari {n} lebih ringan.'] },
  hina: { l: 'Ajak bertengkar', t: ['Kamu dan {n} saling berteriak sampai tetangga keluar.', 'Kata-katamu melukai {n}.'] },
  maaf: { l: 'Minta maaf', t: ['Kamu meminta maaf kepada {n}.'] },
} as const;
export function talk(s: Life, p: Person, k: keyof typeof TALK) {
  use(s, `talk:${p.id}`);
  return act(s, 'relasi', p, () => {
    const t = pick(s, TALK[k].t).replace('{n}', first(p));
    if (k === 'hina') { apply(s, { rel: -int(s, 14, 28), happiness: -3, karma: -3 }, p); return { t, tone: 'bad' as const }; }
    if (k === 'maaf') {
      if (chance(s, 0.35 + s.stats.karma / 200)) { apply(s, { rel: int(s, 12, 24), karma: 2 }, p); if (p.kind === 'musuh' && p.close > 45) p.kind = 'teman'; return `${t} Kalian berdamai.`; }
      apply(s, { rel: -4 }, p); return `${t} ${first(p)} belum siap memaafkan.`;
    }
    if (k !== 'puji' && p.trait === 'pendiam' && chance(s, 0.3)) { apply(s, { rel: 2 }, p); return `${first(p)} lebih banyak diam, tapi tidak pergi.`; }
    apply(s, { rel: k === 'puji' ? int(s, 3, 9) : int(s, 6, 14), happiness: 3, stress: -3 }, p); return { t, tone: 'good' as const };
  });
}
export const first = (p: { name: string }) => p.name.split(' ')[0];
export const GIFTS = [['Kecil', 40, 6], ['Bagus', 500, 13], ['Mewah', 8000, 24]] as const;
export function gift(s: Life, p: Person, i: number) {
  use(s, `gift:${p.id}`); const [n, c, r] = GIFTS[i];
  return act(s, 'relasi', p, () => { apply(s, { cash: -c, rel: r * (p.trait === 'materialistis' ? 1.5 : 1), karma: 1 }, p); return `Kamu memberi hadiah ${n.toLowerCase()} untuk ${first(p)}.`; });
}
export function askMoney(s: Life, p: Person) {
  use(s, `ask:${p.id}`);
  return act(s, 'uang', p, () => {
    const ok = chance(s, p.close / 130) && p.money > 100; const amt = Math.round(p.money * range(s, 0.02, 0.08));
    if (!ok) { apply(s, { rel: -6 }, p); return `${first(p)} menolak memberimu uang.`; }
    p.money -= amt; apply(s, { cash: amt, rel: -3 }, p); return { t: `${first(p)} memberimu ${money(s, amt)}.`, tone: 'good' as const };
  });
}

/* ---------- asmara (semua pihak 18+) ---------- */
export function findSuitors(s: Life) {
  use(s, 'jodoh');
  s.suitors = [0, 1, 2].map(() => newPerson(s, 'teman', {
    gender: s.likes === 'semua' ? (chance(s, 0.5) ? 'pria' : 'wanita') : s.likes, age: Math.max(18, Math.round(s.age + gauss(s) * 4)), close: int(s, 25, 50), ...(chance(s, 0.12) ? { etnis: etnisAsing(s) } : {}),
  }));
  apply(s, { cash: -30 });
}
/** Sesekali calon pasangan datang dari negara lain; tidak di negara yang tertutup. */
export const etnisAsing = (s: Life) => { const k = Object.keys(COUNTRIES).filter(c => c !== s.country && BATAS[c].keluar < 3); return acakEtnis(s, pick(s, BATAS[s.country].keluar === 3 ? [s.country] : k)); };
export function charm(s: Life, p: Person) {
  return clamp(0.45 + (s.stats.looks - p.looks) / 160 + s.fame.fame / 250 + (s.stats.karma - 50) / 400 + (has(s, 'karismatik') ? 0.12 : 0) + (p.trait === 'materialistis' ? Math.min(0.25, s.cash / 400000) : 0) - (s.crime.prison ? 1 : 0), 0.05, 0.95);
}
export function askOut(s: Life, p: Person) {
  s.suitors = s.suitors.filter(q => q.id !== p.id);
  return act(s, 'relasi', undefined, () => {
    if (!chance(s, charm(s, p))) { apply(s, { happiness: -4 }); return { t: `${first(p)} menolak ajakan kencanmu dengan halus.`, tone: 'bad' as const }; }
    const cur = partner(s);
    p.kind = 'pacar'; p.close = int(s, 50, 72); s.people.push(p); bump(s, 'pacar');
    apply(s, { happiness: 10 });
    if (cur) { s.flags.selingkuh = s.age; apply(s, { karma: -10 }); return { t: `Kamu mulai berkencan dengan ${p.name} diam-diam, padahal masih bersama ${first(cur)}.`, tone: 'bad' as const }; }
    s.suitors = []; return { t: `Kamu dan ${p.name} resmi berpacaran.`, tone: 'good' as const };
  });
}
export function propose(s: Life, p: Person, ring: number) {
  use(s, 'lamar');
  return act(s, 'relasi', p, () => {
    apply(s, { cash: -ring });
    if (chance(s, clamp(p.close / 100 + p.years * 0.05 + (ring > 3000 ? 0.12 : 0) - 0.15, 0.05, 0.97))) { p.kind = 'tunangan'; if (s.country === 'tr' && s.age <= 60) s.pending.push({ id: 'tr_kopi_asin', person: p.id, vars: {} }); apply(s, { rel: 12, happiness: 14 }, p); return { t: `${first(p)} menerima lamaranmu. Kalian bertunangan!`, tone: 'big' as const }; }
    apply(s, { rel: -15, happiness: -14 }, p); return { t: `${first(p)} belum siap menikah dan menolak lamaranmu.`, tone: 'bad' as const };
  });
}
export function wed(s: Life, p: Person, cost: number, prenup: boolean) {
  use(s, 'nikah');
  return act(s, 'relasi', p, () => {
    const now = spouse(s); if (now && now !== p) return { t: `Kamu masih terikat pernikahan dengan ${first(now)}.`, quiet: true };
    if (prenup && chance(s, p.trait === 'materialistis' ? 0.6 : 0.2 - p.close / 1000)) { apply(s, { rel: -25, happiness: -8 }, p); return { t: `${first(p)} tersinggung dengan perjanjian pranikah dan menunda pernikahan.`, tone: 'bad' as const }; }
    marry(s, p, prenup); apply(s, { cash: -cost, happiness: 20, rel: 15, stress: -5 }, p); bump(s, 'nikah');
    return { t: `Kamu menikah dengan ${p.name}${prenup ? ' dengan perjanjian pranikah' : ''}. ${etnisDari(s.etnis)?.nikah ?? lore(s).nikah}${p.etnis && p.etnis !== s.etnis && etnisDari(p.etnis) ? ` Lalu giliran adat ${etnisDari(p.etnis)!.nama}. ${etnisDari(p.etnis)!.nikah}` : ''}`, tone: 'big' as const };
  });
}
export function marry(s: Life, p: Person, prenup: boolean) {
  p.kind = 'pasangan'; p.years = 0; p.prenup = prenup;
  const t = addTree(s, p, s.gen, s.year - p.age, []); p.tree = t.id; t.spouses.push(s.treeId); s.dynasty.tree[s.treeId].spouses.push(t.id);
}
export function settlement(s: Life, p: Person) { return p.prenup ? 0 : Math.max(0, s.cash) * 0.45; }
export function breakup(s: Life, p: Person, lawyer = false) {
  return act(s, 'relasi', p, () => {
    if (p.kind === 'pasangan') return doDivorce(s, p, lawyer);
    p.kind = 'mantan'; p.close = int(s, 5, 40); apply(s, { happiness: -8 }); return `Kamu mengakhiri hubungan dengan ${first(p)}.`;
  });
}
export function doDivorce(s: Life, p: Person, lawyer: boolean) {
  const share = settlement(s, p) * (lawyer ? 0.55 : 1); const fee = lawyer ? 6000 : 600;
  p.kind = 'mantan'; p.close = int(s, 0, 30); apply(s, { cash: -share - fee, happiness: -18, stress: 14 }); bump(s, 'cerai');
  kids(s).forEach(k => { k.close = clamp(k.close - 10); });
  return { t: `Kamu bercerai dari ${p.name}. ${p.prenup ? 'Perjanjian pranikah melindungi hartamu.' : `Pembagian harta: ${money(s, share)}.`}`, tone: 'bad' as const };
}
export function tryBaby(s: Life, p: Person) {
  use(s, 'bayi');
  return act(s, 'relasi', p, () => {
    const same = p.gender === s.gender; const motherAge = s.gender === 'wanita' ? s.age : p.age;
    if (same || motherAge > 48) return { t: 'Kehamilan tidak memungkinkan. Kalian bisa mempertimbangkan adopsi.', quiet: true };
    if (chance(s, motherAge < 35 ? 0.62 : motherAge < 42 ? 0.35 : 0.1)) { s.flags.hamil = s.age; p.pregnant = true; apply(s, { happiness: 10, rel: 5 }, p); return { t: `Kabar baik: kamu dan ${first(p)} menantikan seorang bayi!`, tone: 'big' as const }; }
    apply(s, { happiness: -3 }); return `Kamu dan ${first(p)} mencoba punya anak, tapi belum berhasil tahun ini.`;
  });
}
export function addChild(s: Life, other: Person | undefined, o: Partial<Person> = {}): Person {
  const mix = (k: 'smarts' | 'looks') => clamp((s.stats[k] + (other?.[k] ?? 50)) / 2 + gauss(s) * 14);
  const g: Gender = o.gender ?? (chance(s, 0.5) ? 'pria' : 'wanita');
  const c = addPerson(s, 'anak', { gender: g, name: `${fname(s, g, s.etnis, s.last)} ${s.last}`, etnis: s.etnis, age: 0, close: 80, smarts: mix('smarts'), looks: mix('looks'), health: int(s, 75, 98), money: 0, job: undefined, ...o });
  const t = addTree(s, c, s.gen + 1, s.year - c.age, [s.treeId, ...(other?.tree ? [other.tree] : [])]); c.tree = t.id; bump(s, 'anak'); return c;
}
export function adopt(s: Life) {
  use(s, 'adopsi');
  return act(s, 'relasi', undefined, () => {
    apply(s, { cash: -3500 });
    if (s.crime.record.length || s.stats.karma < 35 || s.stress > 85) return { t: 'Panti menolak permohonan adopsimu setelah pemeriksaan latar belakang.', tone: 'bad' as const };
    const c = addChild(s, spouse(s), { age: int(s, 0, 8), smarts: int(s, 25, 95), looks: int(s, 25, 95), close: 60 }); s.dynasty.tree[c.tree!].note = 'diadopsi';
    apply(s, { happiness: 16, karma: 12 }); return { t: `Kamu mengadopsi ${c.name}, usia ${c.age} tahun.`, tone: 'big' as const };
  });
}
export function makeFriend(s: Life) {
  use(s, 'teman');
  return act(s, 'relasi', undefined, () => {
    if (chance(s, 0.75)) { const p = addPerson(s, 'teman', { age: Math.max(3, s.age + int(s, -3, 3)) }); apply(s, { happiness: 5 }); return { t: `Kamu berteman dengan ${p.name}, orangnya ${p.trait}.`, tone: 'good' as const }; }
    return { t: 'Kamu mencoba berkenalan, tapi obrolannya mati di menit kedua.', quiet: true };
  });
}

/* ---------- siklus tahunan ---------- */
export function peopleYear(s: Life) {
  for (const p of s.people) {
    if (!p.alive) continue;
    p.age++; p.years++;
    const drift = { ayah: -0.8, ibu: -0.6, saudara: -1.2, anak: -0.9, pacar: -3, tunangan: -2, pasangan: -2.4, mantan: -1, teman: -3, musuh: 0, kerabat: -1 }[p.kind];
    p.close = clamp(p.close + drift * (has(s, 'romantis') && ['pacar', 'pasangan', 'tunangan'].includes(p.kind) ? 0.4 : 1) * (s.crime.prison ? 1.8 : 1) + gauss(s) * 1.5);
    p.health = clamp(p.health - (p.age > 60 ? 1.6 : p.age > 40 ? 0.6 : 0) + gauss(s));
    if (p.age >= 20 && !p.job && chance(s, 0.4)) p.job = pick(s, NPC_JOBS);
    if (p.age >= 20 && p.age < 65) p.money += Math.round(range(s, 200, 3500));
    if (rnd(s) < 0.00006 * Math.exp(0.098 * p.age) * (1.7 - p.health / 100)) personDies(s, p);
    else if (p.kind === 'anak' && p.tree && p.age >= 23 && p.age <= 39 && s.gen + 2 < 60 && chance(s, 0.09)) {
      const g: Gender = chance(s, 0.5) ? 'pria' : 'wanita';
      const t = addTree(s, { name: `${fname(s, g, s.etnis, s.last)} ${s.last}`, gender: g, seed: seedWajah(s, s.etnis) }, s.gen + 2, s.year, [p.tree]);
      bump(s, 'cucu'); apply(s, { happiness: 7 }); log(s, 'relasi', `Cucumu, ${t.name}, lahir dari ${first(p)}.`, 'good');
    }
  }
  // kelahiran setelah penuaan, supaya bayi berumur 0
  if (s.flags.hamil) {
    const p = s.people.find(q => q.pregnant); if (p) p.pregnant = false; delete s.flags.hamil;
    const n = chance(s, 0.03) ? 2 : 1;
    for (let i = 0; i < n; i++) { const c = addChild(s, p); log(s, 'relasi', `${c.gender === 'pria' ? 'Putramu' : 'Putrimu'}, ${c.name}, lahir${n > 1 ? ' (kembar!)' : ''}.`, 'big'); }
    adat(s, lore(s).lahir);
    apply(s, { happiness: 12, stress: 6 });
  }
  // lingkaran pertemanan yang memudar tidak menumpuk selamanya
  s.people = s.people.filter(p => !(['teman', 'mantan', 'kerabat'].includes(p.kind) && (p.close < 3 || (!p.alive && p.years > 3))));
  s.suitors = [];
}
/** Catat adat setempat, tanpa mengulang kalimat yang sama berdekatan. */
const adat = (s: Life, t: string) => { if (!s.log.slice(-40).some(e => e.text === t)) log(s, 'relasi', t); };
export function personDies(s: Life, p: Person) {
  p.alive = false; p.pregnant = false; p.years = 0; if (p.tree) s.dynasty.tree[p.tree].died = s.year;
  const near = ['ayah', 'ibu', 'saudara', 'anak', 'pasangan', 'tunangan', 'pacar'].includes(p.kind);
  apply(s, { happiness: near ? -8 - p.close / 7 : -4, stress: near ? 8 : 2 });
  let extra = '';
  if ((p.kind === 'ayah' || p.kind === 'ibu') && p.money > 500 && s.age >= 18) {
    const part = Math.round(p.money * 0.85 * (p.close / 100) / (1 + alive(s, 'saudara').length));
    if (part > 100) { s.cash += part; extra = ` Kamu menerima warisan ${money(s, part)}.`; }
  } else if (p.kind === 'pasangan' && p.money > 500) { s.cash += p.money * 0.8; extra = ` Warisannya untukmu ${money(s, p.money * 0.8)}.`; }
  log(s, 'relasi', `${REL[p.kind]}mu, ${p.name}, meninggal di usia ${p.age} tahun.${extra}`.replace('Pasanganmu', p.gender === 'pria' ? 'Suamimu' : 'Istrimu'), 'bad');
  if (near && !s.crime.prison) adat(s, lore(s).duka);
}
export const label = (s: Life, p: Person) => p.kind === 'pasangan' ? (p.gender === 'pria' ? 'Suami' : 'Istri')
  : p.kind === 'saudara' ? `${p.age >= s.age ? 'Kakak' : 'Adik'} ${p.gender === 'pria' ? 'laki-laki' : 'perempuan'}` : REL[p.kind];
