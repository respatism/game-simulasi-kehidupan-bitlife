import { defineConfig } from 'vite';
// base relatif supaya bisa di-host di subfolder mana pun (GitHub Pages, dsb.)
export default defineConfig({ base: './', oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } }, build: { target: 'es2020', cssTarget: 'chrome111', assetsInlineLimit: 0 } } as never);
