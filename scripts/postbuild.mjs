// 1) service worker dengan daftar precache + versi otomatis, 2) versi satu berkas (dist-single/lakon.html)
import { createHash } from 'node:crypto'; import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'; import { join } from 'node:path'; import { gzipSync } from 'node:zlib';
const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
// manifes per bahasa: nama aplikasi di layar utama mengikuti bahasa
const J = (f) => JSON.parse(readFileSync(f, 'utf8')); const src = readFileSync('src/i18n/index.ts', 'utf8'); const M = J('public/manifest.webmanifest'); const kunci = J('src/i18n/kamus/kunci.json'), iD = kunci.indexOf('Simulasi kehidupan dari lahir sampai wafat, lintas generasi. Gratis, tanpa iklan, bisa dimainkan offline.');
for (const [, k, judul, moto] of src.matchAll(/^  (\w\w): \{ nama: '[^']*', judul: '([^']*)', moto: '([^']*)' \}/gm)) if (k !== 'id') writeFileSync(`dist/manifest-${k}.webmanifest`, JSON.stringify({ ...M, name: `${judul}: ${moto}`, short_name: judul, description: J(`src/i18n/kamus/${k}.json`)[iD], lang: k === 'zh' ? 'zh-Hans' : k, ...(k === 'ar' ? { dir: 'rtl' } : {}) }));
const KAMUS = /assets\/(?:kunci|en|zh|es|ar|hi|fr|pt|ru|ja|de|ko)-[^/]*\.json$/;
const files = walk('dist').filter(f => !f.endsWith('sw.js')).filter(f => !/(cyrillic|vietnamese|latin-ext)/.test(f)); const h = createHash('sha256'); files.forEach(f => h.update(f).update(readFileSync(f)));
// kamus (sekitar 2 MB untuk semua bahasa) tidak diunduh di awal; disimpan begitu dipakai, lalu ikut dibawa ke versi berikutnya
const kamus = files.filter(f => KAMUS.test(f)).map(f => './' + f.slice(5).replace(/\\/g, '/'));
const list = ['./', ...files.filter(f => !KAMUS.test(f) && !/manifest-/.test(f)).map(f => './' + f.slice(5).replace(/\\/g, '/'))];
writeFileSync('dist/sw.js', `const C='lakon-${h.digest('hex').slice(0, 10)}';const F=${JSON.stringify(list)};const K=${JSON.stringify(kamus)};const nm=p=>p.split('/').pop().split('-')[0];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(bawa).then(()=>self.skipWaiting())));
async function bawa(){const c=await caches.open(C),p=new Set();for(const k of await caches.keys())if(k.startsWith('lakon-')&&k!==C)for(const r of await (await caches.open(k)).keys())if(r.url.endsWith('.json'))p.add(nm(r.url));await c.addAll(K.filter(x=>p.has(nm(x)))).catch(()=>{})}
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('lakon-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
if(e.request.mode==='navigate')e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put('./',c))}return r}).catch(()=>caches.match('./',{ignoreVary:true})));
else e.respondWith(caches.match(e.request,{ignoreVary:true}).then(r=>r||fetch(e.request).then(r=>{if(r.ok&&/(-[^/]*\\.json|\\.woff2|manifest-\\w+\\.webmanifest)$/.test(u.pathname)){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r})))});`);
let html = readFileSync('dist/index.html', 'utf8'); const js = files.find(f => f.endsWith('.js')), css = files.find(f => f.endsWith('.css'));
let style = readFileSync(css, 'utf8').replace(/@font-face\s*\{[^}]*\}/g, m => { const f = /url\(([^)]+)\)/.exec(m)?.[1].replace(/["']/g, '') ?? ''; const n = f.split('/').pop(); if (/(cyrillic|vietnamese|latin-ext)/.test(n)) return ''; const file = files.find(x => x.endsWith(n)); return file ? m.replace(/url\([^)]+\)/, () => `url(data:font/woff2;base64,${readFileSync(file).toString('base64')})`) : m; });
const isi = Object.fromEntries(files.filter(f => KAMUS.test(f)).map(f => [f.split('/').pop().split('-')[0], gzipSync(readFileSync(f), { level: 9 }).toString('base64')]));
const code = readFileSync(js, 'utf8').replace(/<\/script/gi, '<\\/script');
html = html.replace(/<script[^>]*src=[^>]*><\/script>/, '').replace(/<link rel="(stylesheet|manifest|icon|apple-touch-icon)"[^>]*>\s*/g, '').replace('</head>', () => `<style>${style}</style></head>`).replace('</body>', () => `<script>globalThis.KAMUS=${JSON.stringify(isi)}</script><script type="module">${code}</script></body>`);
mkdirSync('dist-single', { recursive: true }); writeFileSync('dist-single/lakon.html', html); console.log(`sw: ${list.length} berkas di-cache; satu berkas: ${(html.length / 1024).toFixed(0)} kB`);
