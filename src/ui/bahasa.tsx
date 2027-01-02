import { Languages } from 'lucide-preact';
import { useState } from 'preact/hooks';
import { BAHASA, bahasa, DAFTAR, type Bhs } from '../i18n';
import { gantiBahasa } from './store';
/** Nama bahasa selalu ditulis dalam bahasanya sendiri supaya mudah ditemukan. */
export function PilihBahasa() {
  const [sibuk, setSibuk] = useState(false);
  return <label class="bahasa"><Languages size={18} aria-hidden="true" /><select id="bahasa" aria-label="Bahasa" value={bahasa()} disabled={sibuk} onChange={e => { setSibuk(true); void gantiBahasa(e.currentTarget.value as Bhs).finally(() => setSibuk(false)); }}>{DAFTAR.map(k => <option key={k} value={k} lang={k} translate={false}>{BAHASA[k].nama}</option>)}</select></label>;
}
