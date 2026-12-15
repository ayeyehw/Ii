// El aire de cada bioma, hecho a mano con WebAudio (sin archivos). Cada bioma tiene su propia capa y se funden al cruzar.
// Ruinas Hundidas: viento que entra y sale entre las piedras, un zumbido bajo como de algo enterrado que todavía respira,
// y gotas que caen en las pozas con su eco.
// Bosque de la Bruma (ciénaga): aire húmedo y quieto, ranas que croan de a ratos (más de noche y cerca del agua),
// grillos que chirrían en la oscuridad, zumbido de bichos de día y burbujas que suben del barro.
// Uso, en cada cuadro: ambienteZona(Audio, {ruinas: 0..1, bruma: 0..1, aguaR: 0..1, aguaB: 0..1, noche}); ambienteZona(Audio, 0) fuera.
let ctx = null, red = null, quiere = false, AU = null;
const ruido = (c) => { // ruido rosado de 3 s, en bucle
  const n = c.sampleRate * 3, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048; d[i] = (b0 + b1 + b2 + w * 0.02) * 0.9; }
  return b;
};
const paneo = (c, destino) => { if (!c.createStereoPanner) return destino; const p = c.createStereoPanner(); p.pan.value = Math.random() * 1.6 - 0.8; p.connect(destino); return p; };
function capaRuinas(c, rosa) {
  const sal = c.createGain(); sal.gain.value = 0; sal.connect(c.destination);
  // viento: ruido por un filtro que se mueve lento (la ráfaga sube y baja sola)
  const fuente = c.createBufferSource(); fuente.buffer = rosa; fuente.loop = true;
  const banda = c.createBiquadFilter(); banda.type = 'bandpass'; banda.frequency.value = 520; banda.Q.value = 0.8;
  const lfo = c.createOscillator(); lfo.frequency.value = 0.06; const lfoG = c.createGain(); lfoG.gain.value = 260; lfo.connect(lfoG).connect(banda.frequency);
  const rafaga = c.createOscillator(); rafaga.frequency.value = 0.11; const rafG = c.createGain(); rafG.gain.value = 0.025;
  const viento = c.createGain(); viento.gain.value = 0.045; rafaga.connect(rafG).connect(viento.gain);
  fuente.connect(banda).connect(viento).connect(sal);
  // zumbido: dos notas graves que laten entre sí y una quinta muy bajita arriba (los ojos de la torre)
  const zumbido = c.createGain(); zumbido.gain.value = 0.03; const grave = c.createBiquadFilter(); grave.type = 'lowpass'; grave.frequency.value = 320;
  for (const [f, v] of [[55, 1], [55.6, 0.8], [82.4, 0.5], [329.6, 0.05]]) { const o = c.createOscillator(); o.type = f < 100 ? 'triangle' : 'sine'; o.frequency.value = f; const g = c.createGain(); g.gain.value = v; o.connect(g).connect(f < 100 ? grave : zumbido); o.start(); }
  grave.connect(zumbido).connect(sal);
  // gotas: van a un eco corto, como dentro de una cisterna
  const eco = c.createDelay(1); eco.delayTime.value = 0.27; const vuelta = c.createGain(); vuelta.gain.value = 0.38; const apaga = c.createBiquadFilter(); apaga.type = 'lowpass'; apaga.frequency.value = 1800;
  eco.connect(apaga).connect(vuelta).connect(eco); const gotas = c.createGain(); gotas.gain.value = 1; gotas.connect(sal); gotas.connect(eco); apaga.connect(sal);
  fuente.start(); lfo.start(); rafaga.start();
  return {sal, gotas, zumbido, prox: 0};
}
function capaCienaga(c, rosa) {
  const sal = c.createGain(); sal.gain.value = 0; sal.connect(c.destination);
  // aire húmedo: ruido muy bajo y opaco, casi quieto
  const fuente = c.createBufferSource(); fuente.buffer = rosa; fuente.loop = true; fuente.playbackRate.value = 0.7;
  const opaco = c.createBiquadFilter(); opaco.type = 'lowpass'; opaco.frequency.value = 380; const aire = c.createGain(); aire.gain.value = 0.05;
  fuente.connect(opaco).connect(aire).connect(sal);
  // de día, el zumbido de los bichos: ruido agudo que pulsa lento
  const fuente2 = c.createBufferSource(); fuente2.buffer = rosa; fuente2.loop = true; fuente2.playbackRate.value = 1.6;
  const agudo = c.createBiquadFilter(); agudo.type = 'bandpass'; agudo.frequency.value = 5200; agudo.Q.value = 3;
  const bichos = c.createGain(); bichos.gain.value = 0.012; const pul = c.createOscillator(); pul.frequency.value = 0.17; const pulG = c.createGain(); pulG.gain.value = 0.008; pul.connect(pulG).connect(bichos.gain);
  fuente2.connect(agudo).connect(bichos).connect(sal);
  // un poco de reverberación corta para que las ranas suenen lejos entre los árboles
  const eco = c.createDelay(1); eco.delayTime.value = 0.19; const vuelta = c.createGain(); vuelta.gain.value = 0.3; const apaga = c.createBiquadFilter(); apaga.type = 'lowpass'; apaga.frequency.value = 1400;
  eco.connect(apaga).connect(vuelta).connect(eco); apaga.connect(sal);
  const voz = c.createGain(); voz.gain.value = 1; voz.connect(sal); voz.connect(eco);
  fuente.start(); fuente2.start(); pul.start();
  return {sal, bichos, voz, rana: 0, grillo: 0, burbuja: 0};
}
function gota(c, capa, fuerza) {
  const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
  const f = 1300 + Math.random() * 1100; o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.42, t + 0.07);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05 * fuerza, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
  o.connect(g).connect(paneo(c, capa.gotas)); o.start(t); o.stop(t + 0.16);
}
function rana(c, capa, fuerza) { // un croar: 3 a 6 pulsos ásperos y graves, a veces dos ranas que se contestan
  const t0 = c.currentTime + 0.02, base = 95 + Math.random() * 70, n = 3 + Math.floor(Math.random() * 4), rit = 0.045 + Math.random() * 0.03, sal = paneo(c, capa.voz);
  const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(base, t0); o.frequency.linearRampToValueAtTime(base * 0.86, t0 + n * rit);
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520 + Math.random() * 300; f.Q.value = 4;
  const g = c.createGain(); g.gain.setValueAtTime(0, t0);
  for (let i = 0; i < n; i++) { const a = t0 + i * rit; g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(0.11 * fuerza, a + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, a + rit * 0.85); }
  o.connect(f).connect(g).connect(sal); o.start(t0); o.stop(t0 + n * rit + 0.05);
}
function grillo(c, capa, fuerza) { // un chirrido: una nota muy aguda que tiembla rápido, en dos o tres tandas
  const t0 = c.currentTime + 0.02, fq = 3900 + Math.random() * 900, tandas = 2 + Math.floor(Math.random() * 2), sal = paneo(c, capa.voz);
  for (let k = 0; k < tandas; k++) {
    const a = t0 + k * 0.32, o = c.createOscillator(), g = c.createGain(), tr = c.createOscillator(), trG = c.createGain();
    o.type = 'sine'; o.frequency.value = fq; tr.type = 'square'; tr.frequency.value = 42; trG.gain.value = 0.5;
    const amp = c.createGain(); amp.gain.value = 0.5; tr.connect(trG).connect(amp.gain);
    g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(0.022 * fuerza, a + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, a + 0.17);
    o.connect(amp).connect(g).connect(sal); o.start(a); tr.start(a); o.stop(a + 0.2); tr.stop(a + 0.2);
  }
}
function burbuja(c, capa, fuerza) { // una burbuja que sube del barro y revienta
  const t = c.currentTime + 0.01, o = c.createOscillator(), g = c.createGain(), f = 240 + Math.random() * 160;
  o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.6, t + 0.06);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06 * fuerza, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  o.connect(g).connect(paneo(c, capa.voz)); o.start(t); o.stop(t + 0.1);
}
function despertar() {
  removeEventListener('pointerdown', despertar); removeEventListener('keydown', despertar);
  setTimeout(() => { try { ctx = AU?.ctx || ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume?.(); const rosa = ruido(ctx); red = {ruinas: capaRuinas(ctx, rosa), cienaga: capaCienaga(ctx, rosa)}; } catch { ctx = null; } }, 0);
}
const nivel = (capa, meta, c) => { const m = Math.round(meta * 20) / 20; if (m !== capa.m) { capa.sal.gain.setTargetAtTime(m * 0.9, c.currentTime, m > (capa.m || 0) ? 1.4 : 0.8); capa.m = m; } return m; }; // solo se agenda cuando cambia
export function ambienteZona(Audio, z) {
  AU = Audio;
  if (!quiere) { quiere = true; addEventListener('pointerdown', despertar); addEventListener('keydown', despertar); }
  if (!ctx || !red) return;
  const activo = !Audio?.ctx || Audio.sfxOn !== false, {ruinas = 0, bruma = 0, aguaR = 0, aguaB = 0, noche = false} = activo && z ? z : {}; // si apagaste los sonidos, esto también calla
  const R = red.ruinas, C = red.cienaga, ahora = ctx.currentTime;
  const mR = nivel(R, ruinas, ctx), mC = nivel(C, bruma, ctx);
  if (noche !== red.noche) { R.zumbido.gain.setTargetAtTime(noche ? 0.045 : 0.03, ahora, 2); C.bichos.gain.setTargetAtTime(noche ? 0.003 : 0.012, ahora, 3); red.noche = noche; }
  if (mR >= 0.05 && ahora > R.prox) { // cerca del agua gotea más seguido y más fuerte
    if (R.prox) gota(ctx, R, 0.5 + aguaR * 0.5);
    R.prox = ahora + (aguaR > 0.3 ? 0.9 : 2.2) + Math.random() * (aguaR > 0.3 ? 1.6 : 3.5);
  }
  if (mC < 0.05) return;
  if (ahora > C.rana) { // de noche y cerca de las charcas croan más
    if (C.rana) { rana(ctx, C, 0.5 + aguaB * 0.5); if (Math.random() < (noche ? 0.45 : 0.2)) setTimeout(() => red && rana(ctx, C, 0.35 + aguaB * 0.3), 300 + Math.random() * 500); }
    C.rana = ahora + (noche ? 1.6 : 4) + Math.random() * (noche ? 3 : 7) - aguaB * 1.2;
  }
  if (noche && ahora > C.grillo) { if (C.grillo) grillo(ctx, C, 0.7 + Math.random() * 0.3); C.grillo = ahora + 0.8 + Math.random() * 2.2; }
  if (aguaB > 0.25 && ahora > C.burbuja) { if (C.burbuja) burbuja(ctx, C, aguaB); C.burbuja = ahora + 1.5 + Math.random() * 4; }
}
