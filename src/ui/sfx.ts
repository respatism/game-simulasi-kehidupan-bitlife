/** Efek suara sintetis; AudioContext baru dibuat setelah sentuhan pertama. */
let ctx: AudioContext | null = null; let muted = false;
export const setMuted = (m: boolean) => { muted = m; };
function tone(f: number, at: number, dur: number, type: OscillatorType = 'triangle', vol = 0.09, to?: number) {
  const o = ctx!.createOscillator(), g = ctx!.createGain(), t = ctx!.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(ctx!.destination); o.start(t); o.stop(t + dur + 0.02);
}
// nada pelog sederhana, terinspirasi gamelan
const S = {
  tap: () => tone(520, 0, 0.05, 'sine', 0.05), age: () => { tone(294, 0, 0.35); tone(588, 0.02, 0.5, 'sine', 0.05); }, good: () => [392, 494, 587].forEach((f, i) => tone(f, i * 0.07, 0.25)),
  bad: () => { tone(233, 0, 0.3, 'triangle', 0.09, 175); tone(156, 0.12, 0.35); }, big: () => [294, 392, 494, 587, 784].forEach((f, i) => tone(f, i * 0.09, 0.5)), end: () => [440, 392, 311, 220].forEach((f, i) => tone(f, i * 0.28, 0.9, 'sine', 0.08)), neutral: () => tone(392, 0, 0.15, 'sine', 0.06),
};
export function sfx(k: keyof typeof S) {
  if (muted) return; try { ctx ??= new AudioContext(); if (ctx.state === 'suspended') void ctx.resume(); S[k](); } catch { /* audio tidak tersedia */ }
}
