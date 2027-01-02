import { expect } from 'vitest';
import { newLife } from '../src/core/life';
import { ageUp, resolve, viewEvent } from '../src/core/engine';
import { FREELANCE, TRACKS, trackBlockers } from '../src/data/careers';
import { COUNTRIES } from '../src/data/world';
import { CRIMES } from '../src/data/crimes';
import { ALAT, KEUNGGULAN, KURSUS } from '../src/data/karier';
import { WORKS, choosePath, doWork, jumpaFans, posting, practice, saingan, takeDeal } from '../src/systems/fame';
import * as C from '../src/systems/career';
import * as X from '../src/systems/crime';
import * as F from '../src/systems/finance';
import * as D from '../src/systems/duka';
import * as P from '../src/systems/people';
import { aksiUntuk, askMoney, gift, interaksi } from '../src/systems/reaksi';
import { SELF, selfAct, treat } from '../src/systems/health';
import { jalani, jalaniAkar, kuliner } from '../src/systems/budaya';
import { belumWamil, berangkat, halangan, halanganWarga, jadiWarga, jalaniWamil, JALUR, type Jalur } from '../src/systems/imigrasi';
import { rnd, pick, usable } from '../src/core/util';
import type { Business, Life } from '../src/core/types';
export const mk = (seed: number, country = Object.keys(COUNTRIES)[seed % Object.keys(COUNTRIES).length]) => newLife({ first: 'Uji', last: 'Coba', gender: seed % 2 ? 'pria' : 'wanita', country, city: COUNTRIES[country].cities[0], likes: seed % 2 ? 'wanita' : 'pria', seed, year: 2026 });

