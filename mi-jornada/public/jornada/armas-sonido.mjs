// Sonidos de las armas: grabaciones reales (hachas, espadas, arcos, ballesta, disparos, madera y golpes en un cuerpo), nada
// generado con IA. De dónde salió cada una: art/sonidos/LEEME-armas.md.
// Cada tipo de arma tiene lo que suena al salir y lo que suena al dar. La punta del silbido cae en el cuadro del impacto.
//
// ¿No te gusta uno? Escribe su nombre en SEGUNDA y suena la otra grabación, ya lista. Ejemplo: ['espada', 'g-martillo'].
export const SEGUNDA = [];

// cuántas tomas hay de cada sonido; las que empiezan con g- son golpes en un cuerpo y con m- el tiro que da en la pared
export const TOMAS = {
  ligera: 3, espada: 3, pesada: 3, lanza: 3, martillo: 3, hacha: 3, puno: 3,
  arco: 3, tensa: 2, tirador: 3, baston: 3, pistola: 3, escopeta: 3, fusil: 2, trabuco: 2,
  'g-ligera': 3, 'g-espada': 3, 'g-pesada': 3, 'g-lanza': 3, 'g-martillo': 3, 'g-hacha': 3, 'g-puno': 3, 'g-culata': 3,
  'g-flecha': 3, 'g-cristal': 3, 'g-brasa': 2,
  'm-flecha': 3, 'm-cristal': 3, 'duro-filo': 3, 'duro-mazo': 2, choque: 3, crit: 2, peso: 2, revienta: 2,
};
// las que tienen segunda opción guardada (dos tomas cada una, en calabozo/armas/b/)
export const CON_SEGUNDA = ['ligera', 'espada', 'pesada', 'lanza', 'martillo', 'hacha', 'arco', 'tirador', 'baston', 'pistola', 'escopeta', 'fusil', 'trabuco',
  'g-ligera', 'g-espada', 'g-pesada', 'g-lanza', 'g-martillo', 'g-hacha', 'g-puno'];

const ESTILO = {hoja: 'ligera', filo: 'ligera', estoque: 'ligera', sable: 'ligera', espada: 'espada', tizona: 'espada', pesada: 'pesada', tridente: 'lanza', lucero: 'martillo'};
const FAMILIA = {'puño': 'puno', espada: 'espada', lanza: 'lanza', martillo: 'martillo', hacha: 'hacha', arco: 'arco', tirador: 'tirador', baston: 'baston', pistola: 'pistola', escopeta: 'escopeta', fusil: 'fusil', trabuco: 'trabuco'};
const AL_DAR = {arco: 'g-flecha', tirador: 'g-flecha', pistola: 'g-cristal', escopeta: 'g-cristal', fusil: 'g-cristal', baston: 'g-brasa', trabuco: 'g-brasa'};
const EN_MURO = {arco: 'm-flecha', tirador: 'm-flecha', pistola: 'm-cristal', escopeta: 'm-cristal', fusil: 'm-cristal'};
const PESADOS = new Set(['martillo', 'puno', 'culata']);

export const sonidoSale = (fam, es) => ESTILO[es] || FAMILIA[fam] || 'puno';
export const sonidoPega = (fam, es) => (fam === 'culata' ? 'g-culata' : AL_DAR[fam] || 'g-' + sonidoSale(fam, es));
export const sonidoMuro = (fam) => EN_MURO[fam] || null;
export const sonidoDuro = (fam, es) => (PESADOS.has(fam === 'culata' ? fam : sonidoSale(fam, es)) ? 'duro-mazo' : 'duro-filo');

export function archivos(segunda = SEGUNDA) {
  const l = {};
  for (const [n, k] of Object.entries(TOMAS)) { const b = segunda.includes(n) && CON_SEGUNDA.includes(n); l[n] = Array.from({length: b ? 2 : k}, (_, i) => `./calabozo/armas/${b ? 'b/' : ''}${n}${i + 1}.mp3?v=1`); }
  return l;
}

// Dónde está el golpe dentro de la grabación, en segundos: el tramo de 2 ms más fuerte. Se mide en el sonido ya abierto
// porque cada navegador deja un relleno distinto al comienzo de un MP3.
export function punta(b) {
  if (b._punta != null) return b._punta;
  const x = b.getChannelData(0), n = Math.max(1, Math.round(b.sampleRate * 0.002)); let mejor = -1, en = 0;
  for (let i = 0; i + n <= x.length; i += n) { let s = 0; for (let j = 0; j < n; j++) s += x[i + j] * x[i + j]; if (s > mejor) { mejor = s; en = i; } }
  return (b._punta = en / b.sampleRate);
}

