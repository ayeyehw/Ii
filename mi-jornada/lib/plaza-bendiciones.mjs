// Bendiciones del calabozo: en cada altar (y al limpiar una élite) se elige 1 de 3 cartas. Duran la partida.
// Si sale repetida sube de nivel (hasta 3). Dos bendiciones de un par desbloquean una combinación.
// Reglas puras (el calabozo las aplica); los valores van por nivel: v[0] es el nivel 1.
export const BEND_MAX = 3;
export const BENDICIONES = {
  brasas: {fam: 'fuego', nom: 'Brasas', v: [0.5, 0.75, 1], txt: (v) => `Al rodar dejas fuego: ${coma(v)} de daño por segundo.`},
  tormenta: {fam: 'rayo', nom: 'Tormenta', v: [14, 12, 10], txt: (v) => `Cada ${v} golpes cae un rayo (daño ×2,5).`},
  sed: {fam: 'sangre', nom: 'Sed', v: [0.5, 0.75, 1], txt: (v) => `Cada monstruo grande que cae te cura ${cora(v)}.`},
  rebote: {fam: 'rayo', nom: 'Rebote', v: [1, 2, 3], txt: (v) => `Tus balas y flechas saltan a otro enemigo ${v === 1 ? 'una vez' : `${v} veces`} (cada salto pega menos).`},
  cristal: {fam: 'escarcha', nom: 'Cristal', v: [1, 1, 1], txt: (v, n) => (n >= 3 ? '+1 corazón de cristal y cada sala limpia te devuelve uno.' : '+1 corazón de cristal (máximo 2).')},
  filo: {fam: 'acero', nom: 'Filo', v: [0.1, 0.18, 0.25], txt: (v) => `+${Math.round(v * 100)} % de daño.`},
  pies: {fam: 'rayo', nom: 'Pies ligeros', v: [0.2, 0.35, 0.5], txt: (v) => `Rodar recarga un ${Math.round(v * 100)} % más rápido.`},
  espinas: {fam: 'sangre', nom: 'Espinas', v: [1, 2, 3], txt: (v) => `Quien te pega recibe ${v} de daño.`},
  iman: {fam: 'oro', nom: 'Imán', v: [60, 110, 400], txt: (v, n) => (n >= 3 ? 'Corazones y monedas de toda la sala vienen a ti.' : 'Los corazones y las monedas del suelo vienen solos hacia ti.')},
  suerte: {fam: 'oro', nom: 'Golpe de suerte', v: [0.06, 0.1, 0.14], txt: (v) => `+${Math.round(v * 100)} % de crítico.`},
  hueso: {fam: 'hueso', nom: 'Escudo de hueso', v: [1, 2, 2], txt: (v, n) => `Cada sala empieza con ${v === 1 ? 'un bloqueo' : `${v} bloqueos`}${n >= 3 ? '; al romperse aturde a los de al lado' : ''}.`},
  eco: {fam: 'acero', nom: 'Eco', v: [0.35, 0.5, 0.65], txt: (v) => `Cada 3.er golpe se repite al ${Math.round(v * 100)} % del daño.`},
  // ---- golpe ----
  mazazo: {fam: 'acero', nom: 'Mazazo', v: [0.5, 0.65, 0.8], txt: (v) => `Golpeas un 35 % más lento, pero cada golpe pega un ${pc(v)} % más.`},
  frenesi: {fam: 'acero', nom: 'Frenesí', v: [0.2, 0.3, 0.4], txt: (v) => `Atacas un ${pc(v)} % más rápido; cada golpe pega un 15 % menos.`},
  caraacara: {fam: 'acero', nom: 'Cara a cara', v: [0.25, 0.4, 0.55], txt: (v) => `+${pc(v)} % de daño a los que tienes pegados.`},
  atraviesa: {fam: 'acero', nom: 'Atraviesa', v: [1, 2, 3], txt: (v) => `Tus flechas y balas atraviesan ${v === 1 ? 'a un enemigo' : `a ${v} enemigos`}; tus golpes llegan un ${v * 10} % más lejos.`},
  orbita: {fam: 'fuego', nom: 'Luciérnagas', v: [1, 2, 3], txt: (v) => `${v === 1 ? 'Una luciérnaga gira' : `${v} luciérnagas giran`} a tu alrededor y queman a quien tocan.`},
  polvora: {nom: 'Pólvora', fam: 'fuego', v: [0.45, 0.6, 0.75], txt: (v) => `El tercer golpe seguido revienta alrededor del blanco (${pc(v)} % del daño).`},
  chispa: {nom: 'Chispa', fam: 'rayo', v: [0.2, 0.3, 0.4], txt: (v) => `${pc(v)} % de que tu golpe salte en chispa a otro enemigo.`},
  halo: {nom: 'Halo', fam: 'fuego', v: [0.6, 0.9, 1.2], txt: (v) => `Un aura te rodea y quema ${coma(v)} por segundo a quien se acerca.`},
  astillas: {nom: 'Esquirlas', fam: 'hueso', v: [2, 3, 4], txt: (v) => `A veces tu golpe suelta ${v} esquirlas de hueso que buscan enemigos.`},
  // ---- solo espada (cualquiera de su familia) ----
  tajo: {nom: 'Tajo volador', fam: 'acero', v: [0.5, 0.65, 0.8], txt: (v) => `Espada: el tercer golpe lanza un tajo que cruza la sala (${pc(v)} % de tu golpe).`},
  estela: {nom: 'Estela ardiente', fam: 'fuego', v: [1, 1.5, 2], txt: (v) => `Espada: tu filo deja fuego en el suelo (${coma(v)} de daño por segundo).`},
  reflejo: {nom: 'Contraataque', fam: 'rayo', v: [1.5, 2, 2.5], txt: (v) => `Espada: la bala que devuelves busca a un enemigo, pega ×${coma(v)} y salta a otro.`},
  danza: {nom: 'Danza de sombras', fam: 'sombra', v: [1, 2, 3], txt: (v) => `Espada: al rodar ${v === 1 ? 'sale una espada de sombra que persigue' : `salen ${v} espadas de sombra que persiguen`} enemigos.`},
  // ---- estados ----
  escarcha: {nom: 'Escarcha', fam: 'escarcha', v: [0.12, 0.18, 0.25], txt: (v, n) => `${pc(v)} % de congelar al enemigo${n >= 3 ? '; si muere congelado, estalla y congela a los de al lado' : ''}.`},
  veneno: {nom: 'Ponzoña', fam: 'sombra', v: [0.25, 0.35, 0.45], txt: (v) => `${pc(v)} % de envenenar: pierde vida durante 2 segundos.`},
  telarana: {nom: 'Telaraña', fam: 'sombra', v: [0.2, 0.3, 0.4], txt: (v) => `${pc(v)} % de enredarlo: anda a la mitad de velocidad.`},
  espanto: {nom: 'Espanto', fam: 'sombra', v: [0.1, 0.15, 0.2], txt: (v) => `${pc(v)} % de asustarlo: huye de ti 2 segundos.`},
  campanazo: {nom: 'Campanazo', fam: 'sombra', v: [0.1, 0.15, 0.2], txt: (v) => `${pc(v)} % de marearlo: camina sin rumbo y no ataca.`},
  verdugo: {nom: 'Verdugo', fam: 'sombra', v: [0.12, 0.16, 0.2], txt: (v) => `Rematas de un golpe a los monstruos con menos del ${pc(v)} % de vida.`},
  // ---- defensa ----
  coraza: {nom: 'Coraza', fam: 'hueso', v: [0.25, 0.5, 0.75], txt: (v) => `Los golpes fuertes te quitan ${cora4(v)} menos (nunca menos de ½).`},
  segunda: {nom: 'Segunda vida', fam: 'hueso', peso: 0.4, v: [1, 2, 3], txt: (v) => `Al caer te levantas una vez con ${v === 1 ? '1 corazón' : `${v} corazones`}.`},
  costra: {nom: 'Costra', fam: 'sangre', v: [0.15, 0.25, 0.35], txt: (v) => `${pc(v)} % de que, al recibir un golpe, caiga medio corazón a tu lado.`},
  desvio: {nom: 'Desvío', fam: 'escarcha', v: [8, 14, 20], txt: (v, n) => `Un golpe a tiempo devuelve las balas enemigas${n >= 2 ? ' desde más lejos' : ''}.`},
  ceniza: {nom: 'Piel de ceniza', fam: 'fuego', v: [1, 2, 3], txt: (v, n) => `La lava y las explosiones no te dañan${n >= 2 ? '; el veneno tampoco' : ''}${n >= 3 ? '; las explosiones te curan ½' : ''}.`},
  estatua: {nom: 'Estatua', fam: 'hueso', v: [1.2, 0.9, 0.6], txt: (v) => `Si te quedas quieto ${coma(v)} s, te vuelves de piedra y el siguiente golpe no entra.`},
  // ---- movimiento ----
  embestida: {nom: 'Embestida', fam: 'rayo', v: [0.8, 1.2, 1.6], txt: (v) => `Rodar daña a quien atraviesas (${pc(v)} % de tu golpe).`},
  carrerilla: {fam: 'rayo', nom: 'Carrerilla', v: [0.1, 0.2, 0.3], txt: (v) => `Peleando te vas acelerando, hasta un ${pc(v)} % más rápido.`},
  pisoton: {fam: 'hueso', nom: 'Pisotón', v: [0.6, 0.9, 1.2], txt: (v) => `Al terminar de rodar caes con una onda que empuja (${pc(v)} % de tu golpe).`},
  fantasma: {nom: 'Fantasma', fam: 'sombra', v: [400, 520, 650], txt: (v) => `Al rodar atraviesas balas y golpes durante ${coma(v / 1000)} s.`},
  // ---- botín ----
  doble: {nom: 'Codicia', fam: 'oro', v: [0.1, 0.15, 0.2], txt: (v) => `Cada 10 monedas que juntas en la partida: +1 % de daño (hasta ${pc(v)} %).`},
  alcancia: {nom: 'Alcancía', fam: 'oro', v: [20, 14, 9], txt: (v) => `Con 10 monedas o más, un golpe te cuesta 10 monedas en vez de vida (cada ${v} s).`},
  gallina: {nom: 'Gallina ponedora', fam: 'oro', v: [3, 2, 2], txt: (v, n) => `Cada ${v} salas limpias, un huevo que cura ${n >= 3 ? '1 corazón' : '½ corazón'}.`},
  fuente: {nom: 'Fuente de deseos', fam: 'oro', v: [0.06, 0.1, 0.14], txt: (v) => `${pc(v)} % más de que un monstruo suelte medio corazón.`},
  // ---- sangre y pactos (el pacto cuesta un corazón de los máximos al tomarlo) ----
  rencor: {nom: 'Rencor', fam: 'sangre', v: [0.15, 0.2, 0.25], txt: (v) => `Cada golpe que recibes suma ${pc(v)} % de daño hasta limpiar la sala (máximo 3).`},
  alborde: {nom: 'Al borde', fam: 'sangre', pacto: true, peso: 0.6, v: [0.5, 0.7, 1], txt: (v) => `Con 1 corazón o menos pegas un ${pc(v)} % más.`},
  sangria: {nom: 'Sangría', fam: 'sombra', pacto: true, peso: 0.6, v: [0.03, 0.04, 0.05], txt: (v) => `Cada sala limpia te da ${pc(v)} % de daño para toda la partida (hasta 30 %).`},
};
// Una pieza del par puede ser una lista: sirve cualquiera de ellas.
export const COMBOS = {
  tempestad: {nom: 'Tempestad de fuego', par: ['brasas', 'tormenta'], txt: 'El rayo deja fuego en el suelo.'},
  lluvia: {nom: 'Lluvia de filos', par: ['rebote', 'eco'], txt: 'El eco también salta a otro enemigo.'},
  sangre: {nom: 'Sangre fría', par: ['sed', 'espinas'], txt: 'Las espinas te curan ¼ de corazón.'},
  estallido: {nom: 'Nube ardiente', par: ['veneno', ['polvora', 'brasas', 'halo', 'orbita', 'estela']], txt: 'Tu fuego hace estallar a los envenenados.'},
  medialuna: {nom: 'Media luna de fuego', par: ['tajo', 'estela'], txt: 'El tajo volador enciende a los que cruza y deja fuego al pasar.'},
  anicos: {nom: 'Añicos', par: ['escarcha', 'mazazo'], txt: 'Cada golpe tuyo revienta en trozos a los congelados.'},
  conductor: {nom: 'Hielo vivo', par: ['escarcha', 'chispa'], txt: 'La chispa salta doble y pega más desde un congelado.'},
  mecha: {nom: 'Mecha', par: ['telarana', ['polvora', 'brasas', 'halo', 'orbita', 'estela']], txt: 'El fuego corre por la tela y prende al siguiente enredado.'},
  boche: {nom: 'Boche', par: [['espanto', 'campanazo'], 'caraacara'], txt: 'Asustados y mareados le pegan al que se cruce, y es de los suyos.'},
};
// Familias: juntar 3 bendiciones distintas de una familia te transforma (aura de su color y un poder extra).
export const FAMILIAS = {
  fuego: {nom: 'Ascua', col: '#ff8a3a', txt: 'Tus golpes encienden a los enemigos (25 %).'},
  rayo: {nom: 'Tronador', col: '#ffe07a', txt: 'Al rodar sueltas chispas que saltan a dos enemigos.'},
  escarcha: {nom: 'Invierno', col: '#9fe0ff', txt: 'Los enemigos a tu lado andan un 30 % más lento.'},
  sangre: {nom: 'Vampiro', col: '#ff4a5a', txt: 'Cada baja tiene 12 % de curarte ¼ de corazón.'},
  hueso: {nom: 'Osario', col: '#f2ead8', txt: '+1 bloqueo de hueso en cada sala.'},
  sombra: {nom: 'Umbra', col: '#b07ef0', txt: '+8 % de crítico.'},
  acero: {nom: 'Maestro de armas', col: '#a9c0dc', txt: 'Cada tercer golpe seguido pega un 30 % más.'},
  oro: {nom: 'Midas', col: '#f7c548', txt: 'Las bajas sueltan más monedas (25 % de una extra).'},
};
export const TRANS_N = 3;
// El elemento del arma que llevas cuenta como una pieza de su familia.
export const FAM_EL = {fuego: 'fuego', hielo: 'escarcha', agua: 'escarcha', sombra: 'sombra', veneno: 'sombra', arcano: 'rayo', luz: 'rayo', rosa: 'sangre'};
const tienePieza = (tengo, x) => (Array.isArray(x) ? x.some((k) => tengo[k]) : !!tengo[x]);
// las dos bendiciones que muestran una combinación (de una lista, la que tengas)
export const parDe = (c, tengo) => c.par.map((x) => (Array.isArray(x) ? x.find((k) => tengo[k]) || x[0] : x));
// ¿Le sirve esta bendición a alguna de las armas que llevas? Rebote no hace nada con espada, ni Desvío con arco.
const A_TIROS = new Set(['arco', 'tirador', 'baston', 'pistola', 'escopeta', 'fusil', 'trabuco']);
const espada = (f) => f === 'espada', SIRVE = {tajo: espada, estela: espada, reflejo: espada, danza: espada, rebote: (f) => A_TIROS.has(f) && f !== 'trabuco', atraviesa: (f) => !['baston', 'trabuco', 'fusil'].includes(f), caraacara: (f) => !A_TIROS.has(f) || f === 'escopeta', desvio: (f) => !A_TIROS.has(f)};
export const sirveBend = (k, fams) => !SIRVE[k] || !fams?.length || fams.some(SIRVE[k]);
const coma = (v) => String(v).replace('.', ',');
const pc = (v) => Math.round(v * 100);
const cora4 = (v) => (v === 0.25 ? '¼ de corazón' : v === 0.5 ? '½ corazón' : '¾ de corazón');
const cora = (v) => (v === 0.5 ? '½ corazón' : v === 0.75 ? '¾ de corazón' : '1 corazón');

