// Sonidos de la casa hechos al vuelo con Web Audio (sin archivos). Sin voz grabada: solo los
// sonidos del globo (abrir, pasar de página, cerrar, elegir) y un balbuceo por letra al estilo de Animal Crossing: cada
// letra es una sílaba cortita cantada con la forma de su vocal (formantes), a la altura de la voz de quien habla.
// El navegador solo deja sonar después del primer toque o tecla: hasta entonces todo queda en silencio.
let ctx = null, sal = null;
// salida: todo pasa por un compresor suave y después se sube (el balbuceo queda cerca de -7 dBFS y el globo bajo él)
function cadena(c) {
  const g = c.createGain(); g.gain.value = 0.9;
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
  const vol = c.createGain(); vol.gain.value = 2.2;
  g.connect(comp); comp.connect(vol); vol.connect(c.destination);
  return g;
}
function asegurar() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    try { ctx = new AC(); } catch { return null; }
    sal = cadena(ctx);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
for (const ev of ['pointerdown', 'keydown', 'touchstart']) addEventListener(ev, asegurar, {capture: true, passive: true});
// reloj: en un ensayo (audio sin parlantes) cada sonido se agenda en un momento dado en vez de "ahora"
let reloj = null;
const ahora = () => reloj ?? ctx.currentTime;
// los efectos se apagan con el mismo ajuste de la plaza (plaza-audio.js): 'pz-sfx' = '0'
const callado = () => { try { return localStorage.getItem('pz-sfx') === '0'; } catch { return false; } };
const listo = () => reloj !== null || (!!ctx && ctx.state === 'running' && !callado());
const semi = (f, s) => f * Math.pow(2, s / 12);

function tono({tipo = 'sine', f0, f1 = f0, dur = 0.05, vol = 0.08, ataque = 0.003, en = 0}) {
  if (!listo()) return;
  const t = ahora() + en, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.value = 0.0001; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(sal); o.start(t); o.stop(t + dur + 0.02);
}
// (el volumen de cada nodo nace en silencio: su valor por defecto es 1 y, con el arranque entre dos muestras, una
// muestra de ruido se colaba a todo volumen justo antes de la primera automatización)
// ruido blanco filtrado (2 s en bucle; un mismo AudioBuffer sirve en cualquier contexto, también en el ensayo)
let blanco = null;
// sostener (0..1): parte de la duración en que el volumen se queda arriba antes de apagarse (los soplidos largos)
function ruidoEn(t, {tipo = 'lowpass', f0 = 1000, f1 = f0, q = 0.7, dur = 0.1, vol = 0.05, ataque = 0.004, sostener = 0}) {
  if (!blanco) { const n = 44100 * 2; blanco = ctx.createBuffer(1, n, 44100); const d = blanco.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = blanco; s.loop = true;
  fl.type = tipo; fl.Q.value = q;
  fl.frequency.setValueAtTime(f0, t); if (f1 !== f0) fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.value = 0.0001; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque);
  if (sostener > 0) g.gain.setValueAtTime(vol, t + Math.max(ataque, dur * sostener));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(sal); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.02);
}
function ruido(o) { if (listo()) ruidoEn(ahora() + (o.en || 0), o); }
function soplo(t, dur, f, vol) { ruidoEn(t, {tipo: 'highpass', f0: f, dur, vol, ataque: 0.001}); }
// campanita: seno con su octava apagada; la caída exponencial de tono() le da la cola de campana
function campana(f, en = 0, vol = 0.04, dur = 0.35) {
  tono({tipo: 'sine', f0: f, dur, vol, ataque: 0.004, en});
  tono({tipo: 'sine', f0: f * 2, dur: dur * 0.5, vol: vol * 0.3, ataque: 0.004, en});
}
// "quedó": el mismo par de campanitas cierra el cambio de pared y el de piso
const quedo = (en) => { campana(1568, en, 0.05, 0.4); campana(2093, en + 0.07, 0.045, 0.45); };
// escala pentatónica (semitonos desde Do5) para los anillos del piso: suena a arpa, nunca desafina
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26];

