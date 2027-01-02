import { useState } from 'preact/hooks';
import { MAJORS, eduRank } from '../../../data/careers';
import { GURU_SIFAT, KLUB, KURSUS, MAPEL, MAPEL_JURUSAN, SEKOLAH } from '../../../data/karier';
import * as C from '../../../systems/career';
import { kelasKeluarga } from '../../../systems/keluarga';
import { money, pct } from '../../../core/util';
import { Acts, Bar, Btn, Card, Empty } from '../../kit';
import { confirm, life, run } from '../../store';
import { Angka, habis, Lipat, Orang, SUDAH } from './bagian';
type Lv = 'kuliah' | 's2' | 'vokasi';
export function Sekolah() {
  const s = life(), e = s.edu; if (s.age < 6) return <Empty>Kamu mulai sekolah di usia 6 tahun. Untuk sekarang, nikmati tidur siang.</Empty>;
  return <>{C.inSchool(s) ? <Kelas /> : !e.hasSma ? <Card title={`Belum lulus ${C.stageName(s, 'sma')}`} sub={`Ikut ${C.stageName(s, 'paketc')} selama setahun untuk membuka lebih banyak lowongan.`}><Btn kind="main" off={habis('daftar') || s.cash < 200 || s.age < 16} why={habis('daftar') ? SUDAH : s.age < 16 ? 'Mulai usia 16' : 'Dana kurang'} on={() => run(C.paketC)}>Daftar {C.stageName(s, 'paketc')}, {money(s, 200)}</Btn></Card> : <Daftar />}
    {s.age >= 13 && <Kursus />}</>;
}
function Kelas() {
  const s = life(), e = s.edu, sisa = C.WAKTU - (s.used.waktu ?? 0), penuh = sisa <= 0, W = 'Waktumu habis', kampus = C.higher(s), wajib = C.wajib(s), g = e.guru, n = g?.name.split(' ')[0];
  const kl = e.club ? KLUB[e.club] : undefined;
  return <><Card title={C.stageName(s)} sub={`${kampus ? MAJORS[e.major!].name + ' · ' : wajib ? SEKOLAH[e.sekolah].nama + ' · ' : ''}lulus ${e.yearsLeft} tahun lagi`}>
      <Angka list={wajib ? [['Peringkat', `${C.peringkat(s)} dari 32`], ['Nilai', Math.round(e.grades)], ['Populer', Math.round(e.popular)]] : kampus ? [['IPK', (e.grades / 25).toFixed(2).replace('.', ',')], ['Magang', `${e.magang}×`], ['Populer', Math.round(e.popular)]] : [['Nilai', Math.round(e.grades)]]} />
      {kampus && e.stage !== 'vokasi' && <Bar label={e.yearsLeft > 2 ? 'Tugas akhir, mulai 2 tahun terakhir' : 'Tugas akhir'} v={e.skripsi} text={`${Math.round(e.skripsi)}%`} mark={100} />}</Card>
    <Card title="Atur waktumu" sub={penuh ? 'Waktumu tahun ini sudah habis. Maju satu tahun untuk mengisi ulang.' : `Sisa ${sisa} dari ${C.WAKTU} waktu. Semua kegiatan di bawah memakai satu waktu.`}>
      <div class="sisa-waktu" aria-hidden="true">{Array.from({ length: C.WAKTU }, (_, i) => <i key={i} class={i < sisa ? 'ada' : ''} />)}</div>
      {MAPEL.map((m, i) => <div class="kpi" key={m}><Bar label={m + (kampus && MAPEL_JURUSAN[e.major!] === i ? ', inti jurusanmu' : '')} v={e.mapel[i]} /><Btn off={penuh || habis('belajar:' + i, 2)} why={penuh ? 'Habis' : 'Cukup'} on={() => run(x => C.study(x, i))}>Belajar</Btn></div>)}
      <Acts>{kampus && e.stage !== 'vokasi' && e.yearsLeft <= 2 && <Btn kind="main" off={penuh || e.skripsi >= 100} why={penuh ? W : 'Tugas akhir selesai'} on={() => run(C.skripsi)}>Kerjakan tugas akhir</Btn>}
        {kampus && <><Btn off={penuh || habis('magang')} why={penuh ? W : SUDAH} on={() => run(C.magang)}>Magang</Btn><Btn off={penuh || habis('organisasi')} why={penuh ? W : SUDAH} on={() => run(C.organisasi)}>Organisasi mahasiswa</Btn>{!s.flags.pertukaran && <Btn off={penuh || e.grades < 68 || s.cash < 1800} why={penuh ? W : e.grades < 68 ? 'Pertukaran: IPK 2,72+' : 'Pertukaran: dana kurang'} on={() => run(C.pertukaran)}>Pertukaran pelajar, {money(s, 1800)}</Btn>}</>}
        <Btn off={penuh || habis('nongkrong', 2)} why={penuh ? W : 'Cukup mainnya'} on={() => run(C.nongkrong)}>Main dengan teman</Btn>{s.age >= 15 && <Btn off={penuh || habis('sambilan', 2)} why={penuh ? W : 'Cukup kerjanya'} on={() => run(C.sambilan)}>Kerja sambilan</Btn>}<Btn off={penuh || habis('bolos')} why={penuh ? W : SUDAH} on={() => run(C.skip)}>Bolos</Btn></Acts></Card>
    <Card title="Kuis kelas" sub="Satu soal sungguhan. Jawab benar untuk menaikkan nilaimu, tanpa memakai waktu."><Btn off={habis('kuis') || s.pending.length > 0} why={SUDAH} on={() => run(C.kuis)}>Ikut kuis</Btn></Card>
    {g && <Card title={`${C.sapaanGuru(s)} terdekatmu`}><Orang t={g} ket={`${MAPEL[g.mapel]} · ${GURU_SIFAT[g.sifat]}`} dekat={g.dekat}><Btn off={penuh || habis('guru', 2)} why={penuh ? W : `${n} butuh istirahat`} on={() => run(C.dekatiGuru)}>Minta bimbingan</Btn>{(e.stage === 'sma' || kampus) && !s.flags.rekom && <Btn off={g.dekat < 68 || habis('rekom')} why="Rekomendasi: dekat 68+" on={() => run(C.mintaRekom)}>Minta surat rekomendasi</Btn>}</Orang>{!!s.flags.rekom && <p>Surat rekomendasi siap. Skor seleksi kampus +6.</p>}</Card>}
    {(wajib || kampus) && s.age >= 9 && <Card title={e.club ? `Ekskul ${e.club}` : 'Ekskul'} sub={e.club ? C.jabatanKlub(s) : 'Pilih satu. Ekskul membuka lomba, dan juara lomba melonggarkan syarat beasiswa.'}>{e.club ? <><Bar label="Kedudukan" v={e.klubLv} /><Acts><Btn off={penuh || habis('latihan-klub', 2)} why={penuh ? W : 'Cukup latihannya'} on={() => run(C.latihanKlub)}>Latihan</Btn><Btn kind="main" off={penuh || e.klubLv < 20 || habis('lomba')} why={e.klubLv < 20 ? 'Lomba: kedudukan 20+' : penuh ? W : SUDAH} on={() => run(C.ikutLomba)}>{kl?.lomba ?? 'Ikut lomba'}, peluang {pct(C.peluangLomba(s))}</Btn></Acts></> : null}
      {e.club ? <Lipat title="Ganti ekskul"><Acts>{Object.keys(KLUB).filter(c => c !== e.club).map(c => <Btn key={c} off={habis('klub')} on={() => run(x => C.joinClub(x, c))}>{c}</Btn>)}</Acts></Lipat> : <Acts>{Object.entries(KLUB).map(([c, k]) => <Btn key={c} off={habis('klub')} on={() => run(x => C.joinClub(x, c))}>{c}{k.talent && k.talent === s.talent ? ' (bakatmu)' : ''}</Btn>)}</Acts>}</Card>}
    {wajib && <Lipat title="Pindah sekolah">{(Object.keys(SEKOLAH) as (keyof typeof SEKOLAH)[]).filter(k => k !== e.sekolah).map(k => { const d = SEKOLAH[k], ortu = k === 'swasta' && kelasKeluarga(s) >= 4 || k === 'alam' && kelasKeluarga(s) >= 2, beasiswa = e.prestasi.length >= 2, gratis = ortu || beasiswa; return <Card key={k} title={d.nama} sub={d.ket} side={<b>{!d.biaya ? 'Gratis' : ortu ? 'Dibayari keluarga' : beasiswa ? 'Beasiswa prestasi' : money(s, d.biaya)}</b>}><Btn off={habis('pindah-sekolah') || e.grades < d.min || !gratis && s.cash < d.biaya} why={habis('pindah-sekolah') ? SUDAH : e.grades < d.min ? `Butuh nilai ${d.min}` : 'Keluargamu belum sanggup'} on={() => run(x => C.pindahSekolah(x, k, gratis))}>Pindah ke sini</Btn></Card>; })}</Lipat>}
    {(s.age >= 16 || kampus) && <Acts><Btn kind="danger" on={() => confirm('Berhenti sekolah?', 'Kamu bisa mendaftar lagi nanti, tapi keluargamu akan kecewa.', 'Berhenti', () => run(C.dropout))}>Berhenti sekolah</Btn></Acts>}</>;
}
function Daftar() {
  const s = life(), e = s.edu, rank = eduRank(s); const [m, setM] = useState('bisnis'), [lv, setLv] = useState<Lv>('kuliah'), [pay, setPay] = useState<'self' | 'loan' | 'parents' | 'scholar'>('loan');
  const lvl = lv === 's2' && rank < 3 ? 'kuliah' : lv, skor = C.skorSeleksi(s, m), batas = C.batasSeleksi(lvl, m) + (pay === 'scholar' ? C.syaratBeasiswa(s) : 0), d = skor - batas;
  return <Card title="Daftar kuliah" sub="Seleksi memakai kecerdasan, nilai terakhir, dan pelajaran yang cocok dengan jurusannya.">
    <label>Jenjang<select id="jenjang" value={lvl} onChange={x => setLv(x.currentTarget.value as Lv)}><option value="vokasi">Vokasi (D3), 3 tahun</option><option value="kuliah">Universitas (S1), 4 tahun</option>{rank >= 3 && <option value="s2">Pascasarjana (S2), 2 tahun</option>}</select></label>
    <label>Jurusan<select id="jurusan" value={m} onChange={x => setM(x.currentTarget.value)}>{Object.entries(MAJORS).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}</select></label>
    <label>Biaya<select id="biaya" value={pay} onChange={x => setPay(x.currentTarget.value as 'loan')}><option value="loan">Pinjaman kuliah</option><option value="self">Bayar sendiri</option><option value="parents">Minta orang tua</option><option value="scholar">Beasiswa (butuh skor lebih tinggi)</option></select></label>
    <Bar label="Skor seleksimu" v={skor} mark={Math.min(100, batas)} text={`${Math.round(skor)}, batas ${Math.round(batas)}`} tone={d >= 0 ? 'ok' : 'low'} /><p>{d > 8 ? 'Hampir pasti lolos.' : d > 0 ? 'Peluangmu bagus.' : d > -8 ? 'Mungkin, kalau beruntung.' : 'Masih jauh.'} {MAPEL[MAPEL_JURUSAN[m]]} ikut dinilai, nilaimu {Math.round(e.mapel[MAPEL_JURUSAN[m]])}. Biaya {money(s, C.tuition(s, lvl, m))} per tahun.</p>
    <Btn kind="main" off={habis('daftar', 2)} why="Pendaftaran ditutup tahun ini" on={() => run(x => C.enroll(x, lvl, m, pay))}>Daftar</Btn></Card>;
}
function Kursus() {
  const s = life(), punya = Object.keys(s.edu.sertifikat), sisa = 2 - (s.used.kursus ?? 0);
  return <Lipat title={<>Kursus singkat <small>{punya.length} sertifikat</small></>}><p>Sertifikat menaikkan peluang lamaran, mutu kerja lepas, dan usaha yang sejenis. Sisa {Math.max(0, sisa)} kursus tahun ini.</p>
    {Object.entries(KURSUS).filter(([k]) => !punya.includes(k)).map(([k, d]) => <Card key={k} title={d.nama} side={<b>{money(s, d.biaya)}</b>}><Btn off={sisa <= 0 || s.cash < d.biaya || s.age < d.min} why={s.age < d.min ? `Mulai usia ${d.min}` : sisa <= 0 ? 'Cukup tahun ini' : 'Dana kurang'} on={() => run(x => C.ambilKursus(x, k))}>Ikut, peluang lulus {pct(C.peluangKursus(s, k))}</Btn></Card>)}</Lipat>;
}
