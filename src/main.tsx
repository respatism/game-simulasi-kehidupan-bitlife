import { render } from 'preact';
import '@fontsource-variable/plus-jakarta-sans/wght.css';
import './ui/style.css';
import { App } from './ui/App';
import { pantauTinggi } from './ui/tinggi';
import { applyPrefs } from './ui/store';
applyPrefs(); pantauTinggi();
render(<App />, document.getElementById('app')!);
if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => { /* mode offline tidak tersedia di sini */ });
