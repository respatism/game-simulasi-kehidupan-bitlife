import { Empty, Tabs } from '../../kit';
import { go, life, ui } from '../../store';
import { Bisnis } from './bisnis';
import { Cv } from './cv';
import { Kerja } from './kerja';
import { Lepas } from './lepas';
import { Panggung } from './panggung';
import { Sekolah } from './sekolah';
const ISI = { sekolah: Sekolah, kerja: Kerja, bisnis: Bisnis, lepas: Lepas, panggung: Panggung };
export function Karier() {
  const s = life(), t = ui.tabs.karier, Isi = ISI[t as keyof typeof ISI] ?? Sekolah;
  return <><Tabs cur={t} set={k => go('karier', k)} list={[['sekolah', 'Sekolah'], ['kerja', 'Kerja'], ['bisnis', 'Bisnis'], ['lepas', 'Freelance'], ['panggung', 'Panggung'], ['cv', 'CV']]} />
    {t === 'cv' ? <Cv /> : s.crime.prison ? <Empty>Kamu sedang dipenjara. Menu ini terbuka lagi setelah bebas. Kelola masa hukumanmu di Aksi, tab Penjara.</Empty> : <Isi />}</>;
}