// ---------------------------------------------------------------- el balbuceo
// Formantes de cada vocal (F1, F2, F3 en Hz), subidos un poco para que suene de dibujo animado.
const FORMANTES = {a: [800, 1250, 2600], e: [480, 1950, 2650], i: [310, 2350, 3050], o: [520, 900, 2500], u: [360, 780, 2350], schwa: [520, 1450, 2500], nasal: [280, 1050, 2400]};
const VOCAL = {a: 'a', á: 'a', e: 'e', é: 'e', i: 'i', í: 'i', y: 'i', o: 'o', ó: 'o', u: 'u', ú: 'u', ü: 'u'};
const NASAL = new Set(['m', 'n', 'ñ', 'l', 'r']), SOPLO = new Set(['s', 'z', 'c', 'f', 'j', 'x', 'h']);
// altura de cada vocal dentro de la frase (semitonos): la a abre, la i sube, la u baja
const ALTURA = {a: 0, e: 2, i: 4, o: -1, u: -3, schwa: 1, nasal: -2};

function silaba(letra, f0, vol, brillo, t = ahora() + 0.005) {
  const l = letra.toLowerCase();
  const clase = VOCAL[l] || (NASAL.has(l) ? 'nasal' : 'schwa');
  const dur = VOCAL[l] ? 0.075 : 0.05;
  const f = semi(f0, ALTURA[clase] + (Math.random() - 0.5) * 1.6);
  const o = ctx.createOscillator(), env = ctx.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(f * 1.05, t); o.frequency.exponentialRampToValueAtTime(f * 0.95, t + dur);
  env.gain.value = 0.0001; env.gain.setValueAtTime(0.0001, t); env.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  env.gain.setValueAtTime(vol, t + dur * 0.55); env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const [F1, F2, F3] = FORMANTES[clase].map((x) => x * brillo);
  for (const [F, q, a] of [[F1, 6, 1.0], [F2, 9, 0.55], [F3, 12, 0.22]]) {
    const bp = ctx.createBiquadFilter(), ga = ctx.createGain();
    bp.type = 'bandpass'; bp.frequency.value = F; bp.Q.value = q; ga.gain.value = a;
    o.connect(bp); bp.connect(ga); ga.connect(env);
  }
  env.connect(sal); o.start(t); o.stop(t + dur + 0.02);
  if (SOPLO.has(l)) soplo(t, 0.035, 4200, vol * 0.18);
}

