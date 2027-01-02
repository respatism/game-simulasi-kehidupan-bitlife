import { LORE, lore } from '../data/lore';
import { bahasa, judul } from '../i18n';
import { PilihBahasa } from './bahasa';
import { Bendera, OpsiNegara } from './negara';
import { Briefcase, House, Landmark, Menu as MenuIcon, Sparkles, Users, X, Hourglass, Maximize, Minimize, Volume2, VolumeX } from 'lucide-preact';
import { Fragment } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { Rupa, Cat, Gender, Life } from '../core/types';
import { viewEvent } from '../core/engine';
import { continueAs, estate, heirs, lifeScore, lifeTitle, newLife } from '../core/life';
import { clearSlot, readSlot, SLOTS } from '../core/save';
import { COUNTRIES, TALENTS, TRAITS } from '../data/world';
import { CHALLENGES } from '../data/challenges';
import { jobTitle } from '../systems/career';
import { SITUASI } from '../systems/imigrasi';
import { netWorth } from '../systems/finance';
import { full, money, num, pick } from '../core/util';
import { Stage } from './art';
import { EditorRupa } from './rupa';
import { Face, WajahDiri, WajahOrang, WajahSimpul } from './wajah';
import { Acts, Bar, Btn, Card, Deltas, Empty, Modal, Tabs, Toast } from './kit';
import { bisaPenuh, penuh, pakaiPenuh } from './layar';
import { acakEtnis, daftarEtnis, etnisDari, seedWajah } from '../data/etnis';
import { namaUntuk } from '../systems/people';
import { choose, closeResolved, confirm, doAge, freeSlot, go, goBack, life, openSlot, paint, setPref, startLife, toMenu, ui, useUI, type PanelId } from './store';
import { Karier } from './panels/karier';
import { Harta } from './panels/harta';
import { KenanganModal, PersonModal, Relasi, Silsilah } from './panels/relasi';
import { Aksi } from './panels/aksi';
import { Alat, Misi, Simpan } from './panels/alat';
import { MazeModal } from './Maze';

const PANELS: Record<PanelId, { name: string; view: () => preact.JSX.Element; icon: typeof Users }> = { karier: { name: 'Karier', view: Karier, icon: Briefcase }, harta: { name: 'Harta', view: Harta, icon: Landmark }, relasi: { name: 'Relasi', view: Relasi, icon: Users }, aksi: { name: 'Aksi', view: Aksi, icon: Sparkles }, alat: { name: 'Alat', view: Alat, icon: MenuIcon } };
export function App() {
  useUI();
  return <Fragment key={bahasa()}>{ui.screen === 'menu' ? <MenuScreen /> : ui.screen === 'create' ? <Create /> : <Game />}{ui.ask && <Modal label={ui.ask.title} close={() => { ui.ask = null; paint(); }}><h2>{ui.ask.title}</h2><p>{ui.ask.text}</p><Acts><Btn kind="danger" on={() => { const f = ui.ask!.fn; ui.ask = null; paint(); f(); }}>{ui.ask.ok}</Btn><Btn on={() => { ui.ask = null; paint(); }}>Batal</Btn></Acts></Modal>}
    {ui.screen !== 'game' && <Toast di="menu" />}</Fragment>;
}

/** Hanya tampil bila perambannya mengizinkan. */
function TombolPenuh({ pojok }: { pojok?: boolean }) { const on = pakaiPenuh(); if (!bisaPenuh()) return null; const I = on ? Minimize : Maximize; return <button type="button" class={pojok ? 'pojok' : ''} aria-label={on ? 'Keluar dari layar penuh' : 'Layar penuh'} onClick={penuh}><I size={20} /></button>; }

