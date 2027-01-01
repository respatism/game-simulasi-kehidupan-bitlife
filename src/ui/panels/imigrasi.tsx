import { useState } from 'preact/hooks';
import { BATAS, KELUAR } from '../../data/perbatasan';
import { COUNTRIES } from '../../data/world';
import { money, pct, usable } from '../../core/util';
import * as I from '../../systems/imigrasi';
import { Bendera, OpsiNegara } from '../negara';
import { Btn, Card, Empty } from '../kit';
import { confirm, life, run } from '../store';
/** Jalur yang tidak relevan disembunyikan; sisanya tampil dengan alasan bila terkunci. */
const tampil = (k: I.Jalur, to: string) => { const s = life(), h = I.halangan(s, to, k), B3 = BATAS[s.country].keluar === 3; return s.age < 18 ? k === 'ortu' : k !== 'ortu' && !(h && ((k === 'pulang' && to !== s.paspor) || h === 'Paspormu di luar kawasan ini' || (B3 && h === 'Perbatasan negaramu tertutup') || (k === 'negara' && BATAS[s.country].keluar < 3) || (k === 'suaka' && s.situasi?.jenis !== 'konflik'))); };
export function Imigrasi() {
  const s = life(), B = BATAS[s.country], N = COUNTRIES[s.country]; const asing = s.paspor !== s.country;
  const daftar = Object.keys(COUNTRIES).filter(k => k !== s.country).map(k => ({ k, p: I.terbaik(s, k) })).sort((a, b) => b.p - a.p); const buka = daftar.filter(x => x.p > 0);
  const [pilih, setPilih] = useState(''); const to = pilih && pilih !== s.country ? pilih : daftar[0].k; const T = COUNTRIES[to]; const [ajak, setAjak] = useState(true); const rom = I.rombongan(s), bawa = ajak && rom.length > 0 && s.age >= 18;
  if (s.crime.prison) return <Empty>Kamu sedang dipenjara. Perbatasan terdekat adalah tembok ini.</Empty>;
  const habis = !usable(s, 'imigrasi', 1), hw = I.halanganWarga(s), wamil = I.belumWamil(s);
  const jalur = (Object.keys(I.JALUR) as I.Jalur[]).filter(k => tampil(k, to)).map(k => ({ k, h: I.halangan(s, to, k, bawa), p: I.peluang(s, to, k, bawa) })).sort((a, b) => +(a.k === 'gelap') - +(b.k === 'gelap') || b.p - a.p);
  return <><Card title={`Keluar dari ${N.name}`} sub={B.catatan} tone={B.keluar === 3 || s.situasi ? 'warn' : undefined} side={<Bendera co={s.country} />}><ul class="plain">
      <li><span>Aturan keluar</span><b>{KELUAR[B.keluar]}</b></li>{s.situasi && <li><span>Keadaan negara</span><b class="neg">{I.SITUASI[s.situasi.jenis].nama}</b></li>}
      <li><span>Kewarganegaraan</span><b>{COUNTRIES[s.paspor].name}</b></li>{asing && <li><span>Status tinggal</span><b class={s.flags.tanpaDokumen ? 'neg' : ''}>{s.flags.tanpaDokumen ? 'Tanpa dokumen, bisa dideportasi' : s.flags.pengungsi ? 'Pengungsi' : 'Izin tinggal sah'}</b></li>}
      <li><span>Tujuan yang terbuka untukmu</span><b>{buka.length} dari {daftar.length}</b></li></ul>
      {wamil && <Btn off={s.edu.stage !== 'none'} why="Setelah lulus sekolah" on={() => confirm('Jalani wajib militer?', 'Pekerjaanmu ditinggalkan. Setelah selesai, izin keluar negeri jauh lebih mudah.', 'Berangkat', () => run(I.jalaniWamil))}>Selesaikan wajib militer</Btn>}</Card>
    {asing && <Card title={`Jadi warga ${N.name}`} sub={`Peluang ${pct(I.peluangWarga(s))}. Warga bebas dari risiko deportasi dan memakai paspor baru.`}><Btn off={!!hw || !usable(s, 'warga', 1)} why={hw ?? 'Sudah tahun ini'} on={() => run(I.jadiWarga)}>Ajukan, {money(s, 800)}</Btn></Card>}
    {buka.length > 0 && <Card title="Paling mungkin untukmu"><div class="tuju">{buka.slice(0, 6).map(x => <button type="button" key={x.k} aria-pressed={x.k === to} onClick={() => setPilih(x.k)}><Bendera co={x.k} /><span>{COUNTRIES[x.k].name}</span><b>{pct(x.p)}</b></button>)}</div></Card>}
    <Card title={`Ke ${T.name}`} sub={s.age < 18 ? 'Orang tuamu yang memutuskan.' : 'Pindah berarti melepas pekerjaan dan sekolah. Satu kali percobaan setiap tahun.'} side={<Bendera co={to} />}><label>Tujuan<select id="tujuan" value={to} onChange={e => setPilih(e.currentTarget.value)}><OpsiNegara kecuali={s.country} /></select></label>
      {s.age >= 18 && rom.length > 0 && <label class="check"><input id="ajak" type="checkbox" checked={ajak} onChange={e => setAjak(e.currentTarget.checked)} />Ajak {rom.map(p => p.name).join(', ')}</label>}</Card>
    {B.keluar === 3 && s.age >= 18 && <Empty>Visa kerja, pelajar, keluarga, dan investor tidak berlaku selama perbatasan tertutup. Yang tersisa hanya dua jalan.</Empty>}
    {jalur.map(({ k, h, p }) => { const J = I.JALUR[k], f = h ? [] : I.faktor(s, to, k, bawa), c = I.ongkos(s, k, bawa); return <Card key={k} title={J.nama} sub={J.ket} tone={k === 'gelap' ? 'warn' : undefined} side={h ? undefined : <b class="peluang">{pct(p)}</b>}>
      {f.length > 0 && <ul class="faktor">{f.map(x => <li key={x.t} class={x.x >= 1 ? 'naik' : 'turun'}>{x.t}</li>)}</ul>}
      <Btn kind={k === 'gelap' ? 'danger' : 'main'} off={!!h || habis} why={h ?? 'Sudah mencoba tahun ini'} on={() => confirm(`${J.nama} ke ${T.name}?`, k === 'gelap' ? (B.keluar === 3 ? 'Jika tertangkap, kamu dipenjara bertahun-tahun.' : 'Kamu bisa kehilangan uang, terluka, atau ditangkap.') : k === 'ortu' ? 'Kamu akan berpisah dengan teman-temanmu.' : `Peluang ${pct(p)}. Jika ditolak, sebagian biaya hangus.`, k === 'ortu' ? 'Ajak' : 'Coba', () => run(x => I.berangkat(x, to, k, bawa)))}>{c ? `Coba, ${money(s, c)}` : 'Bujuk mereka'}</Btn></Card>; })}</>;
}