let ultimo = 0;
export const SONIDO = {
  // una letra del texto; voz = {tono (Hz), brillo (multiplica los formantes), vol}
  letra(ch, voz = {}) {
    if (!listo() || !/[a-záéíóúñüy]/i.test(ch)) return;
    const t = ahora(); if (t - ultimo < 0.028) return;   // al mostrar todo de golpe no se amontonan
    ultimo = t;
    silaba(ch, voz.tono || 230, voz.vol || 0.5, voz.brillo || 1.15);
  },
  // sonidos del globo
  abre() { tono({tipo: 'sine', f0: 500, f1: 980, dur: 0.09, vol: 0.13}); tono({tipo: 'triangle', f0: 990, f1: 1320, dur: 0.06, vol: 0.05, en: 0.06}); },
  pagina() { tono({tipo: 'sine', f0: 880, f1: 1180, dur: 0.05, vol: 0.08}); },
  cierra() { tono({tipo: 'sine', f0: 900, f1: 430, dur: 0.09, vol: 0.1}); },
  mover() { tono({tipo: 'sine', f0: 1320, f1: 1250, dur: 0.035, vol: 0.06}); },
  elegir() { tono({tipo: 'sine', f0: 990, f1: 990, dur: 0.04, vol: 0.07}); tono({tipo: 'sine', f0: 1480, f1: 1480, dur: 0.07, vol: 0.07, en: 0.045}); },
  asoma() { tono({tipo: 'sine', f0: 620, f1: 1240, dur: 0.07, vol: 0.1}); },
  // toque suave de los botones de la pantalla
  toque() { tono({tipo: 'sine', f0: 640, f1: 1050, dur: 0.05, vol: 0.075}); tono({tipo: 'triangle', f0: 1300, f1: 1600, dur: 0.03, vol: 0.025, en: 0.012}); },
  // ---- decorar
  // tomar un mueble: sube con un soplido de aire y un brillito
  toma() {
    tono({tipo: 'sine', f0: 330, f1: 880, dur: 0.11, vol: 0.11});
    ruido({tipo: 'bandpass', f0: 800, f1: 2400, q: 1, dur: 0.1, vol: 0.025, ataque: 0.02});
    tono({tipo: 'triangle', f0: 1760, dur: 0.05, vol: 0.03, en: 0.07});
  },
  // el mueble toca el piso: golpe sordo + madera + polvo, y un rebote suave con el jiggle. Las alfombras caen blandas.
  pon(alf) {
    if (alf) {
      ruido({tipo: 'lowpass', f0: 900, f1: 300, dur: 0.22, vol: 0.11, ataque: 0.01});
      tono({tipo: 'sine', f0: 210, f1: 120, dur: 0.11, vol: 0.07});
      return;
    }
    tono({tipo: 'sine', f0: 160, f1: 62, dur: 0.16, vol: 0.15, ataque: 0.002});
    tono({tipo: 'triangle', f0: 440, f1: 300, dur: 0.05, vol: 0.07, ataque: 0.001});
    ruido({tipo: 'lowpass', f0: 1100, f1: 400, dur: 0.2, vol: 0.05, ataque: 0.003});
    tono({tipo: 'sine', f0: 520, f1: 640, dur: 0.06, vol: 0.022, en: 0.12});
  },
  // girar: un swish que sube y un clic al llegar
  gira() {
    ruido({tipo: 'bandpass', f0: 1200, f1: 3200, q: 1.2, dur: 0.11, vol: 0.085, ataque: 0.02});
    tono({tipo: 'sine', f0: 1100, f1: 1180, dur: 0.025, vol: 0.065, en: 0.085});
  },
  // guardar en la mochila: se encoge, cierre y cae adentro
  guarda() {
    tono({tipo: 'sine', f0: 1300, f1: 520, dur: 0.13, vol: 0.1});
    ruido({tipo: 'bandpass', f0: 3200, f1: 1600, q: 2, dur: 0.09, vol: 0.03, en: 0.02});
    tono({tipo: 'triangle', f0: 784, dur: 0.09, vol: 0.05, en: 0.13});
  },
  // no cabe ahí: dos notas que bajan, suaves (nada de chicharra)
  no() { tono({tipo: 'triangle', f0: 330, dur: 0.07, vol: 0.1}); tono({tipo: 'triangle', f0: 262, dur: 0.1, vol: 0.1, en: 0.09}); },
  // el papel nuevo baja por la pared (0,95 s): el rollo, crujidos sueltos y las campanitas al terminar
  papel() {
    ruido({tipo: 'bandpass', f0: 2600, f1: 700, q: 1.6, dur: 0.95, vol: 0.05, ataque: 0.08, sostener: 0.75});
    for (let k = 0; k < 16; k++) {
      ruido({tipo: 'bandpass', f0: 1800 + Math.random() * 3000, q: 3, dur: 0.02 + Math.random() * 0.025, vol: 0.04 + Math.random() * 0.03, ataque: 0.001, en: 0.04 + Math.random() * 0.85});
    }
    quedo(0.9);
  },
  // cada anillo de baldosas que aparece: una nota de la escala que sube y un clic; el último cierra con las campanitas
  baldosa(anillo, R) {
    tono({tipo: 'triangle', f0: semi(523.25, PENTA[Math.min(anillo, PENTA.length - 1)]), dur: 0.09, vol: 0.05, ataque: 0.002});
    ruido({tipo: 'highpass', f0: 2500, dur: 0.018, vol: 0.02, ataque: 0.001});
    if (anillo === R) quedo(0.06);
  },
  // comprar en la tienda: monedas que caen (tres campanitas que suben, un roce metálico) y una nota que cierra
  compra() {
    ruido({tipo: 'highpass', f0: 5200, dur: 0.04, vol: 0.025, ataque: 0.001});
    for (const [f, en] of [[1976, 0.01], [2637, 0.07], [3136, 0.13]]) campana(f, en, 0.045, 0.32);
    ruido({tipo: 'bandpass', f0: 4200, q: 5, dur: 0.14, vol: 0.018, en: 0.06});
    tono({tipo: 'triangle', f0: 523.25, f1: 784, dur: 0.14, vol: 0.05, en: 0.2});
  },
  // el interruptor de una lámpara: un clic seco y una nota que sube al prender y baja al apagar
  clic(on) {
    ruido({tipo: 'highpass', f0: 2800, dur: 0.018, vol: 0.05, ataque: 0.001});
    tono({tipo: 'sine', f0: on ? 660 : 880, f1: on ? 990 : 590, dur: 0.07, vol: 0.06, en: 0.015});
  },
  // ronroneo: ruido grave que late ~23 veces por segundo, en dos respiraciones
  ronroneo() {
    if (!listo()) return;
    if (!blanco) { const n = 44100 * 2; blanco = ctx.createBuffer(1, n, 44100); const d = blanco.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
    const t = ahora(), s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), am = ctx.createGain(), g = ctx.createGain(), lfo = ctx.createOscillator(), prof = ctx.createGain();
    s.buffer = blanco; s.loop = true; fl.type = 'lowpass'; fl.frequency.value = 320; fl.Q.value = 3;
    lfo.frequency.value = 23; prof.gain.value = 0.5; am.gain.value = 0.5; lfo.connect(prof); prof.connect(am.gain);
    g.gain.value = 0.0001; g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.3, t + 0.3); g.gain.exponentialRampToValueAtTime(0.08, t + 0.8);
    g.gain.exponentialRampToValueAtTime(0.24, t + 1.1); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
    s.connect(fl); fl.connect(am); am.connect(g); g.connect(sal); s.start(t, Math.random()); lfo.start(t); s.stop(t + 1.85); lfo.stop(t + 1.85);
  },
  // ¿ya puede sonar? (el navegador lo permite recién después del primer toque o tecla)
  activo: () => !!ctx && ctx.state === 'running',
  // para escuchar sin abrir la casa: [{t, tipo: 'letra' | 'abre' | ..., ch, voz | args: [...]}] → muestras de 16 bits (44,1 kHz)
  async ensayo(eventos, dur) {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OAC) return null;
    const off = new OAC(1, Math.ceil(44100 * dur), 44100), viejo = [ctx, sal, ultimo];
    ctx = off; sal = cadena(off); ultimo = -1;
    for (const e of eventos) { reloj = e.t; SONIDO[e.tipo](...(e.args || [e.ch, e.voz])); }
    reloj = null;
    const buf = await off.startRendering(); [ctx, sal, ultimo] = viejo;
    const d = buf.getChannelData(0); let pico = 0; for (const v of d) pico = Math.max(pico, Math.abs(v));
    return {pico, muestras: Array.from(d, (v) => Math.round(Math.max(-1, Math.min(1, v)) * 32767))};
  },
  // para las pruebas: canta una frase sin parlantes (34 letras por segundo, como el globo) y devuelve las muestras
  async medir(frase, voz = {}) {
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OAC) return null;
    const dur = frase.length / 34 + 0.5, off = new OAC(1, Math.ceil(44100 * dur), 44100), viejo = [ctx, sal];
    ctx = off; sal = cadena(off);
    [...frase].forEach((ch, k) => { if (/[a-záéíóúñüy]/i.test(ch)) silaba(ch, voz.tono || 230, voz.vol || 0.5, voz.brillo || 1.15, 0.05 + k / 34); });
    const buf = await off.startRendering(); [ctx, sal] = viejo;
    const d = buf.getChannelData(0); let pico = 0, suma = 0; for (const v of d) { pico = Math.max(pico, Math.abs(v)); suma += v * v; }
    return {pico, rms: Math.sqrt(suma / d.length), muestras: Array.from(d, (v) => Math.round(Math.max(-1, Math.min(1, v)) * 32767))};
  },
};
window.SONIDO = SONIDO;

