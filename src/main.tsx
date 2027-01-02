import { render } from 'preact';
import '@fontsource-variable/plus-jakarta-sans/wght.css';
import './ui/style.css';
import { App } from './ui/App';
import { pantauTinggi } from './ui/tinggi';
import { applyPrefs, ui } from './ui/store';
import { bahasaAwal, muatBahasa, simpanLuring } from './i18n';
import { readSlot, SLOTS } from './core/save';
applyPrefs(); pantauTinggi();
const b = bahasaAwal(ui.profile.bahasa, Array.from({ length: SLOTS }, (_, i) => i).some(i => readSlot(i)));
void muatBahasa(b).then(ok => ok || (b !== 'en' && muatBahasa('en'))).finally(() => render(<App />, document.getElementById('app')!));
if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol.startsWith('http')) { if (!navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', simpanLuring, { once: true }); navigator.serviceWorker.register('./sw.js').catch(() => { /* mode offline tidak tersedia di sini */ }); }