export function finite(x: unknown, path = 's'): void {
  if (typeof x === 'number') { if (!Number.isFinite(x)) throw new Error(`angka rusak di ${path}`); }
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) finite(v, `${path}.${k}`);
}
export function invariants(s: Life) {
  finite(s);
  for (const [k, v] of Object.entries(s.stats)) if (v < 0 || v > 100) throw new Error(`${k}=${v}`);
  if (s.crime.prison && s.job) throw new Error('bekerja di dalam penjara');
  if (s.crime.prison && s.edu.stage !== 'none') throw new Error('sekolah di dalam penjara');
  if (s.people.filter(p => p.alive && p.kind === 'pasangan').length > 1) throw new Error('dua pasangan sah');
  if (s.people.some(p => p.alive && ['pacar', 'tunangan', 'pasangan'].includes(p.kind) && (p.age < 18 || s.age < 18))) throw new Error('asmara di bawah umur');
  if (s.cash < -1) throw new Error(`tunai negatif ${s.cash}`);
  for (const l of s.log) if (/undefined|NaN|\{\w+\}|\{\$/.test(l.text)) throw new Error('teks rusak: ' + l.text);
}
type R = { rng: number }; type Ya = (p: number) => boolean;
function sekolah(s: Life, r: R, yes: Ya) {
  if (!C.inSchool(s)) return; const e = s.edu; if (yes(0.3) && !s.pending.length) C.kuis(s);
  for (let i = 0; i < C.WAKTU && C.inSchool(s); i++) { const a = [() => C.study(s, Math.floor(rnd(r) * 4)), () => C.study(s, 0), () => C.nongkrong(s), () => C.skip(s)]; if (e.guru) a.push(() => C.dekatiGuru(s)); if (e.club) a.push(() => C.latihanKlub(s), () => C.ikutLomba(s)); if (s.age >= 15) a.push(() => C.sambilan(s)); if (C.higher(s)) a.push(() => C.skripsi(s), () => C.magang(s), () => C.organisasi(s)); if (yes(0.75)) pick(r, a)(); }
  if (C.wajib(s) && !e.club && s.age >= 9 && yes(0.5)) C.joinClub(s, pick(r, ['Basket', 'Sains', 'Musik'])); if (C.wajib(s) && yes(0.04)) C.pindahSekolah(s, pick(r, ['negeri', 'unggulan', 'alam'] as const), true); if (e.guru && e.guru.dekat > 68 && e.stage === 'sma') C.mintaRekom(s);
}
function kantor(s: Life, r: R, yes: Ya) { const j = s.job!; if (yes(0.6)) C.jalankanProyek(s, Math.floor(rnd(r) * 4)); if (yes(0.5)) C.rekanAksi(s, Math.floor(rnd(r) * 3), pick(r, ['obrol', 'bantu', 'minta', 'saing'] as const)); const t = j.rekan.findIndex(x => x.dekat > 72 && !x.teman); if (t >= 0) C.rekanAksi(s, t, 'teman'); if (j.tawaran) C.jawabTawaran(s, pick(r, ['terima', 'tekan', 'tolak'] as const)); if (yes(0.1)) C.aturRitme(s, Math.floor(rnd(r) * 3)); const p = Object.keys(KEUNGGULAN).find(k => !C.punya(s, k)); if (p && C.poinPerk(s)) C.ambilPerk(s, p, p); }
function lepas(s: Life, r: R, yes: Ya) { if (!s.freelance) { if (yes(0.2)) C.startFreelance(s, pick(r, Object.keys(FREELANCE))); return; } const f = s.freelance; while ((s.used.gig ?? 0) < C.SLOT && f.papan.length) C.kerjakan(s, f.papan[0].id, (s.used.gig ?? 0) < C.SLOT - 1 && yes(0.5)); if (yes(0.2)) C.promosiJasa(s); if (yes(0.1)) C.aturTarif(s, Math.floor(rnd(r) * 4)); if (ALAT[f.alat + 1] && s.cash > ALAT[f.alat + 1][1] * 2) C.beliAlat(s); if (C.tier(f.xp) >= 3 && s.cash > 40000 && !s.businesses.length && s.age >= 18) C.jadiAgensi(s); }
function usaha(s: Life, b: Business, r: R, yes: Ya) { if (yes(0.1)) C.aturUsaha(b, yes(0.5) ? 'harga' : 'upah', Math.floor(rnd(r) * 3)); if (b.age && s.cash > C.biayaCabang(b) * 2 && b.quality >= 55 && b.cabang < 12) C.bizAct(s, b, 'cabang'); if (yes(0.03) && C.batasPinjam(b) > 500) C.bizAct(s, b, 'pinjam'); if (b.debt && yes(0.2)) C.bizAct(s, b, 'lunasi'); if (b.saham >= 60 && b.age > 1 && yes(0.03)) C.bizAct(s, b, 'investor'); if (!b.ipo && b.saham >= 60 && b.value > 2e6) C.bizAct(s, b, 'ipo'); }
/** Pemain acak yang memakai hampir semua sistem. */
export function play(s: Life) {
  const r = { rng: s.rng ^ 77 }; const yes = (p: number) => rnd(r) < p;
  if (s.crime.prison) {
    for (const k of ['baca', 'kerja', 'olahraga', 'rusuh', 'geng', 'bebas'] as const) if (s.crime.prison && yes(0.3)) X.jailAct(s, k);
    if (s.crime.prison && yes(0.1)) X.escapeResult(s, yes(0.5)); return;
  }
  sekolah(s, r, yes);
  if (s.age >= 18 && !C.inSchool(s) && s.edu.hasSma && yes(0.3)) C.enroll(s, s.edu.degrees.some(d => d.level === 's1') ? 's2' : 'kuliah', pick(r, ['bisnis', 'informatika', 'hukum', 'seni']), pick(r, ['loan', 'parents', 'scholar', 'self']));
  if (!s.job && s.age >= 16 && !C.inSchool(s)) { const o = TRACKS.filter(t => !trackBlockers(s, t).length); if (o.length) C.applyJob(s, pick(r, o).id); }
  if (s.job) { for (let i = 0; i < 3; i++) C.focus(s, i); if (yes(0.4)) C.office(s, pick(r, ['atasan', 'gaji', 'promosi', 'santai', 'cuti', 'cari'] as const)); if (s.job) kantor(s, r, yes); if (s.job && s.age > 62 && yes(0.3)) C.office(s, 'pensiun'); }
  if (s.age >= 16 && yes(0.3)) lepas(s, r, yes);
  if (s.age >= 18) {
    for (const b of [...s.businesses]) usaha(s, b, r, yes); if (yes(0.1) && s.cash > 5000) C.ambilKursus(s, pick(r, Object.keys(KURSUS).filter(k => !s.edu.sertifikat[k] && KURSUS[k].biaya < s.cash).concat('bahasa')));
    if (yes(0.05) && s.cash > 9000) C.startBiz(s, 'warung'); for (const b of [...s.businesses]) if (s.cash > C.bizCost(b) && yes(0.6)) C.bizAct(s, b, pick(r, ['mutu', 'iklan', 'rekrut', 'produk', 'pesaing', 'pesta', 'manajer'] as const));
    if (s.cash > 500) F.buy(s, pick(r, ['IDXK', 'KOIN', 'BKMR']), s.cash * 0.3); if (yes(0.2)) for (const k of Object.keys(s.holdings)) F.sell(s, k, 1);
    const L = s.listings.find(p => F.canMortgage(s, p)); if (L && yes(0.3)) { F.buyProp(s, L, true); F.setUse(s, L, 'sewa'); } if (s.props[0] && yes(0.1)) F.sellProp(s, s.props[0]);
    const it = s.auction.find(i => i.bought < s.cash * 0.2); if (it && yes(0.3)) F.buyItem(s, it); if (s.items[0] && yes(0.2)) F.sellItem(s, s.items[0]);
    const p = P.partner(s); if (!p && yes(0.5)) { P.findSuitors(s); if (s.suitors[0]) P.askOut(s, s.suitors[0]); }
    if (p?.kind === 'pacar' && yes(0.4)) P.propose(s, p, 0); if (p?.kind === 'tunangan') P.wed(s, p, 0, yes(0.3)); if (p?.kind === 'pasangan' && s.age < 45 && yes(0.4) && !s.flags.hamil) P.tryBaby(s, p); if (p && yes(0.02)) P.breakup(s, p); 
    if (s.cash < 0) s.cash = 0;
  }
  if (s.age >= 3) for (const p of s.people.filter(p => p.alive).slice(0, 5)) { if (yes(0.5)) interaksi(s, p, pick(r, aksiUntuk(s, p))); if (s.age >= 10 && yes(0.05) && s.cash > 600) gift(s, p, yes(0.5) ? 0 : 1); if (s.age >= 12 && p.age >= 18 && yes(0.04)) askMoney(s, p); }
  if (s.age >= 14 && s.seed % 3 === 0) { const c = pick(r, CRIMES); if (s.age >= c.minAge && (c.id !== 'gelap' || s.job)) X.commit(s, c.id); if (!s.crime.trial && s.age > 18) { if (!s.crime.syndicate && s.crime.respect > 12) X.syndicate(s, 'gabung'); else if (s.crime.syndicate) X.syndicate(s, 'tugas'); if (!s.crime.trial && s.cash > 3000) { X.buyGoods(s, 'jam', 1); X.smuggle(s, 'laut'); } if (!s.crime.trial && !s.crime.heist && s.crime.respect > 20) X.planHeist(s, 'emas'); if (s.crime.heist) X.runHeist(s); } }
  if (s.age >= 14 && s.seed % 4 === 1) { if (!s.fame.path) choosePath(s, pick(r, ['aktor', 'musisi', 'kreator', 'komika', 'penulis'] as const)); practice(s); const w = WORKS[s.fame.path!].filter(w => w.min <= s.fame.fame && w.cost <= s.cash).at(-1); if (w) doWork(s, w, yes(0.5) ? { usaha: Math.floor(rnd(r) * 2), judul: yes(0.3) ? 'Judulku' : '' } : {}); if (yes(0.5)) posting(s); if (s.cash > 400 && yes(0.2)) jumpaFans(s); if (s.fame.saing && yes(0.6)) saingan(s, pick(r, ['sapa', 'sapa', 'kolab', 'sindir'] as const)); if (s.fame.offers[0]) takeDeal(s, s.fame.offers[0]); }
  if (s.age >= 5 && yes(0.12)) { const to = pick(r, Object.keys(COUNTRIES)); const js = (Object.keys(JALUR) as Jalur[]).filter(j => !halangan(s, to, j)); if (js.length) berangkat(s, to, pick(r, js), yes(0.5)); } if (!s.crime.prison && !halanganWarga(s) && s.paspor !== s.country && yes(0.3)) jadiWarga(s); if (belumWamil(s) && !s.crime.prison && !C.inSchool(s) && yes(0.2)) jalaniWamil(s);
  if (s.age >= 5 && yes(0.3)) jalani(s, yes(0.5) ? s.country : s.origin); if (s.age >= 5 && s.etnis && yes(0.2)) jalaniAkar(s); if (s.cash > 50 && yes(0.2)) kuliner(s);
  for (const q of s.people) { if (!q.alive && yes(0.05)) D.kenang(s, q, pick(r, ['ziarah', 'surat', 'cerita'] as const)); if (q.alive && q.sakit && s.cash > 9000 && s.age >= 8 && yes(0.5)) D.rawatOrang(s, q); }
  for (const i of [...s.illness]) if (s.cash > 40000) treat(s, i.id);
  const a = pick(r, SELF.filter(a => s.age >= a.min && a.cost <= Math.max(0, s.cash))); if (a && usable(s, 'diri:' + a.id)) selfAct(s, a);
}
export function drain(s: Life, seen?: Set<string>) { let g = 0; while (s.alive && s.pending.length) { const v = viewEvent(s)!; expect(v.title + v.text).not.toMatch(/\{|undefined/); seen?.add(v.e.id); const o = v.choices.filter(c => !c.locked); expect(o.length).toBeGreaterThan(0); const k = Math.floor(rnd({ rng: s.rng ^ g }) * o.length); expect(resolve(s, o[k].i)).toBeTruthy(); if (++g > 40) throw new Error('antrean event tak berujung ' + v.e.id); } }
export function live(s: Life, active: boolean, seen?: Set<string>) { while (s.alive) { if (active) { play(s); drain(s, seen); } if (!s.alive) break; expect(ageUp(s)).toBe(true); drain(s, seen); invariants(s); if (s.age > 135) throw new Error('terlalu tua'); } return s; }