// ---------------------------------------------------------------- la música de la casa
// Un <audio> en bucle que pasa por Web Audio: en iPhone el volumen del <audio> no se puede cambiar, una ganancia sí.
// Arranca con el primer toque (antes el navegador no deja), sube despacio y respeta el ajuste de música de la plaza
// ('pz-music' = '0' la apaga, igual que plaza-audio.js). Se pausa cuando la pestaña queda escondida.
const musicaPrendida = () => { try { return localStorage.getItem('pz-music') !== '0'; } catch { return true; } };
export function montarMusica(el, nivel = 0.4) {
  if (!el) return;
  let g = null;
  const arrancar = () => {
    if (!musicaPrendida() || !asegurar() || reloj !== null) return;
    if (!g) {
      try { g = ctx.createGain(); g.gain.value = 0; ctx.createMediaElementSource(el).connect(g); g.connect(ctx.destination); g.gain.setTargetAtTime(nivel, ctx.currentTime, 1.2); }
      catch { g = {}; el.volume = nivel; }                       // sin Web Audio: el volumen del <audio> y listo
    }
    if (el.paused && !document.hidden) el.play().catch(() => {});
  };
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, arrancar, {capture: true, passive: true});
  document.addEventListener('visibilitychange', () => { if (document.hidden) el.pause(); else if (g) arrancar(); });
}
