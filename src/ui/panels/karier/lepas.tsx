import { BUSINESSES, FREELANCE, TIERS } from '../../../data/careers';
import { ALAT, TARIF } from '../../../data/karier';
import * as C from '../../../systems/career';
import { money } from '../../../core/util';
import { Acts, Bar, Btn, Card, Empty } from '../../kit';
import { life, run } from '../../store';
import { Angka, Bintang, habis, Lipat, Pilih, SUDAH } from './bagian';
const STAT = { smarts: 'kecerdasan', looks: 'penampilan', health: 'kesehatan' };
const KET = ['Lebih banyak pesanan, bayaran turun', 'Jumlah dan bayaran seimbang', 'Pesanan berkurang, bayaran naik 30%', 'Pesanan langka, bayaran naik 70%, klien lebih cerewet'];
const kira = (q: number) => (q > 84 ? 5 : q > 64 ? 4 : q > 44 ? 3 : q > 26 ? 2 : 1);
export function Lepas() {
  const s = life(), f = s.freelance; if (s.age < 16) return <Empty>Kerja lepas terbuka mulai usia 16 tahun.</Empty>;
  const bidang = Object.entries(FREELANCE).filter(([k]) => k !== f?.skill && (k !== 'ojek' || s.age >= 17)).map(([k, d]) => <Card key={k} title={d.name} sub={`Mengandalkan ${STAT[d.stat]}${s.count['fl:' + k] ? ` · pengalaman ${Math.floor(s.count['fl:' + k])}` : ''}`} side={<b>±{money(s, d.base)}</b>}><Btn on={() => run(x => C.startFreelance(x, k))}>Mulai</Btn></Card>);
  return <>{f && <Meja />}{f ? <Lipat title="Ganti bidang">{bidang}</Lipat> : <><h2>Pilih bidang</h2>{bidang}</>}</>;
}
function Meja() {
  const s = life(), f = s.freelance!, d = FREELANCE[f.skill], t = C.tier(f.xp), nx = TIERS[t + 1], sisa = C.SLOT - (s.used.gig ?? 0), alat = ALAT[f.alat + 1], rata = f.porto.length ? f.porto.reduce((a, p) => a + p.bintang, 0) / f.porto.length : 0;
  return <><Card title={d.name} sub={`${TIERS[t][0]} · mengandalkan ${STAT[d.stat]}`}><Angka list={[['Proyek', f.jobs], ['Ulasan', rata ? `${rata.toFixed(1).replace('.', ',')} ★` : 'Belum ada'], ['Langganan', f.langganan.length]]} /><Bar label="Rating klien" v={f.rating} />{nx && <Bar label={`Menuju ${nx[0]}`} v={f.xp - TIERS[t][1]} max={nx[1] - TIERS[t][1]} text={`${Math.floor(f.xp)}/${nx[1]}`} />}</Card>
    <Card title="Papan pesanan" sub={sisa > 0 ? `Sisa ${sisa} tenaga tahun ini. Cepat memakai 1, teliti memakai 2 dengan hasil lebih bagus.` : 'Tenagamu habis. Maju satu tahun untuk mengisi ulang.'}>
      {f.papan.length === 0 && <Empty>Tidak ada pesanan tersisa.</Empty>}{f.papan.map(g => <div class="pesanan" key={g.id}><div class="grow"><b>{g.t}</b><small>untuk {g.klien} · {C.SULIT[g.sulit].toLowerCase()}{g.langganan ? ' · langganan' : ''}</small></div><b>{money(s, g.bayar)}</b><Acts><Btn off={sisa < 1} on={() => run(x => C.kerjakan(x, g.id, false))}>Cepat, ±{kira(C.mutuPesanan(s, g, false))}★</Btn><Btn off={sisa < 2} on={() => run(x => C.kerjakan(x, g.id, true))}>Teliti, ±{kira(C.mutuPesanan(s, g, true))}★</Btn></Acts></div>)}
      <Acts><Btn off={habis('promosi-jasa')} why="Sudah promosi tahun ini" on={() => run(C.promosiJasa)}>Promosikan jasamu</Btn></Acts></Card>
    <Card title="Cara kerjamu"><Pilih label="Tarif" list={TARIF.map((x, i) => [x[0], KET[i]] as const)} v={f.tarif} set={i => run(x => C.aturTarif(x, i))} /><h4>Peralatan: {ALAT[f.alat][0].toLowerCase()}</h4>{alat ? <Acts><Btn off={s.cash < alat[1]} why={`Alat ${alat[0].toLowerCase()}: ${money(s, alat[1])}`} on={() => run(C.beliAlat)}>Beli alat {alat[0].toLowerCase()}, {money(s, alat[1])}</Btn></Acts> : <p>Tak ada lagi yang lebih bagus dari ini.</p>}{f.langganan.length > 0 && <p>Langgananmu: {f.langganan.join(', ')}. Mereka membayar 15% lebih tinggi.</p>}</Card>
    {t >= 3 && !s.businesses.some(b => b.type === 'agensi') && s.businesses.length < 5 && <Card tone="sorot" title="Dirikan agensi" sub="Namamu sudah cukup besar untuk mempekerjakan orang lain. Agensimu muncul di tab Bisnis."><Btn kind="main" off={s.age < 18 || s.cash < BUSINESSES.agensi.cost || habis('biz')} why={habis('biz') ? SUDAH : `Butuh ${money(s, BUSINESSES.agensi.cost)}`} on={() => run(C.jadiAgensi)}>Dirikan, {money(s, BUSINESSES.agensi.cost)}</Btn></Card>}
    {f.porto.length > 0 && <Card title="Portofolio"><ul class="plain">{[...f.porto].reverse().slice(0, 6).map((p, i) => <li key={i}><span>{p.t} <small>{p.klien}, {p.year}</small><small>{p.u}</small></span><Bintang n={p.bintang} /></li>)}</ul></Card>}</>;
}
