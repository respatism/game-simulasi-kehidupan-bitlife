/**
 * Sebagian browser HP (terutama Samsung Internet) melaporkan tinggi halaman termasuk bagian
 * di balik bilah alamatnya, sehingga tombol terbawah tak bisa diketuk. Ukur area yang terlihat.
 */
const mengetik = () => { const e = document.activeElement; return !!e && (e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && !/^(range|checkbox|radio|file|button)$/.test((e as HTMLInputElement).type))); };
function ukur() {
  const v = window.visualViewport; const lihat = v ? Math.round(v.height * v.scale) : innerHeight;
  // papan ketik mengecilkan area terlihat; jangan ikut mengecil karenanya
  const h = mengetik() ? innerHeight : Math.min(innerHeight, lihat); if (h > 100) document.documentElement.style.setProperty('--tinggi', `${h}px`);
}
export function pantauTinggi() {
  ukur(); addEventListener('resize', ukur); window.visualViewport?.addEventListener('resize', ukur); addEventListener('orientationchange', () => setTimeout(ukur, 300)); document.addEventListener('fullscreenchange', () => setTimeout(ukur, 200)); document.addEventListener('focusout', () => setTimeout(ukur, 200)); addEventListener('pageshow', ukur);
}
