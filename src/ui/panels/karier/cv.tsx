import { FREELANCE, MAJORS, TIERS } from '../../../data/careers';
import { KEUNGGULAN, KURSUS } from '../../../data/karier';
import * as C from '../../../systems/career';
import { money } from '../../../core/util';
import { Card, Empty } from '../../kit';
import { life } from '../../store';
import { WajahDiri } from '../../wajah';
import { Angka } from './bagian';
/** Ringkasan perjalanan karier dari sekolah sampai pensiun. */
export function Cv() {
  const s = life(), e = s.edu, j = s.job, R = [...s.riwayat].reverse(), sert = Object.keys(e.sertifikat).filter(k => KURSUS[k]), jasa = Object.keys(s.count).filter(k => k.startsWith('fl:') && FREELANCE[k.slice(3)]), kosong = !j && !R.length && !e.degrees.length && !e.prestasi.length && !sert.length && !s.fame.piala.length && !jasa.length;
  return <><Card><div class="who"><WajahDiri s={s} size={88} /><div><h2>{s.first} {s.last}</h2><p>{C.jobTitle(s)}, {s.age} tahun</p></div></div><Angka list={[['Masa kerja', `${s.jobYears} th`], ['Promosi', s.count.promosi ?? 0], ['Gelar', e.degrees.length], ['Proyek lepas', s.count.gig ?? 0], ['Usaha dibuka', s.count.usaha ?? 0], ['Piala', s.count.piala ?? 0]]} /></Card>
    {kosong && <Empty>CV-mu masih kosong. Prestasi sekolah, pekerjaan, dan karyamu akan tercatat di sini.</Empty>}
    {(j || R.length > 0) && <Card title="Pengalaman kerja"><ul class="plain">{j && <li><span>{C.jobTitle(s)}<small>{j.company}, sejak usia {j.mulai}</small></span><b>{money(s, j.salary)}</b></li>}{R.map((r, i) => <li key={i}><span>{r.t}<small>{r.c}, usia {r.a}{r.b > r.a ? ` sampai ${r.b}` : ''}</small></span><small>{r.k}</small></li>)}</ul></Card>}
    {(e.degrees.length > 0 || sert.length > 0) && <Card title="Pendidikan"><ul class="plain">{e.degrees.map((d, i) => <li key={i}><span>{d.level.toUpperCase()} {MAJORS[d.major].name}</span>{d.pujian && <small>Dengan pujian</small>}</li>)}{sert.map(k => <li key={k}><span>Kursus {KURSUS[k].nama}</span><small>{e.sertifikat[k]}</small></li>)}</ul></Card>}
    {(e.prestasi.length > 0 || s.fame.piala.length > 0) && <Card title="Penghargaan"><ul class="plain">{[...s.fame.piala].reverse().map((p, i) => <li key={'p' + i}><span>{p.t}<small>untuk "{p.judul}"</small></span><small>{p.year}</small></li>)}{[...e.prestasi].reverse().map((p, i) => <li key={i}><span>{p.t}</span><small>{p.year}</small></li>)}</ul></Card>}
    {(s.perk.length > 0 || jasa.length > 0) && <Card title="Keahlian"><ul class="cip">{s.perk.map(k => KEUNGGULAN[k] && <li key={k}><b>{KEUNGGULAN[k][0]}</b><small>{KEUNGGULAN[k][1]}</small></li>)}{jasa.map(k => <li key={k}><b>{FREELANCE[k.slice(3)].name}</b><small>{TIERS[C.tier(s.count[k])][0]}</small></li>)}</ul></Card>}</>;
}
