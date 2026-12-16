// El aire de cada bioma, hecho a mano con WebAudio (sin archivos). Cada bioma tiene su propia capa y se funden al cruzar.
// Ruinas Hundidas: viento que entra y sale entre las piedras, un zumbido bajo como de algo enterrado que todavía respira,
// y gotas que caen en las pozas con su eco.
// Bosque de la Bruma (ciénaga): aire húmedo y quieto, ranas que croan de a ratos (más de noche y cerca del agua),
// grillos que chirrían en la oscuridad, zumbido de bichos de día y burbujas que suben del barro.
// Tierra Quemada: un retumbar hondo bajo los pies, brasas que crepitan sin parar y de vez en cuando algo que revienta.
// Cementerio de los Faroles: viento frío que silba entre las lápidas, una campana muy lejos y, de noche, un búho.
// Pradera: brisa suave en el pasto, pájaros de día y grillos de noche.
// Uso, en cada cuadro: ambienteZona(Audio, {zona: 'ruinas'|'bruma'|'quemada'|'cementerio'|'pradera'|..., aguaR: 0..1, aguaB: 0..1, noche});
// ambienteZona(Audio, 0) fuera de las Tierras.
// Encima, el cielo de cada bioma (plaza-vida.js): lluvia que cae en todo, truenos después de cada rayo y la ceniza que
// sopla en la Tierra Quemada. Y cuando algo se espanta: el aleteo de los pájaros o el chapuzón de la rana.
import {climaEn, rayoEn, oidos} from './plaza-vida.js?v=2';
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
const brasas = (c) => { // 2 s de chasquidos sueltos: chispas cortas y secas, unas más fuertes que otras
  const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let k = 0; k < 70; k++) { const i0 = Math.floor(Math.random() * (n - 400)), a = Math.random() ** 3, largo = 20 + Math.floor(Math.random() * 260); for (let i = 0; i < largo; i++) d[i0 + i] += (Math.random() * 2 - 1) * a * Math.exp(-i / (largo / 4)); }
  return b;
};
function capaSimple(c) { const sal = c.createGain(); sal.gain.value = 0; sal.connect(c.destination); return sal; }
function capaQuemada(c, rosa) {
  const sal = capaSimple(c);
  // retumbar: ruido muy grave que sube y baja, como la tierra respirando debajo de la lava
  const f1 = c.createBufferSource(); f1.buffer = rosa; f1.loop = true; f1.playbackRate.value = 0.5;
  const hondo = c.createBiquadFilter(); hondo.type = 'lowpass'; hondo.frequency.value = 95; hondo.Q.value = 2;
  const ret = c.createGain(); ret.gain.value = 0.16; const lfo = c.createOscillator(); lfo.frequency.value = 0.05; const lfoG = c.createGain(); lfoG.gain.value = 0.07; lfo.connect(lfoG).connect(ret.gain);
  f1.connect(hondo).connect(ret).connect(sal);
  // brasas que crepitan, en dos tomas a distinta velocidad para que no se note el bucle
  const crepita = c.createGain(); crepita.gain.value = 0.05; const seco = c.createBiquadFilter(); seco.type = 'highpass'; seco.frequency.value = 900; seco.connect(crepita).connect(sal);
  const chis = brasas(c);
  for (const r of [0.93, 1.21]) { const f = c.createBufferSource(); f.buffer = chis; f.loop = true; f.playbackRate.value = r; f.connect(seco); f.start(); }
  // y el aire caliente que sube: un siseo bajito
  const f2 = c.createBufferSource(); f2.buffer = rosa; f2.loop = true; f2.playbackRate.value = 1.3;
  const sis = c.createBiquadFilter(); sis.type = 'bandpass'; sis.frequency.value = 2600; sis.Q.value = 0.7; const sisG = c.createGain(); sisG.gain.value = 0.012;
  f2.connect(sis).connect(sisG).connect(sal);
  const voz = c.createGain(); voz.gain.value = 1; voz.connect(sal);
  f1.start(); f2.start(); lfo.start();
  return {sal, ret, crepita, voz, golpe: 0};
}
function capaCementerio(c, rosa) {
  const sal = capaSimple(c);
  // viento frío: ruido por un filtro estrecho que se mueve, y silba cuando pasa por las lápidas
  const f1 = c.createBufferSource(); f1.buffer = rosa; f1.loop = true;
  const silba = c.createBiquadFilter(); silba.type = 'bandpass'; silba.frequency.value = 820; silba.Q.value = 7;
  const lfo = c.createOscillator(); lfo.frequency.value = 0.045; const lfoG = c.createGain(); lfoG.gain.value = 380; lfo.connect(lfoG).connect(silba.frequency);
  const viento = c.createGain(); viento.gain.value = 0.11; const raf = c.createOscillator(); raf.frequency.value = 0.08; const rafG = c.createGain(); rafG.gain.value = 0.06; raf.connect(rafG).connect(viento.gain);
  f1.connect(silba).connect(viento).connect(sal);
  const f2 = c.createBufferSource(); f2.buffer = rosa; f2.loop = true; f2.playbackRate.value = 0.8;
  const fondo = c.createBiquadFilter(); fondo.type = 'lowpass'; fondo.frequency.value = 500; const fondoG = c.createGain(); fondoG.gain.value = 0.035;
  f2.connect(fondo).connect(fondoG).connect(sal);
  // eco largo, para que la campana y el búho suenen lejos
  const eco = c.createDelay(1.5); eco.delayTime.value = 0.42; const vuelta = c.createGain(); vuelta.gain.value = 0.42; const apaga = c.createBiquadFilter(); apaga.type = 'lowpass'; apaga.frequency.value = 1200;
  eco.connect(apaga).connect(vuelta).connect(eco); apaga.connect(sal);
  const voz = c.createGain(); voz.gain.value = 1; voz.connect(sal); voz.connect(eco);
  f1.start(); f2.start(); lfo.start(); raf.start();
  return {sal, voz, campana: 0, buho: 0};
}
function capaPradera(c, rosa) {
  const sal = capaSimple(c);
  // brisa en el pasto: ruido suave que va y viene
  const f1 = c.createBufferSource(); f1.buffer = rosa; f1.loop = true; f1.playbackRate.value = 1.1;
  const pasto = c.createBiquadFilter(); pasto.type = 'bandpass'; pasto.frequency.value = 1500; pasto.Q.value = 0.5;
  const brisa = c.createGain(); brisa.gain.value = 0.03; const raf = c.createOscillator(); raf.frequency.value = 0.07; const rafG = c.createGain(); rafG.gain.value = 0.02; raf.connect(rafG).connect(brisa.gain);
  f1.connect(pasto).connect(brisa).connect(sal);
  const voz = c.createGain(); voz.gain.value = 1; voz.connect(sal);
  f1.start(); raf.start();
  return {sal, voz, pajaro: 0, grillo: 0};
}
function estallido(c, capa, fuerza) { // una brasa que revienta: un golpe seco con un poquito de chispa detrás
  const t = c.currentTime + 0.01, n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * 0.25, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * (i < 300 ? 0.004 : 0.04)));
  n.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700 + Math.random() * 1500; f.Q.value = 1.2;
  const g = c.createGain(); g.gain.value = 0.18 * fuerza; n.connect(f).connect(g).connect(paneo(c, capa.voz)); n.start(t);
}
function retumbo(c, capa) { // de vez en cuando el suelo gruñe más fuerte
  const t = c.currentTime + 0.02, o = c.createOscillator(), g = c.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(48, t); o.frequency.exponentialRampToValueAtTime(30, t + 2.4);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
  o.connect(g).connect(capa.voz); o.start(t); o.stop(t + 2.7);
}
function campana(c, capa) { // una campana muy lejana: parciales que no afinan del todo, larga y apagada
  const t = c.currentTime + 0.02, base = 196 + Math.random() * 40, sal = paneo(c, capa.voz);
  for (const [r, v, d] of [[0.5, 0.5, 5], [1, 1, 4], [1.19, 0.5, 3], [1.5, 0.35, 2.5], [2, 0.3, 2], [2.74, 0.15, 1.2]]) {
    const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = base * r;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03 * v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(sal); o.start(t); o.stop(t + d + 0.05);
  }
}
function buho(c, capa) { // "uu... u-uu": tres notas graves y redondas que caen un poco
  const t0 = c.currentTime + 0.02, f = 330 + Math.random() * 60, sal = paneo(c, capa.voz);
  for (const [dt, dur, k] of [[0, 0.42, 1], [0.75, 0.16, 0.9], [0.98, 0.5, 0.95]]) {
    const a = t0 + dt, o = c.createOscillator(), g = c.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(f * k, a); o.frequency.linearRampToValueAtTime(f * k * 0.92, a + dur);
    g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(0.05, a + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, a + dur);
    o.connect(g).connect(sal); o.start(a); o.stop(a + dur + 0.05);
  }
}
function pajaro(c, capa) { // un pajarito: 2 a 6 notas agudas que suben y bajan rápido
  const t0 = c.currentTime + 0.02, base = 2400 + Math.random() * 1600, n = 2 + Math.floor(Math.random() * 5), sal = paneo(c, capa.voz), sube = Math.random() < 0.5;
  for (let i = 0; i < n; i++) {
    const a = t0 + i * (0.09 + Math.random() * 0.05), o = c.createOscillator(), g = c.createGain(), f = base * (1 + (Math.random() - 0.5) * 0.25);
    o.type = 'sine'; o.frequency.setValueAtTime(sube ? f * 0.8 : f * 1.2, a); o.frequency.exponentialRampToValueAtTime(sube ? f * 1.25 : f * 0.75, a + 0.06);
    g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(0.022, a + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, a + 0.07);
    o.connect(g).connect(sal); o.start(a); o.stop(a + 0.08);
  }
}
function capaLluvia(c, rosa) {
  const sal = c.createGain(); sal.gain.value = 0; sal.connect(c.destination);
  // el siseo de la lluvia sobre el pasto: ruido agudo, sin graves
  const fino = c.createBufferSource(); fino.buffer = rosa; fino.loop = true; fino.playbackRate.value = 1.3;
  const sinGraves = c.createBiquadFilter(); sinGraves.type = 'highpass'; sinGraves.frequency.value = 900;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000;
  const g = c.createGain(); g.gain.value = 0.07; fino.connect(sinGraves).connect(lp).connect(g).connect(sal);
  // y el golpeteo grueso de las gotas grandes, abajo
  const grueso = c.createBufferSource(); grueso.buffer = rosa; grueso.loop = true; grueso.playbackRate.value = 0.6;
  const opaco = c.createBiquadFilter(); opaco.type = 'lowpass'; opaco.frequency.value = 420; const g2 = c.createGain(); g2.gain.value = 0.05;
  grueso.connect(opaco).connect(g2).connect(sal);
  const voz = c.createGain(); voz.gain.value = 1; voz.connect(c.destination); // truenos, alas y chapuzones (no siguen al nivel de la lluvia)
  fino.start(); grueso.start();
  return {sal, lp, voz, rayo: 0, tipo: null};
}
function trueno(c, capa, fuerza) { // un retumbo largo que se va apagando hacia lo grave
  const t = c.currentTime + 0.02, n = Math.floor(c.sampleRate * 3), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2) * (0.6 + 0.4 * Math.sin(i / c.sampleRate * 7));
  const s = c.createBufferSource(); s.buffer = b; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(80, t + 2.6);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32 * fuerza, t + 0.07); g.gain.exponentialRampToValueAtTime(0.0001, t + 3);
  s.connect(lp).connect(g).connect(capa.voz); s.start(t); s.stop(t + 3.05);
}
function aleteo(c, capa, rosa, n, grande) { // las alas de una bandada que sale de golpe
  for (let i = 0; i < n; i++) {
    const t = c.currentTime + 0.02 + i * 0.045 + Math.random() * 0.03, s = c.createBufferSource(); s.buffer = rosa; s.playbackRate.value = grande ? 0.8 : 1.4;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = grande ? 900 : 1700; bp.Q.value = 0.9;
    const g = c.createGain(); g.gain.setValueAtTime(0, t);
    for (let k = 0; k < 6; k++) { const a = t + k * (grande ? 0.07 : 0.045); g.gain.linearRampToValueAtTime(0.05 * (1 - k / 7), a + 0.012); g.gain.linearRampToValueAtTime(0.004, a + (grande ? 0.055 : 0.035)); }
    g.gain.linearRampToValueAtTime(0, t + 0.5);
    s.connect(bp).connect(g).connect(paneo(c, capa.voz)); s.start(t, Math.random() * 2); s.stop(t + 0.55);
  }
}
function chapuzon(c, capa) { // la rana cae al agua: un plop que baja y unas gotitas
  const t = c.currentTime + 0.3, o = c.createOscillator(), g = c.createGain(); o.type = 'sine';
  o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(150, t + 0.09);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  o.connect(g).connect(paneo(c, capa.voz)); o.start(t); o.stop(t + 0.18);
}
function hojita(c, capa) { // un secreto encontrado: tres notitas que suben y un brillo al final
  const t = c.currentTime + 0.05, sal = paneo(c, capa.voz);
  [1318.5, 1661.2, 1975.5, 2637].forEach((f, i) => {
    const o = c.createOscillator(), g = c.createGain(), a = t + i * 0.075; o.type = i === 3 ? 'sine' : 'triangle'; o.frequency.setValueAtTime(f, a);
    g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(i === 3 ? 0.025 : 0.05, a + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, a + (i === 3 ? 0.5 : 0.22));
    o.connect(g).connect(sal); o.start(a); o.stop(a + 0.55);
  });
}
function seta(c, capa) { // la seta se mete en la tierra: un pup bajito
  const t = c.currentTime + 0.02, o = c.createOscillator(), g = c.createGain(); o.type = 'sine';
  o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(170, t + 0.07);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.04, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
  o.connect(g).connect(paneo(c, capa.voz)); o.start(t); o.stop(t + 0.12);
}
// el Árbol Viejo: cada hojita que le llega suena como una gota de madera; cuando el árbol cambia, un acorde que se abre
const PENTA = [523.3, 587.3, 659.3, 784, 880, 1046.5];
let notaOfrenda = 0;
function ofrenda(c, capa) {
  if (c.currentTime - (ofrenda.ult || 0) > 1.2) notaOfrenda = 0; // cada tanda empieza abajo y va subiendo
  ofrenda.ult = c.currentTime;
  const t = c.currentTime + 0.01, f = PENTA[notaOfrenda++ % PENTA.length], o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), sal = paneo(c, capa.voz);
  o.type = 'sine'; o.frequency.setValueAtTime(f, t); o2.type = 'triangle'; o2.frequency.setValueAtTime(f * 2, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.04, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
  const g2 = c.createGain(); g2.gain.value = 0.25; o.connect(g); o2.connect(g2).connect(g); g.connect(sal); o.start(t); o2.start(t); o.stop(t + 0.4); o2.stop(t + 0.4);
}
function crece(c, capa) {
  const t = c.currentTime + 0.02;
  [392, 523.3, 659.3, 784, 1046.5].forEach((f, i) => {
    const a = t + i * 0.11, o = c.createOscillator(), g = c.createGain(); o.type = i === 4 ? 'triangle' : 'sine'; o.frequency.setValueAtTime(f, a);
    g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(i === 4 ? 0.02 : 0.035, a + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, a + 2.2);
    o.connect(g).connect(capa.voz); o.start(a); o.stop(a + 2.3);
  });
}
// cerca de un secreto: un roce de hojas, bajito y de un lado
function susurro(c, capa, rosa) {
  const t = c.currentTime + 0.02, s = c.createBufferSource(); s.buffer = rosa; s.playbackRate.value = 1.2;
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 0.7;
  const g = c.createGain(); g.gain.setValueAtTime(0, t);
  for (let k = 0; k < 4; k++) { const a = t + k * 0.14 + Math.random() * 0.04; g.gain.linearRampToValueAtTime(0.035 * (1 - k / 6), a + 0.05); g.gain.linearRampToValueAtTime(0.006, a + 0.12); }
  g.gain.linearRampToValueAtTime(0, t + 0.75);
  s.connect(bp).connect(g).connect(paneo(c, capa.voz)); s.start(t, Math.random() * 2); s.stop(t + 0.8);
}
function despertar() {
  removeEventListener('pointerdown', despertar); removeEventListener('keydown', despertar);
  setTimeout(() => { try { ctx = AU?.ctx || ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume?.(); const rosa = ruido(ctx); red = {ruinas: capaRuinas(ctx, rosa), cienaga: capaCienaga(ctx, rosa), quemada: capaQuemada(ctx, rosa), cementerio: capaCementerio(ctx, rosa), pradera: capaPradera(ctx, rosa), lluvia: capaLluvia(ctx, rosa), rosa}; } catch { ctx = null; } }, 0);
}
const nivel = (capa, meta, c) => { const m = Math.round(meta * 20) / 20; if (m !== capa.m) { capa.sal.gain.setTargetAtTime(m * 0.9, c.currentTime, m > (capa.m || 0) ? 1.4 : 0.8); capa.m = m; } return m; }; // solo se agenda cuando cambia
export function ambienteZona(Audio, z) {
  AU = Audio;
  if (!quiere) { quiere = true; addEventListener('pointerdown', despertar); addEventListener('keydown', despertar); }
  if (!ctx || !red) return;
  const activo = !Audio?.ctx || Audio.sfxOn !== false, {zona = '', aguaR = 0, aguaB = 0, noche = false} = activo && z ? z : {}; // si apagaste los sonidos, esto también calla
  const R = red.ruinas, C = red.cienaga, Q = red.quemada, M = red.cementerio, P = red.pradera, ahora = ctx.currentTime;
  const mR = nivel(R, zona === 'ruinas' ? 1 : 0, ctx), mC = nivel(C, zona === 'bruma' ? 1 : 0, ctx), mQ = nivel(Q, zona === 'quemada' ? 1 : 0, ctx), mM = nivel(M, zona === 'cementerio' ? 1 : 0, ctx), mP = nivel(P, zona === 'pradera' ? 0.8 : 0, ctx);
  if (noche !== red.noche) { R.zumbido.gain.setTargetAtTime(noche ? 0.045 : 0.03, ahora, 2); C.bichos.gain.setTargetAtTime(noche ? 0.003 : 0.012, ahora, 3); Q.crepita.gain.setTargetAtTime(noche ? 0.07 : 0.05, ahora, 2); red.noche = noche; }
  if (mQ >= 0.05) {
    if (ahora > Q.golpe) { if (Q.golpe) { if (Math.random() < 0.22) retumbo(ctx, Q); else estallido(ctx, Q, 0.5 + Math.random() * 0.5); } Q.golpe = ahora + 1.4 + Math.random() * 4; }
  }
  if (mM >= 0.05) {
    if (ahora > M.campana) { if (M.campana) campana(ctx, M); M.campana = ahora + 22 + Math.random() * 26; }
    if (noche && ahora > M.buho) { if (M.buho) buho(ctx, M); M.buho = ahora + 9 + Math.random() * 14; }
  }
  // el cielo de donde estás: lluvia, llovizna, tormenta o ceniza
  const L = red.lluvia, cielo = zona ? climaEn(Date.now(), zona) : {k: null, f: 0}, moja = cielo.k === 'lluvia' || cielo.k === 'tormenta' ? cielo.f : cielo.k === 'llovizna' ? cielo.f * 0.5 : 0;
  nivel(L, cielo.k === 'tormenta' ? cielo.f : cielo.k === 'lluvia' ? cielo.f * 0.85 : cielo.k === 'llovizna' ? cielo.f * 0.45 : cielo.k === 'ceniza' ? cielo.f * 0.3 : 0, ctx);
  if (cielo.k !== L.tipo) { L.lp.frequency.setTargetAtTime(cielo.k === 'ceniza' ? 650 : cielo.k === 'llovizna' ? 4000 : 7000, ahora, 0.5); L.tipo = cielo.k; } // la ceniza es un soplido opaco
  const rayo = cielo.k === 'tormenta' ? rayoEn(Date.now()) : 0;
  if (rayo > 0 && !L.rayo) setTimeout(() => red && trueno(ctx, L, 0.5 + cielo.f * 0.5), 600 + Math.random() * 1300); // primero el destello, después el trueno
  L.rayo = rayo;
  if (!red.oye) { red.oye = (k) => { if (!red || !ctx || (AU?.ctx && AU.sfxOn === false)) return; if (k === 'rana') chapuzon(ctx, L); else if (k === 'hojita') hojita(ctx, L); else if (k === 'seta') seta(ctx, L); else if (k === 'ofrenda') ofrenda(ctx, L); else if (k === 'crece') crece(ctx, L); else if (k === 'susurro') susurro(ctx, L, red.rosa); else if (k !== 'conejo' && k !== 'lagartija') aleteo(ctx, L, red.rosa, k === 'cuervos' ? 2 : 4, k === 'cuervos' || k === 'palomas'); }; oidos.add(red.oye); }
  if (mP >= 0.05) {
    if (!noche && moja < 0.4 && ahora > P.pajaro) { if (P.pajaro) { pajaro(ctx, P); if (Math.random() < 0.35) setTimeout(() => red && pajaro(ctx, P), 400 + Math.random() * 900); } P.pajaro = ahora + 2.5 + Math.random() * 6; }
    if (noche && ahora > P.grillo) { if (P.grillo) grillo(ctx, P, 0.5 + Math.random() * 0.4); P.grillo = ahora + 0.6 + Math.random() * 1.6; }
  }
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