// Valor de una bendición según el nivel que tienes (0 si no la tienes).
export const valorBend = (tengo, k) => (tengo[k] ? BENDICIONES[k].v[Math.min(BEND_MAX, tengo[k]) - 1] : 0);
// Texto de la carta: lo que te daría tomarla (el nivel siguiente).
// salto: cuántos niveles sube de una vez (la del jefe sube 2).
export function cartaBend(tengo, k, salto = 1, el = null) {
  const n = Math.min(BEND_MAX, (tengo[k] || 0) + salto), b = BENDICIONES[k];
  return {k, nom: b.nom, nivel: n, salto, txt: b.txt(b.v[n - 1], n), combo: comboQueAbre(tengo, k), fam: b.fam || null, pacto: !!(b.pacto && !tengo[k]), trans: transQueAbre(tengo, k, el)};
}
// familias con 3 o más bendiciones distintas: la transformación está activa
export const familiasDe = (tengo, el = null) => Object.keys(FAMILIAS).filter((f) => Object.keys(tengo).filter((k) => tengo[k] && BENDICIONES[k]?.fam === f).length + (FAM_EL[el] === f ? 1 : 0) >= TRANS_N);
const transQueAbre = (tengo, k, el) => { const f = BENDICIONES[k]?.fam; if (!f || tengo[k] || familiasDe(tengo, el).includes(f)) return null; return familiasDe({...tengo, [k]: 1}, el).includes(f) ? f : null; };
// pactos tomados: cada uno se llevó un corazón de los máximos
export const pactosDe = (tengo) => Object.keys(tengo).filter((k) => tengo[k] && BENDICIONES[k]?.pacto).length;
// la carta abre una combinación si todavía no la tienes y ya tienes su pareja
const comboQueAbre = (tengo, k) => (tengo[k] ? null : combosDe({...tengo, [k]: 1}).find((c) => !combosDe(tengo).includes(c)) || null);

