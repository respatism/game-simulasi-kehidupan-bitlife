import { useState } from 'preact/hooks';
import { gajiLokal } from '../../data/ekonomi';
import { BUSINESSES, FREELANCE, MAJORS, TIERS, TRACKS, eduRank, track, trackBlockers } from '../../data/careers';
import * as C from '../../systems/career';
import * as F from '../../systems/fame';
import { money, num, pct, usable } from '../../core/util';
import { Acts, Bar, Btn, Card, Empty, Tabs } from '../kit';
import { confirm, go, life, run, ui } from '../store';
const once = (id: string, max = 1) => !usable(life(), id, max); const DONE = 'Sudah tahun ini';
export function Karier() {
  const s = life(), t = ui.tabs.karier;
  return <><Tabs cur={t} set={k => go('karier', k)} list={[['sekolah', 'Sekolah'], ['kerja', 'Kerja'], ['bisnis', 'Bisnis'], ['lepas', 'Freelance'], ['panggung', 'Panggung']]} />
    {s.crime.prison && <Empty>Kamu sedang dipenjara. Menu ini terbuka lagi setelah bebas. Kelola masa hukumanmu di Aksi, tab Penjara.</Empty>}
    {!s.crime.prison && (t === 'sekolah' ? <Sekolah /> : t === 'kerja' ? <Kerja /> : t === 'bisnis' ? <Bisnis /> : t === 'lepas' ? <Lepas /> : <Panggung />)}</>;
}
function Sekolah() {
  const s = life(), e = s.edu; const [m, setM] = useState('bisnis'); const [lv, setLv] = useState<'kuliah' | 's2' | 'vokasi'>('kuliah'); const [pay, setPay] = useState<'self' | 'loan' | 'parents' | 'scholar'>('loan');
  const rank = eduRank(s); const lvl = lv === 's2' && rank < 3 ? 'kuliah' : lv; const cost = C.tuition(s, lvl, m);
  return <>
    {C.inSchool(s) ? <Card title={C.stageName(s)} sub={`${C.higher(s) ? MAJORS[e.major!].name + ' · ' : ''}lulus ${e.yearsLeft} tahun lagi${e.club ? ' · ' + e.club : ''}`}>
      <Bar label="Nilai" v={e.grades} /><Bar label="Popularitas" v={e.popular} />
      <Acts><Btn kind="main" off={once('belajar', 2)} why="Cukup belajarnya" on={() => run(C.study)}>Belajar keras</Btn><Btn off={once('bolos')} why={DONE} on={() => run(C.skip)}>Bolos</Btn>{(s.age >= 16 || C.higher(s)) && <Btn kind="danger" on={() => confirm('Berhenti sekolah?', 'Kamu bisa mendaftar lagi nanti, tapi keluargamu akan kecewa.', 'Berhenti', () => run(C.dropout))}>Berhenti sekolah</Btn>}</Acts>
      {!e.club && e.stage !== 'paketc' && s.age >= 9 && <><h4>Pilih ekskul</h4><Acts>{C.CLUBS.map(c => <Btn key={c} off={once('klub')} on={() => run(x => C.joinClub(x, c))}>{c}</Btn>)}</Acts></>}</Card>
      : s.age < 6 ? <Empty>Kamu mulai sekolah di usia 6 tahun. Untuk sekarang, nikmati tidur siang.</Empty>
      : !e.hasSma ? <Card title={`Belum lulus ${C.stageName(s, 'sma')}`} sub={`Ikut ${C.stageName(s, 'paketc')} selama setahun untuk membuka lebih banyak lowongan.`}><Btn kind="main" off={once('daftar') || s.cash < 200 || s.age < 16} on={() => run(C.paketC)}>Daftar {C.stageName(s, 'paketc')}, {money(s, 200)}</Btn></Card>
      : <Card title="Daftar kuliah" sub="Seleksi memakai kecerdasan dan nilai terakhirmu.">
        <label>Jenjang<select id="jenjang" value={lvl} onChange={x => setLv(x.currentTarget.value as 'kuliah')}><option value="vokasi">Vokasi (D3), 3 tahun</option><option value="kuliah">Universitas (S1), 4 tahun</option>{rank >= 3 && <option value="s2">Pascasarjana (S2), 2 tahun</option>}</select></label>
        <label>Jurusan<select id="jurusan" value={m} onChange={x => setM(x.currentTarget.value)}>{Object.entries(MAJORS).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}</select></label>
        <label>Biaya<select id="biaya" value={pay} onChange={x => setPay(x.currentTarget.value as 'loan')}><option value="loan">Pinjaman kuliah</option><option value="self">Bayar sendiri</option><option value="parents">Minta orang tua</option><option value="scholar">Beasiswa (butuh nilai tinggi)</option></select></label>
        <p>Biaya {money(s, cost)} per tahun. Skor seleksimu sekitar {Math.round(s.stats.smarts * 0.65 + e.grades * 0.35)}, batasnya sekitar {MAJORS[m].min + (lvl === 's2' ? 8 : lvl === 'vokasi' ? -18 : 0)}.</p>
        <Btn kind="main" off={once('daftar', 2)} why="Pendaftaran ditutup tahun ini" on={() => run(x => C.enroll(x, lvl, m, pay))}>Daftar</Btn></Card>}
    {e.degrees.length > 0 && <Card title="Gelar"><ul class="plain">{e.degrees.map((d, i) => <li key={i}>{d.level.toUpperCase()} {MAJORS[d.major].name}</li>)}</ul></Card>}</>;
}
function Kerja() {
  const s = life(), j = s.job; const [all, setAll] = useState(false);
  const list = TRACKS.map(t => ({ t, b: trackBlockers(s, t) })).sort((a, b) => a.b.length - b.b.length); const ok = list.filter(x => !x.b.length), no = list.filter(x => x.b.length); const busy = s.pending.length > 0;
  return <>{j && (() => { const t = track(j.track), left = 3 - (s.used.fokus ?? 0), nx = t.levels[j.level + 1]; return <><Card title={t.levels[j.level][0]} sub={`${j.company} · tahun ke-${j.years + 1} · ${money(s, j.salary)} per tahun`}>
      <h4>KPI tahun ini, target {C.target(j)}</h4>{t.kpis.map((k, i) => <div class="kpi" key={k}><Bar label={k} v={j.kpi[i]} mark={C.target(j)} tone={j.kpi[i] >= C.target(j) ? 'ok' : 'low'} /><Btn off={left <= 0} on={() => run(x => C.focus(x, i))}>Fokus</Btn></div>)}
      <p>{left > 0 ? `Sisa ${left} jatah fokus. Tiap fokus menambah stres.` : 'Jatah fokus habis, maju satu tahun untuk mengisi ulang.'}</p><Bar label={`Atasan: ${j.bossName}`} v={j.boss} /><Bar label="Stres" v={s.stress} tone={s.stress > 65 ? 'low' : ''} />
      {nx ? <p>Berikutnya: <b>{nx[0]}</b>, sekitar {money(s, nx[1])}. {j.atLevel < 2 ? `Butuh ${2 - j.atLevel} tahun lagi di posisi ini.` : `Peluang minta promosi ${pct(Math.min(0.99, C.promoOdds(s) ? C.promoOdds(s) + 0.1 : 0))}.`}</p> : <p>Kamu sudah di puncak jalur ini.</p>}</Card>
      <Card title="Di kantor"><Acts><Btn off={once('kantor:atasan')} why={DONE} on={() => run(x => C.office(x, 'atasan'))}>Dekati atasan</Btn><Btn off={once('kantor:gaji')} why={DONE} on={() => run(x => C.office(x, 'gaji'))}>Minta naik gaji</Btn><Btn off={once('kantor:promosi') || !nx} why={nx ? DONE : 'Posisi puncak'} on={() => run(x => C.office(x, 'promosi'))}>Minta promosi</Btn><Btn off={once('kantor:santai')} why={DONE} on={() => run(x => C.office(x, 'santai'))}>Kerja santai</Btn>{s.age >= 60 && <Btn kind="main" on={() => run(x => C.office(x, 'pensiun'))}>Pensiun</Btn>}<Btn kind="danger" on={() => confirm('Mengundurkan diri?', `Kamu akan kehilangan gaji ${money(s, j.salary)} per tahun.`, 'Resign', () => run(x => C.office(x, 'keluar')))}>Resign</Btn></Acts></Card></>; })()}
    {!j && s.pension > 0 && <Empty>Kamu pensiun dengan {money(s, s.pension)} per tahun.</Empty>}
    {C.inSchool(s) && !C.higher(s) && s.edu.stage !== 'paketc' ? <Empty>Selesaikan atau tinggalkan sekolah dulu untuk bekerja penuh waktu.</Empty> : <><h2>{j ? 'Pindah jalur' : 'Lowongan'}</h2>
      {ok.length === 0 && <Empty>Belum ada pekerjaan yang cocok. Usia, ijazah, atau kecerdasanmu perlu naik dulu.</Empty>}
      {ok.filter(x => x.t.id !== j?.track).map(({ t }) => <Card key={t.id} title={t.name} sub={t.desc} side={<b>{money(s, gajiLokal(s.country, t.levels[0][1]))}</b>}><p class="path">{t.levels.map(l => l[0]).join(' → ')}</p><Btn off={busy || once('lamar:' + t.id)} why={DONE} on={() => run(x => { C.applyJob(x, t.id); })}>Lamar, peluang {pct(C.interviewOdds(s, t.id))}</Btn></Card>)}
      <Btn kind="ghost" wide on={() => setAll(!all)}>{all ? 'Sembunyikan' : 'Lihat'} {no.length} jalur yang belum terbuka</Btn>
      {all && no.map(({ t, b }) => <Card key={t.id} title={t.name} sub={t.desc} side={<b>{money(s, gajiLokal(s.country, t.levels.at(-1)![1]))}</b>} tone="dim"><p>Butuh: {b.join(', ')}</p></Card>)}</>}</>;
}
function Bisnis() {
  const s = life(); if (s.age < 18) return <Empty>Kamu bisa membuka usaha sendiri mulai usia 18 tahun.</Empty>;
  return <>{s.businesses.map(b => { const c = C.bizCost(b); const u = (k: string) => once(`biz:${b.id}:${k}`); return <Card key={b.id} title={b.name} sub={`${BUSINESSES[b.type].name} · ${b.staff} karyawan · tahun ke-${b.age + 1}`} side={<><b>{money(s, b.value)}</b><small class={b.lastProfit < 0 ? 'neg' : 'pos'}>{b.age ? `laba ${money(s, b.lastProfit)}` : 'baru buka'}</small></>}>
      <Bar label="Mutu" v={b.quality} /><Bar label="Pemasaran" v={b.market} />
      <Acts>{([['mutu', 'Tingkatkan mutu'], ['iklan', 'Beriklan'], ['rekrut', 'Rekrut']] as const).map(([k, l]) => <Btn key={k} off={u(k) || s.cash < c} why={u(k) ? DONE : `${l}: dana kurang`} on={() => run(x => C.bizAct(x, b, k))}>{l}, {money(s, c)}</Btn>)}<Btn off={u('manajer')} why={DONE} on={() => run(x => C.bizAct(x, b, 'manajer'))}>{b.manager ? 'Lepas manajer' : 'Pakai manajer'}</Btn><Btn kind="danger" on={() => confirm(`Jual ${b.name}?`, `Taksiran harga ${money(s, b.value * 0.9)} sampai ${money(s, b.value * 1.25)}.`, 'Jual', () => run(x => C.bizAct(x, b, 'jual')))}>Jual</Btn></Acts></Card>; })}
    <h2>Buka usaha baru</h2>{s.businesses.length >= 5 ? <Empty>Lima usaha sudah cukup untuk satu kepala.</Empty> : Object.entries(BUSINESSES).map(([k, d]) => <Card key={k} title={d.name} sub={`${d.vol > 0.7 ? 'Sangat fluktuatif' : d.vol > 0.33 ? 'Cukup fluktuatif' : 'Stabil'}${d.major ? ` · unggul dengan gelar ${MAJORS[d.major].name}` : ''}`} side={<b>{money(s, d.cost)}</b>}><Btn off={s.cash < d.cost || once('biz')} why={once('biz') ? DONE : 'Modal belum cukup'} on={() => run(x => C.startBiz(x, k))}>Buka</Btn></Card>)}</>;
}
function Lepas() {
  const s = life(), f = s.freelance; if (s.age < 16) return <Empty>Kerja lepas terbuka mulai usia 16 tahun.</Empty>; const t = f ? C.tier(f.xp) : 0, nx = TIERS[t + 1];
  return <>{f && <Card title={FREELANCE[f.skill].name} sub={`Tingkat ${TIERS[t][0]} · ${f.jobs} proyek`}><Bar label="Rating klien" v={f.rating} />{nx && <Bar label={`Menuju ${nx[0]}`} v={f.xp - TIERS[t][1]} max={nx[1] - TIERS[t][1]} text={`${Math.floor(f.xp)}/${nx[1]}`} />}
      <p>Sisa {Math.max(0, 4 - (s.used.gig ?? 0))} proyek tahun ini.</p><Acts>{C.GIGS.map((g, i) => <Btn key={g.l} off={once('gig', 4) || t < g.tier} why={t < g.tier ? `${g.l}: tingkat ${TIERS[g.tier][0]}` : 'Jadwal penuh'} on={() => run(x => C.gig(x, i))}>{g.l}, ±{money(s, FREELANCE[f.skill].base * g.m * (1 + t * 0.75))}</Btn>)}</Acts></Card>}
    <h2>{f ? 'Ganti bidang' : 'Pilih bidang'}</h2>{Object.entries(FREELANCE).filter(([k]) => k !== f?.skill && (k !== 'ojek' || s.age >= 17)).map(([k, d]) => <Card key={k} title={d.name} sub={`Mengandalkan ${{ smarts: 'kecerdasan', looks: 'penampilan', health: 'kesehatan' }[d.stat]}${s.count['fl:' + k] ? ` · pengalaman ${Math.floor(s.count['fl:' + k])}` : ''}`} side={<b>±{money(s, d.base)}</b>}><Btn on={() => run(x => C.startFreelance(x, k))}>Mulai</Btn></Card>)}</>;
}
function Panggung() {
  const s = life(), f = s.fame; if (s.age < 8) return <Empty>Panggung terbuka mulai usia 8 tahun.</Empty>;
  return <>{f.path && <><Card title={F.PATHS[f.path].name} sub={`${num(f.fans)} penggemar`}><Bar label="Fame" v={f.fame} /><Bar label="Citra publik" v={f.image} tone={f.image < 35 ? 'low' : ''} /><Bar label="Keahlian" v={f.skill} /><Btn off={once('latihan', 2)} why="Cukup latihannya" on={() => run(F.practice)}>Berlatih</Btn></Card>
      <h2>Karya baru</h2>{once('karya', 2) && <Empty>Dua karya per tahun sudah maksimal.</Empty>}{F.WORKS[f.path].map(w => <Card key={w.id} title={w.name} sub={w.casting !== undefined ? `Peluang casting ${pct(F.castOdds(s, w))}` : w.cost ? `Biaya produksi ${money(s, w.cost)}` : 'Tanpa biaya'} side={<b>±{money(s, w.pay)}</b>}><Btn kind="main" off={f.fame < w.min || s.cash < w.cost || once('karya', 2)} why={f.fame < w.min ? `Butuh fame ${w.min}` : s.cash < w.cost ? 'Dana kurang' : 'Penuh tahun ini'} on={() => run(x => F.doWork(x, w))}>{w.casting !== undefined ? 'Ikut casting' : 'Kerjakan'}</Btn></Card>)}
      {f.fame >= 10 && <Card title="Media dan citra"><Acts><Btn off={once('pub:wawancara')} why={DONE} on={() => run(x => F.publicity(x, 'wawancara'))}>Wawancara TV</Btn><Btn off={once('pub:sensasi')} why={DONE} on={() => run(x => F.publicity(x, 'sensasi'))}>Bikin sensasi</Btn><Btn off={once('pub:amal') || s.cash < 5000} on={() => run(x => F.publicity(x, 'amal'))}>Acara amal, {money(s, 5000)}</Btn><Btn off={once('pub:pr') || s.cash < 12000} on={() => run(x => F.publicity(x, 'pr'))}>Tim humas, {money(s, 12000)}</Btn><Btn on={() => run(x => { x.fame.manager = !x.fame.manager; return { t: x.fame.manager ? 'Manajer artis bergabung. Tawaran iklan akan lebih banyak.' : 'Kamu berpisah dengan manajermu.' }; })}>{f.manager ? 'Lepas manajer' : 'Rekrut manajer'}</Btn></Acts></Card>}
      {(f.offers.length > 0 || f.deals.length > 0) && <h2>Kontrak iklan</h2>}{f.offers.map((o, i) => <Card key={i} title={o.brand} sub={`${o.years} tahun${o.risky ? ' · merek bermasalah' : ''}`} side={<b>{money(s, o.pay)}/th</b>}><Btn on={() => run(x => F.takeDeal(x, o))}>Tanda tangan</Btn></Card>)}{f.deals.map((o, i) => <Card key={'d' + i} title={o.brand} sub={`Berjalan, sisa ${o.years} tahun`} side={<b>{money(s, o.pay)}/th</b>} />)}
      {f.works.length > 0 && <Card title="Karyamu"><ul class="plain">{f.works.slice(-8).reverse().map((w, i) => <li key={i}><span>{w.title} <small>{w.kind}, {w.year}</small></span><b>{w.quality}</b></li>)}</ul></Card>}</>}
    <h2>{f.path ? 'Pindah jalur' : 'Pilih jalur ketenaran'}</h2>{(Object.keys(F.PATHS) as (keyof typeof F.PATHS)[]).filter(k => k !== f.path).map(k => <Card key={k} title={F.PATHS[k].name} sub={F.PATHS[k].desc + (s.talent === F.PATHS[k].talent ? ' · sesuai bakatmu' : '')}><Btn on={() => run(x => F.choosePath(x, k))}>Tekuni</Btn></Card>)}</>;
}
