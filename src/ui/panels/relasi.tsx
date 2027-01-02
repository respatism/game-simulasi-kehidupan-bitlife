import { useEffect, useRef, useState } from 'preact/hooks';
import type { Person, TreeNode } from '../../core/types';
import * as P from '../../systems/people';
import * as R from '../../systems/reaksi';
import { AKSI, RASA } from '../../data/reaksi';
import * as D from '../../systems/duka';
import { KENANG, REAKSI, SAKIT, type Kenang, type Reaksi } from '../../data/duka';
import { Lipat } from './karier/bagian';
import { gajiOrang } from '../../systems/keluarga';
import { estate, heirs } from '../../core/life';
import { god } from '../../systems/god';
import { money, pct, usable } from '../../core/util';
import { Acts, Bar, BarisEdit, Btn, Card, Deltas, Empty, Modal, Tabs, Toast } from '../kit';
import { etnisDari } from '../../data/etnis';
import { EditorRupa } from '../rupa';
import { WajahOrang, WajahSimpul } from '../wajah';
import { commit, confirm, go, life, mulaiEdit, paint, run, runOrang, tutupOrang, ui } from '../store';
const ORDER = ['pasangan', 'tunangan', 'pacar', 'anak', 'ibu', 'ayah', 'saudara', 'teman', 'mantan', 'musuh', 'kerabat', 'kenalan'];
export function Relasi() {
  const t = ui.tabs.relasi, s = life();
  return <><Tabs cur={t} set={k => go('relasi', k)} list={[['orang', 'Orang'], ['jodoh', 'Jodoh'], ['silsilah', 'Silsilah'], ['wasiat', 'Wasiat']]} />{t === 'orang' ? <Orang /> : t === 'jodoh' ? (s.age < 18 ? <Empty>Menu jodoh terbuka di usia 18 tahun.</Empty> : s.crime.prison ? <Empty>Tidak ada kencan di balik jeruji.</Empty> : <Jodoh />) : t === 'silsilah' ? <Silsilah /> : <Wasiat />}</>;
}
function Orang() {
  const s = life(); const list = [...s.people].filter(p => p.alive).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || b.close - a.close); const gone = s.people.filter(p => !p.alive).sort((a, b) => (b.wafat?.th ?? 0) - (a.wafat?.th ?? 0)), dekat = list.filter(p => p.kind !== 'kenalan'), lama = list.filter(p => p.kind === 'kenalan');
  const baris = (p: Person, ket: string) => <li key={p.id}><button type="button" onClick={() => { ui.person = p.id; paint(); }}><WajahOrang p={p} rasa={p.alive ? R.suasana(s, p) : null} size={50} /><span class="grow"><b>{p.name}</b><small>{ket}</small>{p.alive && <i class="mini"><em class={p.close < 30 ? 'low' : ''} style={{ width: p.close + '%' }} /></i>}</span></button></li>;
  return <>{s.flags.hamil && <Card title="Menanti kelahiran" sub="Bayimu lahir tahun depan." />}{s.duka.length > 0 && <Card title="Yang masih terasa" sub="Duka memudar seiring waktu. Mengenang dan konseling membantu meringankannya.">{s.duka.map(d => <Bar key={d.id} label={d.nama} v={Math.min(100, d.berat)} text={REAKSI[d.jenis as Reaksi]?.nama ?? 'Duka'} tone="calm" />)}</Card>}
    <ul class="people">{dekat.map(p => baris(p, `${P.label(s, p)}, ${p.age} tahun${p.sakit ? `, sakit: ${SAKIT[p.sakit.id].nama}` : R.suasana(s, p) ? `, ${RASA[R.suasana(s, p)!].nama.toLowerCase()}` : ''}`))}</ul>
    {!s.crime.prison && s.age >= 4 && <Btn wide off={!usable(s, 'teman', 2)} why="Cukup berkenalan tahun ini" on={() => run(P.makeFriend)}>Cari teman baru</Btn>}
    {lama.length > 0 && <Lipat title={<>Kenalan lama <small>{lama.length} orang, lama tidak berkabar</small></>}><ul class="people">{lama.map(p => baris(p, `${p.age} tahun${p.sakit ? `, sakit: ${SAKIT[p.sakit.id].nama}` : ''}`))}</ul></Lipat>}
    {gone.length > 0 && <Card title="Dalam kenangan" sub={`${gone.length} orang yang sudah tiada`}><ul class="people">{gone.map(p => baris(p, `${P.label(s, p)}, ${masa(p)}. ${D.sebutSebab(p)}`))}</ul></Card>}</>;
}
const masa = (p: Person) => (p.wafat ? `${p.wafat.th - p.age}–${p.wafat.th}` : `${p.age} tahun`);
/** Halaman orang yang sudah tiada: sebab, yang tertinggal di hati, dan cara mengenangnya. */
export function KenanganModal({ p }: { p: Person }) {
  const s = life(), w = p.wafat, T = ui.tanggap?.orang === p.id ? ui.tanggap : null, d = s.duka.find(x => x.id === p.id), habis = !usable(s, `kenang:${p.id}`);
  return <Modal close={tutupOrang} label={`Mengenang ${p.name}`} kelas="orang" atas={<Toast di="orang" />}><div class="who"><WajahOrang p={p} size={96} /><div><h2>{p.name}</h2><p>{P.label(s, p)}, {masa(p)}. Orangnya {p.trait}.</p></div></div>
    {T && <div class={`tanggap ${T.tone ?? ''}`} key={T.k} role="status"><p>{T.t}</p><Deltas d={T.deltas} s={s} /></div>}
    <ul class="plain"><li><span>Meninggal di usia</span><b>{p.age} tahun</b></li><li><span>Penyebab</span><b>{D.sebutSebab(p)}</b></li>{w?.rasa && <li><span>Yang kamu rasakan</span><b>{REAKSI[w.rasa as Reaksi]?.nama}</b></li>}</ul>
    {w?.pusaka && <p>Ia meninggalkan {w.pusaka}.</p>}{d && <Bar label="Duka yang masih terasa" v={Math.min(100, d.berat)} tone="calm" />}
    <h4>Mengenang</h4><Acts>{(Object.keys(KENANG) as Kenang[]).filter(k => s.age >= KENANG[k].min).map(k => <Btn key={k} off={habis || !!KENANG[k].bebas && !!s.crime.prison} on={() => runOrang(p.id, x => D.kenang(x, p, k))}>{KENANG[k].l}</Btn>)}</Acts>{habis && <p>Kamu sudah mengenangnya tahun ini.</p>}
    <Btn kind="main" wide on={tutupOrang}>Tutup</Btn></Modal>;
}
export function PersonModal({ p }: { p: Person }) {
  const s = life(), close = tutupOrang, E = etnisDari(p.etnis), edit = s.settings.god && ui.edit?.apa === p.id; const jail = !!s.crime.prison, talked = !usable(s, 'talk:' + p.id, R.BATAS_TEMU), love = ['pacar', 'tunangan', 'pasangan'].includes(p.kind); const [pre, setPre] = useState(false); const [law, setLaw] = useState(false); const [nm, setNm] = useState(p.name.split(' ')[0]); const now = P.spouse(s);
  const T = ui.tanggap?.orang === p.id ? ui.tanggap : null, kotak = useRef<HTMLDivElement>(null); useEffect(() => { kotak.current?.closest('.modal')?.scrollTo({ top: 0 }); }, [T?.k]);
  const rasa = R.suasana(s, p), upah = gajiOrang(s, p); const G = ['close', 'smarts', 'looks', 'health'] as const, L = { close: 'Kedekatan', smarts: 'Cerdas', looks: 'Penampilan', health: 'Sehat' };
  if (edit) return <Modal label={`Edit ${p.name}`} kelas="orang"><div class="who"><WajahOrang p={p} rasa={R.suasana(s, p)} size={96} /><div><h2>{p.name}</h2><p>{P.label(s, p)}, {p.age} tahun</p></div></div>{G.map(k => <label key={k} class="slide">{L[k]}<b>{Math.round(p[k])}</b><input id={'g-' + k} type="range" min="0" max="100" value={p[k]} onInput={e => { god.person(s, p, k, +e.currentTarget.value); commit(); }} /></label>)}<h4>Rupa</h4><EditorRupa seed={p.seed} gender={p.gender} etnis={p.etnis} rupa={p.rupa ?? {}} usia={p.age} looks={p.looks} npc set={r => { god.rupa(s, r, p); commit(); }} /><BarisEdit /></Modal>;
  return <Modal close={close} label={p.name} kelas="orang" atas={<Toast di="orang" />}><div class="who"><WajahOrang p={p} rasa={R.suasana(s, p)} size={96} /><div><h2>{p.name}</h2><p>{P.label(s, p)}, {p.age} tahun{p.job ? `, ${p.job}` : ''}. Orangnya {p.trait}{E ? `, dari keluarga ${E.nama}` : ''}.</p></div></div>
    {T && <div class={`tanggap ${T.tone ?? ''}`} key={T.k} ref={kotak} role="status">{T.rasa && <b class="rasa">{T.rasa}</b>}<p>{T.t}</p><Deltas d={T.deltas} s={s} /></div>}
    {!T && rasa && <p class={`rasa ${RASA[rasa].baik < 0 ? 'no' : RASA[rasa].baik > 0 ? 'ya' : ''}`}>Suasana hati: <b>{RASA[rasa].nama}</b></p>}{upah > 0 && <p>Penghasilan sekitar {money(s, upah)} setahun.</p>}
    {p.sakit && <p class="rasa no">Sakit: <b>{SAKIT[p.sakit.id].nama}</b>{p.sakit.years ? `, tahun ke-${p.sakit.years + 1}` : ''}</p>}
    <Bar label="Kedekatan" v={p.close} tone={p.close < 30 ? 'low' : ''} />{s.age >= 12 && <p class="isi-hati">{D.isiHati(s, p)}</p>}<div class="two"><Bar label="Cerdas" v={p.smarts} /><Bar label="Penampilan" v={p.looks} /></div>
    {p.kind === 'anak' && p.age === 0 && <div class="inline"><input id="nama-anak" aria-label="Nama anak" maxLength={18} value={nm} onInput={e => setNm(e.currentTarget.value)} /><Btn off={!nm.trim()} on={() => { p.name = `${nm.trim()} ${s.last}`; if (p.tree) s.dynasty.tree[p.tree].name = p.name; commit(); }}>Beri nama</Btn></div>}
    {jail ? <Empty>Dari penjara kamu hanya bisa berhubungan lewat surat.</Empty> : <><Acts>{R.aksiUntuk(s, p).map(k => <Btn key={k} off={talked || s.age < 3 || s.cash < R.biayaAksi(k)} kind={k === 'hina' ? 'danger' : ''} on={() => runOrang(p.id, x => R.interaksi(x, p, k))}>{AKSI[k].l}{R.biayaAksi(k) ? `, ${money(s, R.biayaAksi(k))}` : ''}</Btn>)}{p.sakit && s.age >= 8 && <Btn kind="main" off={p.sakit.rawat || s.cash < 2500} why={p.sakit.rawat ? 'Sedang dirawat' : `Perawatan: butuh ${money(s, 2500)}`} on={() => runOrang(p.id, x => D.rawatOrang(x, p))}>Biayai perawatan, {money(s, 2500)}</Btn>}</Acts>{talked && <p>Kalian sudah cukup sering bertemu tahun ini.</p>}
      {s.age >= 10 && <><h4>Hadiah</h4><Acts>{R.HADIAH_KELAS.map(([n, c], i) => <Btn key={n} off={s.cash < c || !usable(s, 'gift:' + p.id)} on={() => runOrang(p.id, x => R.gift(x, p, i))}>{n}, {money(s, c)}</Btn>)}{['ayah', 'ibu', 'saudara', 'pasangan', 'teman'].includes(p.kind) && p.age >= 18 && <Btn off={!usable(s, 'ask:' + p.id)} on={() => runOrang(p.id, x => R.askMoney(x, p))}>Minta uang</Btn>}</Acts></>}
      {love && <><h4>Hubungan</h4>
        {p.kind === 'pacar' && <Acts>{([['Tanpa cincin', 0], ['Cincin perak', 400], ['Cincin berlian', 6000]] as const).map(([l, c]) => <Btn key={l} off={s.cash < c || !usable(s, 'lamar')} on={() => run(x => P.propose(x, p, c))}>Lamar: {l}{c ? `, ${money(s, c)}` : ''}</Btn>)}</Acts>}
        {p.kind === 'tunangan' && (now ? <p>Kamu masih menikah dengan {P.first(now)}.</p> : <><label class="check"><input id="pranikah" type="checkbox" checked={pre} onChange={e => setPre(e.currentTarget.checked)} />Perjanjian pranikah (hartamu aman saat bercerai, tapi ia bisa tersinggung)</label><Acts>{([['Akad sederhana', 150], ['Resepsi', 6000], ['Pesta mewah', 60000]] as const).map(([l, c]) => <Btn key={l} kind="main" off={s.cash < c || !usable(s, 'nikah')} on={() => run(x => P.wed(x, p, c, pre))}>{l}, {money(s, c)}</Btn>)}</Acts></>)}
        {p.kind === 'pasangan' && <><p>Menikah {p.years} tahun{p.prenup ? ', dengan perjanjian pranikah' : ', tanpa perjanjian pranikah'}.</p><label class="check"><input id="pengacara" type="checkbox" checked={law} onChange={e => setLaw(e.currentTarget.checked)} />Pakai pengacara cerai, {money(s, 6000)}</label></>}
        <Acts>{p.kind !== 'pacar' && s.age >= 18 && <Btn off={!!s.flags.hamil || !usable(s, 'bayi')} why={s.flags.hamil ? 'Sedang menanti bayi' : 'Coba lagi tahun depan'} on={() => run(x => P.tryBaby(x, p))}>Coba punya anak</Btn>}
          <Btn kind="danger" on={() => confirm(p.kind === 'pasangan' ? 'Bercerai?' : 'Putus?', p.kind === 'pasangan' ? `Pembagian harta sekitar ${money(s, P.settlement(s, p) * (law ? 0.55 : 1))}.` : `Kamu akan mengakhiri hubungan dengan ${P.first(p)}.`, p.kind === 'pasangan' ? 'Bercerai' : 'Putus', () => { ui.person = null; run(x => P.breakup(x, p, law && x.cash >= 6000)); })}>{p.kind === 'pasangan' ? 'Bercerai' : 'Putus'}</Btn></Acts></>}</>}
    {s.settings.god && <Btn wide on={() => mulaiEdit(p.id)}>Edit dengan God Mode</Btn>}
    <Btn kind="main" wide on={close}>Tutup</Btn></Modal>;
}
function Jodoh() {
  const s = life(), cur = P.partner(s);
  return <>{cur && <Card icon={<WajahOrang p={cur} size={50} />} title={cur.name} sub={`${P.label(s, cur)}, bersama ${cur.years} tahun`}><Btn kind="main" on={() => { ui.person = cur.id; paint(); }}>Kelola hubungan</Btn></Card>}
    <Card title={cur ? 'Aplikasi kencan' : 'Cari pasangan'} sub={cur ? `Kamu masih bersama ${P.first(cur)}. Berkencan diam-diam ada akibatnya.` : 'Tiga calon baru setiap kali mencari.'}><Btn off={!usable(s, 'jodoh', 3) || s.cash < 30} why={s.cash < 30 ? 'Dana kurang' : 'Istirahat dulu tahun ini'} on={() => run(x => { P.findSuitors(x); })}>Cari, {money(s, 30)}</Btn></Card>
    {s.suitors.map(p => <Card key={p.id} icon={<WajahOrang p={p} size={72} />} title={`${p.name}, ${p.age}`} sub={`${p.job ?? 'mahasiswa'}, orangnya ${p.trait}${etnisDari(p.etnis) ? `, dari keluarga ${etnisDari(p.etnis)!.nama}` : ''}`}><div class="two"><Bar label="Cerdas" v={p.smarts} /><Bar label="Penampilan" v={p.looks} /></div><Btn on={() => run(x => P.askOut(x, p))}>Ajak kencan, peluang {pct(P.charm(s, p))}</Btn></Card>)}
    <Card title="Adopsi" sub="Panti memeriksa karma, stres, dan catatan hukummu."><Btn off={s.age < 25 || s.cash < 3500 || !usable(s, 'adopsi')} why={s.age < 25 ? 'Mulai usia 25' : s.cash < 3500 ? `Butuh ${money(s, 3500)}` : 'Sudah tahun ini'} on={() => run(P.adopt)}>Ajukan, {money(s, 3500)}</Btn></Card></>;
}
export function Silsilah() {
  const s = life(), T = s.dynasty.tree; const all = Object.values(T); const done = new Set<string>();
  const cell = (n: TreeNode) => <span class={`node ${n.id === s.treeId ? 'me' : ''}`}><WajahSimpul s={s} n={n} size={42} /><span><b>{n.name}</b><small>{n.born}{n.died ? `–${n.died}` : ''}{n.played ? ' · dimainkan' : ''}{n.note ? ` · ${n.note}` : ''}</small></span></span>;
  const branch = (n: TreeNode) => { if (done.has(n.id)) return null; done.add(n.id); const sp = n.spouses.map(i => T[i]).filter(x => x && !done.has(x.id)); sp.forEach(x => done.add(x.id)); const ks = all.filter(c => c.parents.includes(n.id) || sp.some(x => c.parents.includes(x.id))).sort((a, b) => a.born - b.born); return <li key={n.id}><div class="pair">{cell(n)}{sp.map(x => <span key={x.id}>{cell(x)}</span>)}</div>{ks.length > 0 && <ul>{ks.map(branch)}</ul>}</li>; };
  const inlaw = new Set(all.filter(n => n.parents.length).flatMap(n => n.spouses)); const roots = all.filter(n => !n.parents.length && !inlaw.has(n.id));
  return <><Card title={`Keluarga ${s.dynasty.surname}`} sub={`${all.length} anggota, kamu generasi ke-${s.gen}`}><div class="scroll"><ul class="tree">{roots.map(branch)}</ul></div></Card>
    {s.dynasty.past.length > 0 && <Card title="Para pendahulu"><ul class="plain">{s.dynasty.past.map((g, i) => <li key={i}><span>{g.name} <small>{g.title}, wafat usia {g.age}</small></span><b>{money(s, g.worth)}</b></li>)}</ul></Card>}</>;
}
function Wasiat() {
  const s = life(), e = estate(s), k = P.kids(s), h = heirs(s);
  if (s.age < 18) return <Empty>Kamu bisa menulis wasiat mulai usia 18 tahun.</Empty>;
  return <><Card title="Rencana warisan" sub={`Warisan bersih ${money(s, e.gross - e.tax)} setelah pajak ${money(s, e.tax)}${e.sp ? `, pasanganmu menerima ${money(s, e.sp)}` : ''}`}><Acts>{([['rata', 'Bagi rata'], ['favorit', 'Utamakan satu anak'], ['amal', '90% untuk amal']] as const).map(([m, l]) => <Btn key={m} kind={s.will.mode === m ? 'main' : ''} off={m === 'favorit' && !k.length} on={() => run(x => { x.will = { mode: m, heir: x.will.heir ?? k[0]?.id }; return { t: 'Wasiatmu diperbarui.' }; })}>{l}</Btn>)}</Acts>
    {s.will.mode === 'favorit' && <label>Ahli waris utama<select id="waris" value={s.will.heir} onChange={x => { s.will.heir = x.currentTarget.value; commit(); }}>{k.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}</Card>
    <Card title="Calon penerus">{h.length ? <ul class="plain">{h.map(x => <li key={x.node.id}><span>{x.node.name} <small>{x.label}, {x.age} tahun</small></span><b>{money(s, e.share(x.person?.id))}</b></li>)}</ul> : <Empty>Belum ada anak atau cucu. Tanpa penerus, dinasti berakhir bersamamu.</Empty>}</Card></>;
}