// Tres cartas distintas al azar (rng() en [0,1)), sin las que ya están en nivel 3. Si quedan menos, menos cartas.
// fams: las armas que llevas (no salen las que no les hacen nada). el: elemento del arma. ver: lista de las que deben asomar
// (en la primera elección de la partida, al menos una que se te vea puesta). Con algo ya tomado, al menos una carta conecta.
export function ofrecerBend(rng, tengo, {fams = null, el = null, ver = null} = {}) {
  const libres = Object.keys(BENDICIONES).filter((k) => (tengo[k] || 0) < BEND_MAX && sirveBend(k, fams)), todas = [...libres], out = [];
  const peso = (k) => (tengo[k] ? 1.3 : BENDICIONES[k].peso ?? 1); // las que ya tienes salen un poco más, para poder subirlas
  while (out.length < 3 && libres.length) {
    let r = rng() * libres.reduce((t, k) => t + peso(k), 0), i = 0;
    while (i < libres.length - 1 && (r -= peso(libres[i])) >= 0) i++;
    out.push(libres.splice(i, 1)[0]);
  }
  const mias = new Set([FAM_EL[el], ...Object.keys(tengo).filter((k) => tengo[k]).map((k) => BENDICIONES[k]?.fam)].filter(Boolean));
  const pide = (cumple) => { if (out.some(cumple)) return; const op = todas.filter((k) => !out.includes(k) && cumple(k)); if (op.length && out.length) out[out.length - 1] = op[Math.floor(rng() * op.length)]; };
  if (ver) pide((k) => ver.includes(k)); else if (fams && mias.size) pide((k) => mias.has(BENDICIONES[k].fam) || !!comboQueAbre(tengo, k));
  return out;
}
// Toma una: sube el nivel y dice si se abrió una combinación nueva.
export function tomarBend(tengo, k, salto = 1, el = null) {
  if (!BENDICIONES[k] || (tengo[k] || 0) >= BEND_MAX) return null;
  const antes = combosDe(tengo), famAntes = familiasDe(tengo, el), nuevaB = !tengo[k]; tengo[k] = Math.min(BEND_MAX, (tengo[k] || 0) + Math.max(1, salto | 0));
  const nuevo = combosDe(tengo).find((c) => !antes.includes(c)) || null;
  return {k, nivel: tengo[k], combo: nuevo, trans: familiasDe(tengo, el).find((f) => !famAntes.includes(f)) || null, pacto: nuevaB && !!BENDICIONES[k].pacto};
}
// Daño de cada salto de Rebote (el primero 40 %, el segundo 16 %…) y del rayo de Tormenta.
export const REBOTE_K = 0.4, RAYO_K = 2.5;
// La mazmorra se pone más dura cuando tus bendiciones te hacen pegar más: los monstruos y el jefe ganan vida para
// absorber casi la mitad de esa ventaja. Así se siente la mejora sin fulminarlos. Las bendiciones de defensa no suben nada.
export const VIDA_EXP = 0.45;
export const vidaBend = (tengo, lejos = false, critDano = 1.5) => Math.round(fuerzaBend(tengo, lejos, critDano) ** VIDA_EXP * 1000) / 1000;
// Cuánto más daño haces, en promedio, con estas bendiciones (lejos: armas de disparo). Sirve para medir el balance.
export function fuerzaBend(tengo, lejos = false, critDano = 1.5) {
  const v = (k) => valorBend(tengo, k), c = combosDe(tengo);
  let f = (1 + v('filo')) * (1 + v('suerte') * (critDano - 1));
  f *= 1 + v('eco') * (c.includes('lluvia') && !lejos ? 2 : 1) / 3;
  if (tengo.tormenta) f *= 1 + RAYO_K / v('tormenta') + (c.includes('tempestad') ? 0.04 : 0);
  if (tengo.brasas) f *= 1 + v('brasas') * 0.08;
  if (tengo.mazazo) f *= (1 + v('mazazo')) / 1.35;
  if (tengo.frenesi) f *= 0.85 / (1 - v('frenesi'));
  if (!lejos) f *= (1 + v('caraacara') * 0.5) * (1 + v('tajo') * 0.25) * (1 + v('estela') * 0.08) * (1 + v('reflejo') * 0.02) * (1 + v('danza') * 0.05) * (c.includes('medialuna') ? 1.05 : 1);
  f *= lejos ? 1 + v('atraviesa') * 0.1 : 1 + v('atraviesa') * 0.04;
  f *= (1 + v('orbita') * 0.06) * (1 + v('polvora') * 0.12) * (1 + v('chispa') * 0.3) * (1 + v('halo') * 0.05) * (1 + v('astillas') * 0.05);
  f *= (1 + v('verdugo') * 0.6) * (1 + v('veneno') * 0.3) * (1 + v('embestida') * 0.04) * (1 + v('pisoton') * 0.04);
  f *= (1 + v('doble') * 0.6) * (1 + v('alborde') * 0.15) * (1 + v('rencor') * 0.5) * (1 + v('sangria') * 4);
  const fa = familiasDe(tengo); if (fa.includes('fuego')) f *= 1.05; if (fa.includes('sombra')) f *= 1 + 0.08 * (critDano - 1); if (fa.includes('rayo')) f *= 1.03; if (fa.includes('acero')) f *= 1.1;
  if (c.includes('estallido')) f *= 1.06; if (c.includes('anicos')) f *= 1.06; if (c.includes('conductor')) f *= 1.03; if (c.includes('mecha')) f *= 1.03; if (c.includes('boche')) f *= 1.03;
  if (lejos && tengo.rebote) { let extra = 0, k = 1; for (let i = 0; i < v('rebote'); i++) { k *= REBOTE_K; extra += k; } f *= 1 + extra * 0.7 * (c.includes('lluvia') ? 1.1 : 1); }
  return f;
}
export const combosDe = (tengo) => Object.entries(COMBOS).filter(([, c]) => c.par.every((x) => tienePieza(tengo, x))).map(([k]) => k);
