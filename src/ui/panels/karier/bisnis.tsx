import { useState } from 'preact/hooks';
import type { Business } from '../../../core/types';
import { BUSINESSES, MAJORS } from '../../../data/careers';
import { arus, HARGA, namaArus, PRODUK, UPAH } from '../../../data/karier';
import * as C from '../../../systems/career';
import { money, pct } from '../../../core/util';
import { Acts, Bar, Btn, Card, Empty, Line } from '../../kit';
import { commit, confirm, life, run } from '../../store';
import { Angka, Faktor, habis, Lipat, Orang, Pilih, SUDAH } from './bagian';
export function Bisnis() {
  const s = life(), [buka, setBuka] = useState<string | null>(null); if (s.age < 18) return <Empty>Kamu bisa membuka usaha sendiri mulai usia 18 tahun.</Empty>; const B = s.businesses, pilih = B.find(b => b.id === buka) ?? B[0];
  const total = B.reduce((a, b) => a + C.hargaJual(b), 0), tahun = B.reduce((a, b) => a + b.lastProfit, 0);
  return <>{B.length > 1 && <><Angka list={[['Nilai milikmu', money(s, total)], ['Laba terakhir', money(s, tahun)], ['Karyawan', B.reduce((a, b) => a + b.staff, 0)]]} /><div class="seg gulir" role="group" aria-label="Pilih usaha">{B.map(b => <button type="button" key={b.id} aria-pressed={b === pilih} onClick={() => setBuka(b.id)}>{b.name}</button>)}</div></>}
    {pilih && <Usaha key={pilih.id} b={pilih} />}
    {B.length ? <Lipat title="Buka usaha baru"><Baru /></Lipat> : <><h2>Buka usaha pertamamu</h2><Baru /></>}</>;
}
function Baru() {
  const s = life(); if (s.businesses.length >= 5) return <Empty>Lima usaha sudah cukup untuk satu kepala.</Empty>;
  return <>{Object.entries(BUSINESSES).filter(([, d]) => !d.khusus).sort((a, b) => a[1].cost - b[1].cost).map(([k, d]) => { const a = arus(s, k); return <Card key={k} title={d.name} sub={`${d.vol > 0.7 ? 'Sangat fluktuatif' : d.vol > 0.33 ? 'Cukup fluktuatif' : 'Stabil'}${d.major ? ` · unggul dengan gelar ${MAJORS[d.major].name}` : ''}`} side={<b>{money(s, d.cost)}</b>}><p>Minat pasar: <b class={a > 0.2 ? 'pos' : a < -0.2 ? 'neg' : ''}>{namaArus(a)}</b></p><Btn off={s.cash < d.cost || habis('biz')} why={habis('biz') ? SUDAH : 'Modal belum cukup'} on={() => run(x => C.startBiz(x, k))}>Buka</Btn></Card>; })}</>;
}
function Usaha({ b }: { b: Business }) {
  const s = life(), c = C.bizCost(b), d = BUSINESSES[b.type], u = (k: string) => habis(`biz:${b.id}:${k}`), [lo, hi] = C.ramalUsaha(s, b), act = (k: C.AksiUsaha) => () => run(x => C.bizAct(x, b, k)), A = (k: C.AksiUsaha, l: string, biaya: number, x: { off?: boolean; why?: string; ket?: string; ringkas?: boolean } = {}) => <Btn key={k} off={u(k) || s.cash < biaya || x.off} why={u(k) ? `${l}: ${SUDAH.toLowerCase()}` : x.off ? x.why : `${l}: dana kurang`} on={act(k)}>{l}{biaya && !x.ringkas ? `, ${money(s, biaya)}` : ''}{x.ket ?? ''}</Btn>;
  const lanjut = PRODUK[b.type].find(p => !b.produk.includes(p)), pinjam = C.batasPinjam(b);
  return <><Card title={b.name} sub={`${d.name} · ${b.cabang > 1 ? `${b.cabang} cabang · ` : ''}${b.staff} karyawan · tahun ke-${b.age + 1}`} side={<><b>{money(s, b.value)}</b><small>nilai usaha</small></>}>
      <Angka list={[['Laba terakhir', <span class={b.lastProfit < 0 ? 'neg' : 'pos'}>{b.age ? money(s, b.lastProfit) : 'Baru buka'}</span>], ['Milikmu', `${b.saham}%`], ['Utang', money(s, b.debt)]]} />
      {b.kabar && <p class="neg">{b.kabar}</p>}<p>Perkiraan laba tahun depan <b class={lo + hi < 0 ? 'neg' : 'pos'}>{money(s, lo)}</b> sampai <b>{money(s, hi)}</b>.</p>
      {b.laba.length > 1 && <Line data={b.laba} h={90} label={`Laba ${b.name}`} x={i => `Usia ${s.age - b.laba.length + 1 + i}`} />}
      <Lipat title="Kenapa untung atau rugi?"><Faktor list={C.faktorUsaha(s, b)} /><p>Angka plus menaikkan laba, minus menurunkannya.</p></Lipat></Card>
    <Card title="Strategi"><Pilih label="Harga" list={HARGA} v={b.harga} set={i => run(() => C.aturUsaha(b, 'harga', i))} /><Pilih label="Upah karyawan" list={UPAH} v={b.upah} set={i => run(() => C.aturUsaha(b, 'upah', i))} /></Card>
    <Card title="Jalankan usaha" sub={`Tiap langkah ${money(s, c)}, acara karyawan ${money(s, c * 0.5)}.`}><Bar label="Mutu" v={b.quality} /><Bar label="Pemasaran" v={b.market} /><Bar label="Moral karyawan" v={b.moral} tone={b.moral < 30 ? 'low' : ''} />
      <Acts>{A('mutu', 'Tingkatkan mutu', c, { ringkas: true })}{A('iklan', 'Beriklan', c, { ringkas: true })}{A('rekrut', 'Rekrut', c, { ringkas: true })}{A('pesta', 'Acara karyawan', Math.round(c * 0.5), { ringkas: true })}</Acts></Card>
    <Card title="Produk dan perluasan" sub={b.produk.length ? `Andalan: ${b.produk.join(', ')}` : 'Produk yang laku menaikkan mutu, pemasaran, dan nilai usaha.'}><Acts>{lanjut ? A('produk', `Luncurkan "${lanjut}"`, Math.round(c * 1.5), { ket: `, peluang ${pct(C.peluangProduk(s, b))}` }) : <p>Semua produk andalan sudah diluncurkan.</p>}{A('cabang', 'Buka cabang', C.biayaCabang(b), { off: b.quality < 55 || b.cabang >= 12 || b.age < 1, why: b.cabang >= 12 ? 'Cabang sudah maksimal' : b.age < 1 ? 'Cabang: tahun kedua' : 'Cabang: mutu 55+' })}</Acts></Card>
    <Card title={`Pesaing: ${b.pesaing.name}`} sub={b.pesaing.kuat > 60 ? 'Mereka sedang merebut pelangganmu.' : b.pesaing.kuat > 30 ? 'Persaingan masih seimbang.' : 'Mereka mulai kewalahan.'}><Bar label="Kekuatan mereka" v={b.pesaing.kuat} tone={b.pesaing.kuat > 60 ? 'low' : 'calm'} /><Acts>{A('pesaing', 'Rebut pelanggannya', c)}</Acts></Card>
    <Card title="Pengelola">{b.mj ? <Orang t={b.mj} ket={`Kecakapan ${b.mj.cakap}. ${b.mj.jujur < 38 ? 'Pembukuannya kadang janggal.' : b.mj.jujur > 75 ? 'Dikenal sangat jujur.' : 'Belum ada keluhan.'}`} dekat={b.mj.cakap} label="Kecakapan" kerja="manajer"><Btn off={u('manajer')} why={SUDAH} on={act('manajer')}>Berhentikan</Btn></Orang> : <><p>{b.manager ? 'Dikelola manajer.' : 'Kamu mengurusnya sendiri. Manajer mengambil 15% laba dan mengurangi stresmu.'}</p><Acts><Btn off={u('manajer')} why={SUDAH} on={act('manajer')}>{b.manager ? 'Lepas manajer' : 'Pakai manajer'}</Btn></Acts></>}</Card>
    <Lipat title="Modal, kepemilikan, dan penjualan"><Acts>{A('pinjam', `Pinjam ${money(s, pinjam)}`, 0, { off: pinjam < 500, why: 'Batas pinjaman habis' })}{b.debt > 0 && <Btn off={s.cash < 1} why="Dana kurang" on={act('lunasi')}>Lunasi {money(s, Math.min(s.cash, b.debt))}</Btn>}{A('investor', 'Lepas 20% ke investor', 0, { off: b.saham < 60 || b.age < 2, why: b.age < 2 ? 'Investor: usia usaha 2 tahun' : 'Sahammu tinggal sedikit' })}{!b.ipo && A('ipo', 'Melantai di bursa', 0, { off: b.value < 2e6 || b.saham < 60, why: b.value < 2e6 ? `Bursa: nilai ${money(s, 2e6)}` : 'Bursa: butuh saham 60%' })}</Acts>
      <label>Nama usaha<input id="nama-usaha" maxLength={24} value={b.name} onChange={e => { const v = e.currentTarget.value.trim(); if (v) { b.name = v; commit(); } else e.currentTarget.value = b.name; }} /></label>
      <Acts><Btn kind="danger" on={() => confirm(`Jual ${b.name}?`, `Setelah dipotong bagian investor dan utang, kamu menerima sekitar ${money(s, Math.max(0, b.value * 0.9 * b.saham / 100 - b.debt))} sampai ${money(s, Math.max(0, b.value * 1.25 * b.saham / 100 - b.debt))}.`, 'Jual', act('jual'))}>Jual usaha</Btn></Acts></Lipat></>;
}