/* ---------- menu slot ---------- */
function MenuScreen() {
  const [tab, setTab] = useState<'slot' | 'misi' | 'impor'>('slot'); const slots = Array.from({ length: SLOTS }, (_, i) => readSlot(i));
  return <main class="menu"><div class="poster"><TombolPenuh pojok /><Stage s={{ alive: true, crime: { prison: null, fugitive: false }, fame: { fame: 0 }, edu: { stage: 'none' }, job: null, businesses: [], country: 'id', age: 20 } as unknown as Life} /><div class="cast"><Face seed={9} gender="wanita" age={8} mood={92} size={80} rupa={{ rambut: 13, kulit: 1 }} /><Face seed={14} gender="pria" age={29} mood={75} looks={90} size={106} rupa={{ rambut: 2, kulit: 2, kaca: 1, bulu: 0, baju: 2, warnaBaju: 0 }} /><Face seed={21} gender="wanita" age={74} mood={60} size={92} rupa={{ rambut: 12, kulit: 1, baju: 6, warnaBaju: 3 }} /></div></div>
    <div class="body"><PilihBahasa /><h1 translate={false}>{judul()}</h1><p class="lead">Satu tombol, satu tahun. Jalani hidup dari lahir sampai wafat, lalu lanjutkan sebagai anakmu.</p>
      <div class="isi"><Tabs cur={tab} set={k => setTab(k as 'slot')} list={[['slot', 'Dinasti'], ['misi', 'Misi'], ['impor', 'Impor / Ekspor']]} />
      {tab === 'slot' ? <div class="slots">{slots.map((f, i) => f ? <div class="slot" key={i}><button type="button" onClick={() => openSlot(i)}><WajahDiri s={f.life} size={56} /><span class="grow"><b translate={false}>{full(f.life)}</b><small>{f.life.alive ? `${f.life.age} tahun, ${jobTitle(f.life)}` : `Wafat di usia ${f.life.age}`}</small><small>Generasi {f.life.gen}, {money(f.life, netWorth(f.life))}</small></span></button><button type="button" class="x" aria-label={`Hapus slot ${i + 1}`} onClick={() => confirm('Hapus dinasti ini?', `${full(f.life)} dan seluruh leluhurnya akan hilang.`, 'Hapus', () => { clearSlot(i); paint(); })}><X size={18} /></button></div> : <button type="button" class="slot new" key={i} onClick={() => { ui.slot = i; ui.mission = null; ui.screen = 'create'; paint(); }}>Slot {i + 1}<b>Mulai kehidupan baru</b></button>)}</div> : tab === 'misi' ? <Misi /> : <Simpan />}</div></div></main>;
}