const JUNTOS = 60, VOCES = 14; // ms entre dos iguales (un tajo que toca a cinco suena una vez) y cuántos a la vez
export function crearSonidoArmas(Audio, {azar = Math.random, reloj = () => performance.now()} = {}) {
  const lista = archivos(), ultimo = {}, previa = {}; let voces = 0;
  const cargar = () => { if (!Audio?.ctx) return false; for (const [n, urls] of Object.entries(lista)) urls.forEach((u, i) => { const k = `arma:${n}${i + 1}`; if (Audio.files[k] === undefined) { Audio.files[k] = 0; Audio.loadFile(k, u); } }); return true; };
  // en: ms que faltan para el impacto. antes: cuánto del silbido se alcanza a oír cuando el golpe es instantáneo.
  function toca(n, {vol = 1, rate = 1, en = 0, antes = 12} = {}) {
    const c = Audio?.ctx, hay = lista[n]; if (!hay || !Audio.sfxOn || c?.state !== 'running') return false;
    const t = reloj(); if (t - (ultimo[n] ?? -1e9) < JUNTOS || voces >= VOCES) return false;
    let i = Math.floor(azar() * hay.length) % hay.length; if (hay.length > 1 && i === previa[n]) i = (i + 1) % hay.length; // nunca la misma dos veces seguidas
    const b = Audio.files[`arma:${n}${i + 1}`]; if (!b) return false;
    ultimo[n] = t; previa[n] = i; voces++;
    const r = rate * (0.96 + azar() * 0.08), v = vol * (0.9 + azar() * 0.16), falta = Math.max(en, antes) / 1000, pk = punta(b) / r;
    const espera = Math.max(0, falta - pk), salta = Math.max(0, pk - falta) * r, src = c.createBufferSource(), g = c.createGain(), t0 = c.currentTime + espera;
    src.buffer = b; src.playbackRate.value = r;
    if (salta > 0) { g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + Math.min(0.006, falta * 0.6)); } else g.gain.value = v;
    src.connect(g).connect(c.destination); src.onended = () => { voces--; }; src.start(t0, salta); return true;
  }
  // los nombres que usan las especiales y las maniobras, cada uno en la grabación que le toca al arma que llevas
  const VIEJOS = {
    corte: (vol, rate, fam, es) => toca(AL_DAR[fam] ? 'espada' : sonidoSale(fam, es), {vol: vol * 1.3, rate, antes: 22}),
    corte_fuerte: (vol, rate, fam) => toca(fam === 'hacha' ? 'hacha' : 'pesada', {vol: vol * 1.2, rate, antes: 30}),
    carne: (vol, rate, fam, es) => S.pega(fam, es, {vol}), aflecha: (vol, rate) => toca('arco', {vol, rate}), cuerda: (vol) => toca('tensa', {vol}),
    'g-desvio': (vol, rate) => toca('choque', {vol, rate}), 'g-explosion': (vol, rate) => toca('revienta', {vol, rate}),
  };
  const S = {
    cargar, toca,
    viejo(n, vol, rate, fam, es) { if (!VIEJOS[n]) return false; VIEJOS[n](vol, rate, fam, es); return true; },
    // el arma sale: silbido o disparo. fuerte: el golpe de gracia, un poco más grave y más alto
    sale: (fam, es, {fuerte = false, vol = 1, ...o} = {}) => toca(sonidoSale(fam, es), {vol: vol * (fuerte ? 1.12 : 1), rate: fuerte ? 0.92 : 1, antes: 22, ...o}),
    // el arma da. duro: piedra, mármol o armadura; suave: daño que no es de tu mano (fuego, luciérnagas)
    pega(fam, es, {fuerte = false, crit = false, duro = false, vol = 1} = {}) {
      toca(sonidoPega(fam, es), {vol: vol * (duro ? 0.55 : fuerte ? 1.1 : 1), rate: fuerte ? 0.93 : 1});
      if (duro) toca(sonidoDuro(fam, es), {vol: vol * 0.85, rate: fuerte ? 0.93 : 1});
      if (fuerte) toca('peso', {vol: vol * 0.7}); if (crit) toca('crit', {vol: vol * 0.8});
    },
    muro: (fam, vol = 1) => { const n = sonidoMuro(fam); return n ? toca(n, {vol}) : false; },
    tensa: (vol = 1) => toca('tensa', {vol}),
    choque: (vol = 1, rate = 1) => toca('choque', {vol, rate}),
  };
  return S;
}
