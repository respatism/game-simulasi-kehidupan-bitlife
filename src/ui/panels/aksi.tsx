import { daftarEtnis, etnisDari, negeriEtnis } from '../../data/etnis';
import { useState } from 'preact/hooks';
import { CRIMES, GOODS, HEISTS, RANKS, ROUTES } from '../../data/crimes';
import { COUNTRIES } from '../../data/world';
import * as X from '../../systems/crime';
import { ILLNESS, SELF, selfAct, treat } from '../../systems/health';
import { money, pct, usable } from '../../core/util';
import * as B from '../../systems/budaya';
import { LORE, lore } from '../../data/lore';
import { Bendera, OpsiNegara } from '../negara';
import { Acts, Bar, Btn, Card, Empty, Tabs } from '../kit';
import { confirm, go, life, paint, run, ui } from '../store';
const DONE = 'Sudah tahun ini'; const once = (id: string, m = 1) => !usable(life(), id, m);
export function Aksi() {
  const s = life(), jail = !!s.crime.prison; const t = jail && ui.tabs.aksi === 'gelap' ? 'penjara' : !jail && ui.tabs.aksi === 'penjara' ? 'gelap' : ui.tabs.aksi;
  return <><Tabs cur={t} set={k => go('aksi', k)} list={[['diri', 'Diri'], ['budaya', 'Budaya'], [jail ? 'penjara' : 'gelap', jail ? 'Penjara' : 'Dunia Bawah'], ['catatan', 'Catatan hukum']]} />{t === 'diri' ? <Diri /> : t === 'budaya' ? <Budaya /> : t === 'gelap' ? <Gelap /> : t === 'penjara' ? <Penjara /> : <Catatan />}</>;
}
function Diri() {
  const s = life(), jail = !!s.crime.prison;
  return <>{s.illness.map(i => { const d = ILLNESS[i.id]; return <Card key={i.id} tone="warn" title={d.name} sub={d.chronic ? 'Penyakit kronis, memburuk tanpa pengobatan' : 'Bisa sembuh sendiri, pelan-pelan'}><Btn kind="main" off={s.cash < d.cost || once('obat:' + i.id)} why={s.cash < d.cost ? `Butuh ${money(s, d.cost)}` : DONE} on={() => run(x => treat(x, i.id))}>Obati, {money(s, d.cost)}</Btn></Card>; })}
    <div class="grid">{SELF.filter(a => s.age >= a.min && (!jail || a.jail)).map(a => <Card key={a.id} title={a.name} sub={a.desc}><Btn off={once('diri:' + a.id) || s.cash < a.cost} why={once('diri:' + a.id) ? DONE : 'Dana kurang'} on={() => run(x => selfAct(x, a))}>{a.cost ? money(s, a.cost) : 'Lakukan'}</Btn></Card>)}</div>{s.age < 1 && <Empty>Kamu masih bayi. Tugasmu tidur dan menangis.</Empty>}
    {s.age >= 18 && !jail && <Pindah />}</>;
}
function Akar() {
  const s = life(), a = etnisDari(s.etnis); const [k, setK] = useState(''); const jail = !!s.crime.prison;
  if (!a) { const d = daftarEtnis(s.origin); return <Card title="Akar keluarga" sub="Simpanan lamamu belum mencatat etnis keluargamu. Pilih sekali, dan kisahnya ikut muncul."><label>Etnis<select id="akar" value={k} onChange={e => setK(e.currentTarget.value)}><option value="">Pilih etnis</option>{d.map(([i, x]) => <option key={i} value={i}>{x.nama}</option>)}</select></label><Btn kind="main" off={!k} on={() => run(x => { x.etnis = k; for (const p of x.people) if (['ayah', 'saudara', 'anak'].includes(p.kind)) p.etnis ??= k; return { t: `Keluargamu kini tercatat sebagai keluarga ${etnisDari(k)!.nama}.`, tone: 'good' }; })}>Simpan</Btn></Card>; }
  const ibu = s.people.find(p => p.kind === 'ibu'), b = ibu?.etnis !== s.etnis ? etnisDari(ibu?.etnis) : undefined;
  return <Card title={`Akar keluarga: ${a.nama}`} sub={`${COUNTRIES[negeriEtnis(s.etnis)].name}${b ? `. Ibumu dari keluarga ${b.nama}` : ''}`} side={<Bendera co={negeriEtnis(s.etnis)} />}><blockquote class="petuah"><p>“{a.pegangan[0]}”</p><small>{a.pegangan[1]}</small></blockquote>
    <ul class="plain"><li><span>Masakan keluarga</span><b>{a.makan}</b></li><li><span>{a.tradisi[0]} <small>{a.tradisi[1]}</small></span>{jail || s.age < 5 ? <small>{jail ? 'Setelah bebas' : 'Mulai usia 5'}</small> : <Btn kind="main" off={once('akar')} why={DONE} on={() => run(B.jalaniAkar)}>Jalani</Btn>}</li></ul></Card>;
}
function Budaya() {
  const s = life(), l = lore(s), jail = !!s.crime.prison, rantau = s.origin !== s.country; const list = rantau ? [s.country, s.origin] : [s.country]; const kenal = Object.keys(LORE).filter(k => s.count['budaya:' + k]);
  return <><Card title={COUNTRIES[s.country].name} sub={rantau ? `Kamu perantau dari ${COUNTRIES[s.origin].name}` : 'Negeri kelahiranmu'} side={<Bendera co={s.country} />}><blockquote class="petuah"><p>“{l.pepatah[0]}”</p><small>{l.pepatah[1]}</small></blockquote>
      <ul class="plain">{([['Sapaan', l.sapaan], ['Makanan', l.makan], ['Jajanan', l.jajan], ['Minuman', l.minum], ['Musik', l.musik], ['Hari istimewa', l.rayakan[0]]] as const).map(([a, b]) => <li key={a}><span>{a}</span><b>{b}</b></li>)}</ul></Card>
    <Akar />
    <Card title={l.nilai[0]} sub={l.nilai[1]}><p>Kearifan lokal ini membentukmu sedikit demi sedikit setiap tahun kamu tinggal di sini.</p></Card>
    {jail ? <Empty>Tradisi harus menunggu sampai kamu bebas.</Empty> : s.age < 5 ? <Empty>Tradisi bisa kamu jalani mulai usia 5 tahun.</Empty> : <>{list.map(k => <Card key={k} title={LORE[k].tradisi[0]} sub={LORE[k].tradisi[1]} side={<Bendera co={k} />}><Btn kind="main" off={once('budaya:' + k)} why={DONE} on={() => run(x => B.jalani(x, k))}>{k === s.country ? 'Jalani tradisi' : 'Lepas rindu kampung halaman'}</Btn></Card>)}
      <Card title={`Makan ${l.makan}`} sub="Bahagia naik, stres turun"><Btn off={once('kuliner') || s.cash < 15} why={once('kuliner') ? DONE : 'Dana kurang'} on={() => run(B.kuliner)}>{money(s, 15)}</Btn></Card></>}
    <Card title="Paspor budaya" sub={`${kenal.length} dari ${Object.keys(LORE).length} negara. Pindah negara untuk mengenal lebih banyak.`}>{kenal.length ? <div class="paspor">{kenal.map(k => <span key={k}><Bendera co={k} />{COUNTRIES[k].name}</span>)}</div> : <Empty>Jalani satu tradisi untuk mendapat cap pertamamu.</Empty>}</Card></>;
}
function Pindah() { const s = life(); const [c, setC] = useState(Object.keys(COUNTRIES).find(k => k !== s.country)!); const to = c === s.country ? Object.keys(COUNTRIES).find(k => k !== s.country)! : c; return <Card title="Pindah negara" sub={`Sekarang di ${s.city}, ${COUNTRIES[s.country].name}. Pindah berarti melepas pekerjaan dan sekolah.`}><label>Tujuan<select id="tujuan" value={to} onChange={e => setC(e.currentTarget.value)}><OpsiNegara kecuali={s.country} /></select></label><Btn off={s.cash < 4000} why={`Butuh ${money(s, 4000)}`} on={() => confirm(`Pindah ke ${COUNTRIES[to].name}?`, 'Pekerjaan dan sekolahmu ditinggalkan.', 'Pindah', () => run(x => X.flee(x, to)))}>Pindah, {money(s, 4000)}</Btn></Card>; }
function Gelap() {
  const s = life(), c = s.crime; const [n, setN] = useState(1); if (s.age < 12) return <Empty>Dunia Bawah belum tertarik pada anak seusiamu.</Empty>; const st = X.stock(s);
  return <><Card tone={c.heat > 35 || c.fugitive ? 'warn' : ''} title={c.fugitive ? 'Kamu buronan' : c.heat > 35 ? 'Polisi mengincarmu' : 'Situasi aman'} sub="Semakin panas, semakin besar peluang digerebek. Tiap tahun mendingin."><Bar label="Tingkat buron" v={c.heat} tone={c.heat > 35 ? 'low' : ''} /><Bar label="Respek jalanan" v={c.respect} />{c.fugitive && <Btn kind="danger" on={() => run(X.surrender)}>Menyerahkan diri</Btn>}</Card>
    <h2>Kejahatan jalanan</h2>{CRIMES.filter(k => s.age >= k.minAge).map(k => <Card key={k.id} title={k.name} sub={k.desc} side={<b>{pct(X.crimeOdds(s, k.risk))}</b>}><Btn kind="danger" off={once('krim:' + k.id) || (k.id === 'gelap' && !s.job)} why={k.id === 'gelap' && !s.job ? 'Butuh pekerjaan' : DONE} on={() => run(x => X.commit(x, k.id))}>Lakukan, ancaman {k.sentence} tahun</Btn></Card>)}
    {s.age >= 18 && <><h2>Penyelundupan</h2><Card title="Gudang rahasia" sub="Harga beli berubah tiap tahun. Pilih barang, lalu rute." side={<b>{money(s, st)}</b>}><div class="seg">{[1, 5, 20].map(k => <button type="button" key={k} aria-pressed={n === k} onClick={() => setN(k)}>×{k}</button>)}</div>
      <ul class="plain">{Object.entries(GOODS).map(([k, g]) => <li key={k}><span>{g.name} <small>punya {c.goods[k] ?? 0}</small></span><Btn off={s.cash < c.prices[k] * n} on={() => run(x => X.buyGoods(x, k, n))}>Beli, {money(s, c.prices[k] * n)}</Btn></li>)}</ul>
      <Acts>{ROUTES.map(r => <Btn key={r.id} kind="danger" off={st <= 0 || once('selundup', 2)} why={st > 0 ? 'Rute panas' : `${r.name}: gudang kosong`} on={() => run(x => X.smuggle(x, r.id))}>{r.name}: ×{r.mult.toLocaleString('id-ID')}, aman {pct(X.crimeOdds(s, r.risk))}</Btn>)}</Acts></Card>
      <h2>Perampokan besar</h2>{c.heist ? <Card title={HEISTS[c.heist.target].name} sub={`Kru ${c.heist.crew} · intai ${c.heist.intel}/4 · alat ${c.heist.prep}/4`} side={<b>{pct(X.heistOdds(s))}</b>}><Acts>{([['intai', 'Intai lokasi', c.heist.intel >= 4], ['kru', 'Tambah kru', c.heist.crew >= 4], ['alat', 'Beli alat', c.heist.prep >= 4]] as const).map(([k, l, m]) => <Btn key={k} off={m || s.cash < X.heistCost(s) || once('heist:' + k, 2)} why={m ? `${l}: maksimal` : s.cash < X.heistCost(s) ? 'Dana kurang' : DONE} on={() => run(x => X.prepHeist(x, k))}>{l}, {money(s, X.heistCost(s))}</Btn>)}<Btn kind="danger" off={once('heist')} why={DONE} on={() => run(X.runHeist)}>Mulai malam ini</Btn><Btn kind="ghost" on={() => run(x => { x.crime.heist = null; return { t: 'Rencana dibakar.' }; })}>Batalkan rencana</Btn></Acts></Card>
        : Object.entries(HEISTS).map(([k, h]) => <Card key={k} title={h.name} sub={`Ancaman ${h.sentence} tahun`} side={<b>{money(s, h.loot[0])}–{money(s, h.loot[1])}</b>}><Btn off={c.respect < h.rank * 18 || once('heist')} why={c.respect < h.rank * 18 ? `Butuh respek ${h.rank * 18}` : DONE} on={() => run(x => X.planHeist(x, k))}>Rencanakan</Btn></Card>)}
      <h2>Sindikat Pelabuhan</h2><Card title={RANKS[c.rank]} sub={c.syndicate ? (c.rank < 5 ? `Naik pangkat di respek ${X.NEED[c.rank + 1]}` : 'Semua orang melapor padamu') : 'Butuh respek 12 untuk diterima'}><Acts>{!c.syndicate ? <Btn off={c.respect < 12 || once('geng:gabung')} why="Belum dikenal" on={() => run(x => X.syndicate(x, 'gabung'))}>Bergabung</Btn> : <><Btn kind="danger" off={once('geng:tugas', 2)} why="Tugas habis tahun ini" on={() => run(x => X.syndicate(x, 'tugas'))}>Ambil tugas</Btn><Btn on={() => run(x => X.syndicate(x, 'keluar'))}>Keluar</Btn><Btn on={() => run(x => X.syndicate(x, 'lapor'))}>Jadi saksi negara</Btn></>}</Acts></Card></>}</>;
}
function Penjara() {
  const s = life(), p = s.crime.prison!; const A = [['kerja', 'Kerja bengkel'], ['baca', 'Perpustakaan'], ['olahraga', 'Olahraga'], ['geng', 'Gabung geng'], ['rusuh', 'Picu kerusuhan']] as const;
  return <Card title={s.age < 18 ? 'Lembaga pembinaan' : 'Blok C'} sub={`${p.crime}, sudah ${p.served} dari ${p.sentence} tahun`}><Bar label="Masa hukuman" v={p.served} max={p.sentence} text={`${p.served}/${p.sentence}`} /><Bar label="Kelakuan baik" v={p.behave} /><Bar label="Respek penghuni" v={p.respect} />
    <Acts>{A.map(([k, l]) => <Btn key={k} kind={k === 'rusuh' || k === 'geng' ? 'danger' : ''} off={once('jail:' + k) || (k === 'geng' && p.gang)} why={k === 'geng' && p.gang ? 'Sudah anggota geng' : DONE} on={() => run(x => X.jailAct(x, k))}>{l}</Btn>)}</Acts>
    <h4>Jalan keluar</h4><Acts><Btn kind="main" off={once('jail:bebas') || p.served < p.sentence * 0.34} why={p.served < p.sentence * 0.34 ? `Bebas bersyarat mulai tahun ke-${Math.ceil(p.sentence * 0.34)}` : DONE} on={() => run(x => X.jailAct(x, 'bebas'))}>Ajukan bebas bersyarat</Btn><Btn kind="danger" off={once('kabur')} why="Penjagaan diperketat" on={() => { ui.maze = true; paint(); }}>Coba kabur</Btn></Acts></Card>;
}
function Catatan() {
  const s = life(), r = s.crime.record; return <Card title="Catatan kriminal" sub={r.length ? `${r.length} vonis` : 'Bersih'}>{r.length ? <ul class="plain">{r.map((x, i) => <li key={i}><span>{x.crime} <small>{x.year}</small></span><b>{x.result}</b></li>)}</ul> : <Empty>Belum pernah divonis. Beberapa karier mensyaratkan ini tetap kosong.</Empty>}{s.crime.escapes > 0 && <p>Kabur dari penjara: {s.crime.escapes} kali.</p>}</Card>;
}