/* ---------- buat karakter ---------- */
const R = { rng: (Date.now() ^ (Math.random() * 1e9)) | 0 };
const atributAcak = () => ({ happiness: 60 + Math.floor(Math.random() * 35), health: 70 + Math.floor(Math.random() * 30), smarts: 20 + Math.floor(Math.random() * 78), looks: 20 + Math.floor(Math.random() * 78), karma: 50 });
/** Satu kelahiran acak di negara mana pun; `bukan` agar kocokan berikutnya selalu berpindah negara. */
const lahirAcak = (bukan?: string) => { const g = pick(R, ['pria', 'wanita'] as const) as Gender, co = pick(R, Object.keys(COUNTRIES).filter(k => k !== bukan)), et = acakEtnis(R, co), N = namaUntuk(co, et); return { g, co, et, first: pick(R, N[g]), last: pick(R, N.last), city: pick(R, COUNTRIES[co].cities), st: atributAcak(), seed: seedWajah(R, et) }; };
function Create() {
  const [d] = useState(lahirAcak); const [g, setG] = useState(d.g); const [co, setCo] = useState(d.co); const C0 = COUNTRIES[co]; const [et, setEt] = useState(d.et); const E = etnisDari(et); const nm = (gen: Gender, c: string, k = et) => pick(R, namaUntuk(c, k)[gen]);
  const akar = (c: string, k: string) => { setEt(k); setF(nm(g, c, k)); setL(pick(R, namaUntuk(c, k).last)); setSeed(seedWajah(R, k)); };
  const [first, setF] = useState(d.first); const [last, setL] = useState(d.last); const [city, setCity] = useState(d.city); const [likes, setLikes] = useState<Life['likes'] | ''>('');
  const [st, setSt] = useState(d.st); const [seed, setSeed] = useState(d.seed); const [trait, setTrait] = useState(''); const [tal, setTal] = useState(''); const [mis, setMis] = useState(ui.mission ?? ''); const [god, setGod] = useState(false); const [time, setTime] = useState(true); const [rolls, setRolls] = useState(3); const [age, setAge] = useState(20); const [ubah, setUbah] = useState(false); const [rupa, setRupa] = useState<Rupa>({}); const [dandan, setDandan] = useState(false);
  const acakSemua = () => { const n = lahirAcak(co); setG(n.g); setCo(n.co); setEt(n.et); setF(n.first); setL(n.last); setCity(n.city); setSt(n.st); setSeed(n.seed); setLikes(''); setTrait(''); setTal(''); setRupa({}); };
  const m = CHALLENGES.find(c => c.id === mis); const full0 = freeSlot() < 0 && ui.slot < 0; const pref = likes || (g === 'pria' ? 'wanita' : 'pria');
  const start = () => { const slot = ui.slot >= 0 ? ui.slot : freeSlot(); if (slot < 0) return; const s = newLife({ first: first.trim() || nm(g, co), last: last.trim() || pick(R, C0.last), gender: g, country: co, etnis: et, city, likes: pref, stats: { ...st }, seed, rupa, trait: trait || undefined, talent: tal || undefined, god, time }); if (tal && !god) s.assisted = false; if (m) { s.challenge = m.id; m.setup?.(s); } if (god) s.assisted = true; startLife(s, slot); };
  return <main class="create"><div class="mulai"><Btn on={() => { ui.slot = -1; ui.mission = null; ui.screen = 'menu'; paint(); }}>Kembali</Btn><Btn on={acakSemua}>Acak semua</Btn><Btn kind="main" off={full0} on={start}>Lahir</Btn></div><div class="poster"><Stage s={{ alive: true, crime: { prison: null, fugitive: false }, fame: { fame: 0 }, edu: { stage: 'none' }, job: null, businesses: [], country: co, age } as unknown as Life} /><div class="cast"><Face seed={Math.abs(seed | 0) + 1} gender={g} age={age} size={124} mood={st.happiness} looks={st.looks} rupa={rupa} etnis={et} kerja={age > 5 && age < 18 ? 'sekolah' : ''} label={`Pratinjau wajah di usia ${age} tahun`} /></div></div>
    <div class="body"><h1>Kehidupan baru</h1>{full0 && <p class="neg" role="alert">Semua slot penuh. Kembali ke menu dan hapus satu slot dulu.</p>}<label class="slide">Lihat di usia {age}<input id="usia-pratinjau" type="range" min="1" max="90" value={age} onInput={e => setAge(+e.currentTarget.value)} /></label>
      <div class="two"><label>Nama depan<input id="nama-depan" maxLength={18} value={first} onInput={e => setF(e.currentTarget.value)} /></label><label>Nama keluarga<input id="nama-keluarga" maxLength={18} value={last} onInput={e => setL(e.currentTarget.value)} /></label></div>
      <div class="two"><label>Gender<select id="gender" value={g} onChange={e => { const v = e.currentTarget.value as Gender; setG(v); setF(nm(v, co)); }}><option value="pria">Laki-laki</option><option value="wanita">Perempuan</option></select></label><label>Tertarik pada<select id="tertarik" value={pref} onChange={e => setLikes(e.currentTarget.value as 'pria')}><option value="pria">Laki-laki</option><option value="wanita">Perempuan</option><option value="semua">Keduanya</option></select></label>
        <label>Negara<select id="negara" value={co} onChange={e => { const v = e.currentTarget.value; setCo(v); setCity(COUNTRIES[v].cities[0]); akar(v, acakEtnis(R, v)); }}><OpsiNegara /></select></label><label>Etnis<select id="etnis" value={et} onChange={e => akar(co, e.currentTarget.value)}>{daftarEtnis(co).map(([k, x]) => <option key={k} value={k}>{x.nama}</option>)}</select></label>
        <label>Kota<select id="kota" value={city} onChange={e => setCity(e.currentTarget.value)}>{C0.cities.map(c => <option key={c} value={c}>{c}</option>)}</select></label>
        <label>Sifat utama<select id="sifat" value={trait} onChange={e => setTrait(e.currentTarget.value)}><option value="">Acak</option>{Object.entries(TRAITS).map(([k, t]) => <option key={k} value={k}>{t.name}</option>)}</select></label><label>Bakat<select id="bakat-awal" value={tal} onChange={e => setTal(e.currentTarget.value)}><option value="">Acak</option>{Object.entries(TALENTS).map(([k, t]) => <option key={k} value={k}>{t.name}</option>)}</select></label></div>
      <div class="adat"><Bendera co={co} /><p><b>{LORE[co].nilai[0]}.</b> {LORE[co].nilai[1]}{E && E.pegangan[0] !== LORE[co].nilai[0] && <><br /><b>{E.pegangan[0]}.</b> {E.pegangan[1]}</>}</p></div>
      {(trait || tal) && <p>{trait && TRAITS[trait].desc + '. '}{tal && TALENTS[tal].desc + '.'}</p>}
      <Card title="Rupa karakter" sub="Pilih wajah, rambut, hiasan, dan busananya. Wajah ini tumbuh dan menua bersamamu, dan diwariskan ke anakmu." side={<Btn kind={dandan ? 'main' : ''} on={() => setDandan(!dandan)}>{dandan ? 'Selesai' : 'Ubah rupa'}</Btn>}>{dandan && <EditorRupa seed={Math.abs(seed | 0) + 1} gender={g} etnis={et} rupa={rupa} looks={st.looks} set={setRupa} />}</Card>
      <Card title="Atribut lahir" side={<Btn off={!god && rolls <= 0} on={() => { setSt(atributAcak()); if (!Object.keys(rupa).length) setSeed(seedWajah(R, et)); setRolls(rolls - 1); }}>{god ? 'Kocok' : `Kocok, sisa ${Math.max(0, rolls)}`}</Btn>}>{([['Bahagia', 'happiness'], ['Sehat', 'health'], ['Cerdas', 'smarts'], ['Penampilan', 'looks'], ['Karma', 'karma']] as const).map(([l, k]) => god && ubah ? <label class="slide" key={k}>{l}<b>{st[k]}</b><input id={'lahir-' + k} type="range" min="1" max="100" value={st[k]} onInput={e => setSt({ ...st, [k]: +e.currentTarget.value })} /></label> : <Bar key={k} label={l} v={st[k]} />)}{god && <Btn kind={ubah ? 'main' : ''} on={() => setUbah(!ubah)}>{ubah ? 'Selesai mengedit' : 'Edit atribut'}</Btn>}</Card>
      <label>Misi<select id="misi" value={mis} onChange={e => setMis(e.currentTarget.value)}><option value="">Hidup bebas</option>{CHALLENGES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>{m && <p>{m.desc}</p>}
      <label class="check"><input id="pakai-god" type="checkbox" checked={god} onChange={e => setGod(e.currentTarget.checked)} />God Mode sejak lahir (ditandai “dibantu”)</label><label class="check"><input id="pakai-waktu" type="checkbox" checked={time} onChange={e => setTime(e.currentTarget.checked)} />Mesin Waktu aktif</label></div></main>;
}

/* ---------- permainan ---------- */
const FILTERS: ['semua' | Cat, string][] = [['semua', 'Semua'], ['karier', 'Karier'], ['uang', 'Keuangan'], ['relasi', 'Relasi'], ['hukum', 'Hukum']];
function Timeline() {
  const s = life(); const [f, setF] = useState<'semua' | Cat>('semua'); const r = useRef<HTMLDivElement>(null); const log = f === 'semua' ? s.log : s.log.filter(e => e.cat === f);
  useLayoutEffect(() => { const e = r.current; if (e) e.scrollTop = e.scrollHeight; }, [s.log.length, f, s.id]);
  const groups: { age: number; year: number; es: typeof log }[] = []; for (const e of log) { const g = groups.at(-1); if (g && g.age === e.age) g.es.push(e); else groups.push({ age: e.age, year: e.year, es: [e] }); }
  return <section class="life"><Tabs cur={f} set={k => setF(k as Cat)} list={FILTERS} /><div class="log" ref={r} tabIndex={0} aria-label="Riwayat hidup">{groups.length === 0 && <Empty>Belum ada catatan di kategori ini.</Empty>}{groups.map(g => <article key={g.age}><h3><b>{g.age}</b><small>{g.year}</small></h3><ul>{g.es.map((e, i) => <li key={i} class={`${e.tone} c-${e.cat}`}>{e.text}</li>)}</ul></article>)}</div></section>;
}
function Game() {
  const s = life(); const v = !ui.resolved && s.alive ? viewEvent(s) : null; const p = ui.person ? s.people.find(q => q.id === ui.person) : null; const wide = useWide(); const cur = ui.panel ?? (wide ? 'karier' : null); const P = cur && PANELS[cur]; const scr = useRef<HTMLDivElement>(null);
  useEffect(() => { scr.current?.scrollTo(0, 0); }, [cur, cur && ui.tabs[cur]]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.target as HTMLElement).closest?.('input,select,textarea') || e.ctrlKey || e.metaKey) return; if (v && /^[1-6]$/.test(e.key)) { const c = v.choices[+e.key - 1]; if (c && !c.locked) choose(c.i); } else if (e.key === 'n' && !v && !ui.ask && !ui.person) { if (ui.resolved) closeResolved(); else doAge(); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); });
  const nav = (id: PanelId) => { const I = PANELS[id].icon; return <button type="button" key={id} aria-pressed={cur === id} onClick={() => go(ui.panel === id && !wide ? null : id)}><I size={22} /><span>{PANELS[id].name}</span></button>; };
  return <main class={`game ${ui.panel ? 'open' : ''}`}><div class="left"><header class="stage"><Stage s={s} /><div class="topbar"><button type="button" aria-label="Menu dan alat" onClick={() => go('alat')}><MenuIcon size={22} /></button><span class="flags">{s.crime.fugitive && <b>Buronan</b>}{s.illness.length > 0 && <b>Sakit</b>}{s.duka.some(d => d.berat > 15) && <b>Berduka</b>}{s.situasi && <b>{SITUASI[s.situasi.jenis].nama}</b>}{s.market.regime === 'resesi' && <b>Resesi</b>}{s.settings.god && <b>God Mode</b>}</span>{s.settings.time && s.age > 0 && <button type="button" aria-label="Mesin Waktu" onClick={() => go('alat', 'waktu')}><Hourglass size={20} /></button>}<TombolPenuh /><button type="button" aria-label={ui.profile.muted ? 'Nyalakan suara' : 'Bisukan'} onClick={() => setPref({ muted: !ui.profile.muted })}>{ui.profile.muted ? <VolumeX size={20} /> : <Volume2 size={20} />}</button></div><div class="hero-face"><WajahDiri s={s} size={112} /></div></header>
      <div class="id"><div class="grow"><h1 translate={false}>{full(s)}</h1><p>{s.age} tahun, {jobTitle(s)}</p></div><button type="button" class="cash" onClick={() => go('harta', 'ringkas')}><b>{money(s, s.cash)}</b><small>bersih {money(s, netWorth(s))}</small></button></div>
      <div class="stats">{([['Bahagia', s.stats.happiness], ['Sehat', s.stats.health], ['Cerdas', s.stats.smarts], ['Penampilan', s.stats.looks], ['Karma', s.stats.karma]] as const).map(([l, x]) => <Bar key={l} label={l} v={x} tone={x < 25 ? 'low' : ''} />)}<Bar label="Stres" v={s.stress} tone={s.stress > 65 ? 'low' : 'calm'} /></div>
      {!ui.saveOk && <button type="button" class="warnbar" onClick={() => go('alat', 'simpan')}>Penyimpanan otomatis gagal. Ketuk untuk mengekspor.</button>}<Timeline />{!P && !p && <Toast di="dasar" />}
      <nav class="nav" aria-label="Menu utama">{nav('karier')}{nav('harta')}<button type="button" class="age" disabled={!s.alive || s.pending.length > 0} onClick={() => { if (!wide) ui.panel = null; doAge(); }}><b>+1</b><span>tahun</span></button>{nav('relasi')}{nav('aksi')}</nav></div>
    {P && <aside class="panel" aria-label={P.name}><header><h2>{P.name}</h2>{!wide || ui.panel === 'alat' ? <button type="button" aria-label="Kembali ke riwayat hidup" onClick={() => go(null)}>{wide ? <X size={22} /> : <><House size={18} />Hidup</>}</button> : null}</header><div class="scroller" ref={scr}><P.view /></div>{!p && <Toast di="dasar" />}</aside>}
    {p && !v && !ui.resolved && (p.alive ? <PersonModal p={p} key={p.id} /> : <KenanganModal p={p} key={p.id} />)}
    {ui.maze && <MazeModal />}
    {v && <Modal label={v.title} key={v.e.id + s.age + s.pending.length}><div class="ev">{v.person && <WajahOrang p={v.person} size={84} />}<h2>{v.title}</h2><p>{v.text}</p></div><div class="choices">{v.choices.map(({ c, i, label, locked }) => <button type="button" class="btn" key={i} disabled={locked} onClick={() => choose(i)}><span>{label}</span>{c.cost ? <small>{money(s, c.cost)}{locked ? ', dana kurang' : ''}</small> : null}</button>)}</div></Modal>}
    {ui.resolved && <Modal label={ui.resolved.title} tone={ui.resolved.tone} close={closeResolved}><h2>{ui.resolved.title}</h2><p>{ui.resolved.text}</p><Deltas d={ui.resolved.deltas} s={s} /><Btn kind="main" wide on={closeResolved}>Lanjut</Btn></Modal>}
    {!s.alive && !ui.resolved && !ui.panel && <Summary />}</main>;
}
function useWide() { const q = '(min-width: 760px), (orientation: landscape) and (min-width: 600px)'; const [w, setW] = useState(() => matchMedia(q).matches); useEffect(() => { const m = matchMedia(q); const f = () => setW(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []); return w; }

function Summary() {
  const s = life(), h = heirs(s), e = estate(s), c = s.count; const last = ui.file!.snaps.filter(x => !x.manual).at(-1); const [tree, setTree] = useState(false); const mis = CHALLENGES.find(x => x.id === s.challenge);
  const facts: [string, string][] = [['Kekayaan akhir', money(s, netWorth(s))], ['Penyebab', s.cause], ['Karier', s.jobYears ? `${s.jobYears} tahun bekerja, ${c.promosi ?? 0} promosi` : 'Tidak pernah bekerja kantoran'], ['Pendidikan', s.edu.degrees.length ? `${s.edu.degrees.length} gelar` : s.edu.hasSma ? 'Lulus sekolah menengah' : 'Tidak lulus sekolah menengah'], ['Keluarga', `${c.nikah ?? 0} pernikahan, ${c.anak ?? 0} anak, ${c.cucu ?? 0} cucu`]];
  if (s.fame.fans > 100) facts.push(['Ketenaran', `${num(s.fame.fans)} penggemar, ${s.fame.works.length} karya`]); if (c.kriminal || s.crime.record.length) facts.push(['Hukum', `${s.crime.record.length} vonis, ${s.crime.escapes} kali kabur`]); if (mis) facts.push(['Misi', `${mis.name}: ${s.challengeDone ? 'selesai' : s.challengeFail ? 'gagal' : 'belum selesai'}`]);
  return <Modal label="Ringkasan hidup"><div class="sum"><WajahDiri s={s} dead size={104} /><h2>{lifeTitle(s)}</h2><p>{full(s)}, {s.born}–{s.year}, {s.age} tahun</p><p class="score"><b>{lifeScore(s).toLocaleString('id-ID')}</b> poin kehidupan{s.assisted ? ', dibantu' : ''}</p></div>
    <p class="duka">{lore(s).duka}</p><ul class="plain">{facts.map(([a, b]) => <li key={a}><span>{a}</span><b>{b}</b></li>)}</ul><div class="moments"><h3>Momen besar</h3><ul>{s.log.filter(x => x.tone === 'big').slice(0, -1).slice(-7).map((x, i) => <li key={i}><b>{x.age}</b> {x.text}</li>)}</ul></div>
    {h.length > 0 ? <><h3>Lanjutkan sebagai</h3><div class="heirs">{h.slice(0, 8).map(x => <button type="button" class="btn" key={x.node.id} onClick={() => { const n = continueAs(s, x); startLife(n, ui.slot); }}><WajahSimpul s={s} n={x.node} /><span>{x.node.name}<small>{x.label}, {x.age} tahun, warisan {money(s, e.share(x.person?.id))}</small></span></button>)}</div></> : <Empty>Tak ada penerus. Dinasti {s.dynasty.surname} berakhir di sini.</Empty>}
    {tree && <Silsilah />}<Acts><Btn on={() => setTree(!tree)}>{tree ? 'Tutup silsilah' : 'Lihat silsilah'}</Btn>{last && s.settings.time && <Btn on={() => goBack(last)}>Mundur ke usia {last.age}</Btn>}<Btn on={() => { ui.slot = freeSlot(); ui.file = null; ui.screen = 'create'; paint(); }}>Kehidupan baru</Btn><Btn on={toMenu}>Menu slot</Btn></Acts></Modal>;
}
