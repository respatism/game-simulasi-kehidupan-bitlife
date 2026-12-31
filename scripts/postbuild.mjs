// 1) service worker dengan daftar precache + versi otomatis, 2) versi satu berkas (dist-single/lakon.html)
import { createHash } from 'node:crypto'; import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'; import { join } from 'node:path';
const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk('dist').filter(f => !f.endsWith('sw.js')).filter(f => !/(cyrillic|vietnamese|latin-ext)/.test(f)); const h = createHash('sha256'); files.forEach(f => h.update(f).update(readFileSync(f)));
const list = ['./', ...files.map(f => './' + f.slice(5).replace(/\\/g, '/'))];
writeFileSync('dist/sw.js', `const C='lakon-${h.digest('hex').slice(0, 10)}';const F=${JSON.stringify(list)};
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('lakon-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
if(e.request.mode==='navigate')e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put('./',c))}return r}).catch(()=>caches.match('./',{ignoreVary:true})));
else e.respondWith(caches.match(e.request,{ignoreVary:true}).then(r=>r||fetch(e.request)))});`);
let html = readFileSync('dist/index.html', 'utf8'); const js = files.find(f => f.endsWith('.js')), css = files.find(f => f.endsWith('.css'));
let style = readFileSync(css, 'utf8').replace(/@font-face\s*\{[^}]*\}/g, m => { const f = /url\(([^)]+)\)/.exec(m)?.[1].replace(/["']/g, '') ?? ''; const n = f.split('/').pop(); if (/(cyrillic|vietnamese|latin-ext)/.test(n)) return ''; const file = files.find(x => x.endsWith(n)); return file ? m.replace(/url\([^)]+\)/, () => `url(data:font/woff2;base64,${readFileSync(file).toString('base64')})`) : m; });
const code = readFileSync(js, 'utf8').replace(/<\/script/gi, '<\\/script');
html = html.replace(/<script[^>]*src=[^>]*><\/script>/, '').replace(/<link rel="(stylesheet|manifest|icon|apple-touch-icon)"[^>]*>\s*/g, '').replace('</head>', () => `<style>${style}</style></head>`).replace('</body>', () => `<script type="module">${code}</script></body>`);
mkdirSync('dist-single', { recursive: true }); writeFileSync('dist-single/lakon.html', html); console.log(`sw: ${list.length} berkas di-cache; satu berkas: ${(html.length / 1024).toFixed(0)} kB`);
