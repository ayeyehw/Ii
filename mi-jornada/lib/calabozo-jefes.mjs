// Los tres jefes con cuerpo y mañas propias del descenso: el Rey Huesardo (Cripta), el Cabo Torreón (Fortaleza) y el Chef Tizón
// (Infierno). Aquí van sus números, lo que dicen, cómo piensan y cómo se dibujan; el calabozo presta lo demás en J. Arte: art/jefes/.
// La pelea del Rey está en calabozo-rey.mjs y la del Torreón en calabozo-torre.mjs. Todo lo que se ve en grupo vive en el objeto del jefe (viaja en la foto del anfitrión) o en balas, marcas, ondas y charcos.
import {CELDA, pensarRey, esDelRey, limpiarRey, repuesto, pasarTumbas, caerHoyo, cuadroRey, dibujarTrono, asoma, recorte, memoriaRey as memoria_} from './calabozo-rey.mjs';
import {TORRE, pensarTorre, esDeTorre, urge, bajar, pasarDesfiles, tapa} from './calabozo-torre.mjs';
export {TORRE, celdasDe, lugar, salidaDe, enPie, botar, filaDesfile, subeDesfile, pegaDesfile, dibujarBloque, avisoBloque} from './calabozo-torre.mjs';
export {hoyosDe, cayoEn, SITIOS_HOYO, SITIOS_MANO, SITIOS_GUARDIA, MEMORIA} from './calabozo-memoria.mjs';
export {SITIOS_BARRIL, aturdirRey, dejarHueso, dibujarTumba, dibujarPalma, REY} from './calabozo-rey.mjs';
export const JEFES = {
  cripta: {hoja: 'rey', nombre: 'El Rey Huesardo', r: 17, esc: 1.6, celda: CELDA, filas: ['quieta', 'corona', 'huesos', 'salto', 'llama', 'duerme', 'cuerpo', 'cabeza', 'muere'],
    ataques: ['manos', 'corona', 'tumbas', 'huesos'], ataques2: ['junta', 'manos', 'tumbas', 'corona', 'cabeza'],
    intro: '¡Quién osa! Estaba durmiendo la siesta real.', f2: '¡Me cansé de estar parado! ¡Mi trono!', col: {fondo: '#16261c', borde: '#9fdc6a'}, col2: {fondo: '#1d1430', borde: '#b58cf0'}},
  fortaleza: {hoja: 'torre', nombre: 'Cabo Torreón', r: 16, esc: 1.5, celda: CELDA, filas: ['quieta', 'canon', 'aspira', 'marcha', 'flechas', 'giro', 'mareo', 'muralla', 'muere'],
    ataques: ['canon', 'aspira', 'marcha', 'flechas'], ataques2: ['canon', 'aspira', 'desfile', 'flechas', 'giro', 'marcha', 'desfile'],
    intro: '¡Alto ahí! Sin permiso firmado no se pasa.', f2: '¡Ay! ¡Me descubrieron! ¡Todas las palancas a la vez!', col: {fondo: '#171a2c', borde: '#a9b8e8'}, col2: {fondo: '#2a1418', borde: '#ff9a7a'}},
  infierno: {hoja: 'chef', nombre: 'Chef Tizón', r: 13, filas: ['quieta', 'salpica', 'albondiga', 'estornuda', 'sarten', 'chile', 'come', 'mareo', 'muere'],
    ataques: ['salpica', 'albondiga', 'estornuda', 'sarten'], ataques2: ['salpica', 'albondiga', 'estornuda', 'sarten', 'chile', 'chile'],
    intro: '¡Por fin! El ingrediente que faltaba.', f2: '¡Le falta picante! ¡Mucho más picante!', col: {fondo: '#2a0e0c', borde: '#ff9a3a'}, col2: {fondo: '#3a1206', borde: '#ffd45c'}},
};
export const CUADROS = {corona: 4, hueso: 1, canon: 1, ladrillo: 1, albondiga: 4, salsa: 2}; // lo que tiran: cuadros de cada hoja
export const memoriaRey = (m) => memoria_(m, JEFES.cripta);
const W = 80, H = 72, PX = 40, PY = 58, TAU = Math.PI * 2;

// Baraja: salen todos los ataques antes de repetir la vuelta, en otro orden cada vez y nunca dos iguales seguidos.
export function barajar(j, lista, azar = Math.random) {
  if (!j.mazo?.length || j.mazo.some((k) => !lista.includes(k))) {
    j.mazo = [...lista];
    for (let i = j.mazo.length - 1; i > 0; i--) { const k = Math.floor(azar() * (i + 1)); [j.mazo[i], j.mazo[k]] = [j.mazo[k], j.mazo[i]]; }
  }
  let i = j.mazo.findIndex((k) => k !== j.ultimo);
  if (i < 0) { j.mazo = lista.filter((k) => k !== j.ultimo); i = 0; }
  return (j.ultimo = j.mazo.splice(i, 1)[0]);
}
// Baile con focos: círculos en damero que cubren la sala; en cada tiempo se prende el color contrario.
export function focos(X0, X1, Y0, Y1, paso) {
  const out = [], nx = Math.round((X1 - X0) / 46), ny = Math.max(3, Math.round((Y1 - Y0) / 42)), dx = (X1 - X0) / nx, dy = (Y1 - Y0) / ny;
  for (let i = 0; i < nx; i++) for (let k = 0; k < ny; k++) if ((i + k + paso) % 2 === 0) out.push([X0 + dx * (i + 0.5), Y0 + dy * (k + 0.5)]);
  return out;
}

const AVISO = {corona: 850, huesos: 850}; // ms que el Rey prepara el golpe antes de soltarlo
const aire = (e, dur, alto) => (e <= 0 || e >= dur ? 0 : Math.sin(e / dur * Math.PI) * alto);
// Un paso del jefe (solo lo corre el anfitrión). J.yo es a quien persigue.
export function pensar(J, maz, dt) {
  const {j, yo, clock} = J, Q = JEFES[maz], p2 = !!j.f2, fu = j.hp < j.max / 4, e = clock - j.t, a = Math.atan2(yo.y - j.y, yo.x - j.x), d = Math.hypot(yo.x - j.x, yo.y - j.y);
  const pasa = (st) => { j.st = st; j.t = clock; j.hecho = 0; j.abierto = 0; j.z = 0; };
  const anda = (v, aa = a) => { j.x += Math.cos(aa) * v * dt; j.y += Math.sin(aa) * v * dt; J.chocar(j, j.r); };
  const cansado = (st, ms) => { pasa(st); j.abierto = 1; j.dura = ms; }; // queda abierto: recibe el doble
  const cae = (r, n) => { J.temblor(6); J.son('jpisa'); J.vfx('aterriza', j.x, j.y, 0.8); J.golpe(j.x, j.y, r); for (let i = 0; i < n; i++) J.onda(j.x, j.y, i * 420); };
  // de un punto a otro por el aire en `dur` ms
  const vuela = (e0, dur, alto) => { const k = Math.min(1, Math.max(0, (e - e0) / dur)); j.x = j.ox + (j.dx - j.ox) * k; j.y = j.oy + (j.dy - j.oy) * k; j.z = aire(e - e0, dur, alto); };
  const apunta = (largo, dur, porAire) => { const l = Math.min(largo, d), p = {x: j.x + Math.cos(a) * l, y: j.y + Math.sin(a) * l}; J.chocar(p, j.r, porAire); j.ox = j.x; j.oy = j.y; j.dx = p.x; j.dy = p.y; J.marca({tipo: 'circulo', x: p.x, y: p.y, r: 26, dur, dano: 1, sinDano: true}); };
  if (j.st === 'entra') { j.y = Math.min(96, j.y + dt * 30); if (j.y >= 96) { j.entrando = false; pasa('piensa'); } return; }
  if (J.intro) { j.t = clock; return; }
  if (maz === 'cripta') pasarTumbas(j, clock); if (maz === 'fortaleza') { pasarDesfiles(j, clock); if (!j.abierto && !(j.z > 6) && j.st !== 'muralla') J.tumba?.(j.x, j.y, j.r + 3); } // por donde camina, sus murallas se vienen abajo
  if (j.st === 'cambia') { if (maz === 'cripta' && !j.hecho) { j.hecho = 1; limpiarRey(j, clock); } if (maz === 'fortaleza' && !j.hecho) { j.hecho = 1; bajar(j, clock); } if (e > (J.grupo ? 2900 : 1000)) pasa(maz === 'cripta' ? 'junta' : 'piensa'); return; } // en grupo el mundo no se congela mientras habla
  if (fu && !j.furia) { j.furia = 1; J.temblor(6); J.son('jrugido'); }
  if (j.st === 'piensa') {
    const lejos = maz === 'infierno' ? 70 : 90; anda((fu ? 40 : 28) * (maz === 'fortaleza' ? (d > 58 ? 1 : 0) : d < lejos - 20 ? -0.7 : d > lejos ? 1 : 0)); anda(16 * Math.sin(clock / 900), a + Math.PI / 2);
    if (maz === 'cripta' && p2 && !j.convoco && !(j.trono > 0) && J.convoca && e > 300) { j.convoco = 1; if (J.viene?.()) { pasa('convoca'); return; } }
    if (e > (fu ? 380 : p2 ? 520 : 800)) { const st = (maz === 'fortaleza' && urge(j)) || barajar(j, p2 ? Q.ataques2 : Q.ataques, J.azar); pasa(st); j.dir = a; j.n++; }
    return;
  }
  if (j.abierto) { if (e > j.dura) { if (maz === 'cripta') repuesto(J); pasa('piensa'); } return; }
  // ---------- el Rey Huesardo ----------
  if (j.st === 'corona') { // va, vuelve, y mientras tanto se tapa la pelada
    if (!j.hecho && e >= AVISO.corona) {
      j.hecho = 1; J.son('c-aros', 0.8); const l = Math.min(210, d + 60), ida = l / 175 * 1000;
      for (const g of p2 ? [-0.32, 0.32] : [0]) { const x = J.limX(j.x + Math.cos(a + g) * l), y = J.limY(j.y + Math.sin(a + g) * l); J.tiro(j.x, j.y - 34, x, y - 10, ida, 'corona', {r: 10, libre: true});
        J.despues(ida, () => J.tiro(x, y - 10, j.x, j.y - 40, ida, 'corona', {r: 10, libre: true})); }
      j.vuelve = AVISO.corona + ida * 2;
    }
    if (j.hecho && e > j.vuelve) { J.son('corte1', 0.6); pasa('piensa'); }
    return;
  }
  if (j.st === 'huesos') { // abanicos de huesos que se cruzan
    const n = p2 ? 4 : 3, cada = p2 ? 330 : 430;
    if (j.hecho < n && e >= AVISO.huesos + j.hecho * cada) { const im = j.hecho++ % 2, k = 5 + im; J.son('aflecha', 0.7); for (let i = 0; i < k; i++) J.bala(j.x, j.y - 26, a + (i - (k - 1) / 2) * 0.27, 128, 'hueso', {gira: 9}); }
    if (e > AVISO.huesos + n * cada + 350) pasa('piensa'); return;
  }
  if (j.st === 'salto') { // el panzazo real: cae donde estabas y salta la tierra
    if (!j.hecho) { j.hecho = 1; apunta(170, 1000, true); }
    if (e >= 420 && j.hecho < 2) vuela(420, 580, 46);
    if (e >= 1000 && j.hecho === 1) { j.hecho = 2; cae(38, p2 ? 2 : 1); const h = J.hoyoRey?.(j.x, j.y); if (h) { caerHoyo(J, h); return; } if (J.aplasta?.(j.x, j.y, 34)) { cansado('duerme', 1500); J.son('jqueja', 0.7); return; } J.roza?.(j.x, j.y, 38); if (p2) for (let i = 0; i < 8; i++) J.bala(j.x, j.y - 6, i / 8 * TAU + 0.2, 105, 'hueso', {gira: 9}); }
    if (e > 1750) pasa('piensa'); return;
  }
  if (esDelRey(j.st)) { pensarRey(J, {pasa, anda, apunta, vuela, a, d, e, p2, fu}); return; }
  if (j.st === 'cabeza') { // la cabeza rebota sola por la sala; el cuerpo la busca a ciegas
    if (!j.hecho) { if (e < 500) return; j.hecho = 1; j.cuerpo = {x: j.x, y: j.y}; const g = Math.floor(J.azar() * 4) * Math.PI / 2 + 0.6 + J.azar() * 0.35; j.vx = Math.cos(g) * 150; j.vy = Math.sin(g) * 150; j.golpes = 0; J.son('jcarga'); }
    const C = j.cuerpo; if (!C) { pasa('piensa'); return; }
    if (e < 4700) {
      const x = j.x += j.vx * dt, y = j.y += j.vy * dt; J.chocar(j, 13); j.z = 4 + Math.abs(Math.sin(clock / 130)) * 9; J.roza?.(j.x, j.y, 16);
      const bx = Math.abs(j.x - x) > 0.05, by = Math.abs(j.y - y) > 0.05;
      if (bx || by) { if (bx) j.vx = Math.sign(j.x - x) * Math.abs(j.vx); if (by) j.vy = Math.sign(j.y - y) * Math.abs(j.vy); if (clock > (j.botaT || 0)) { j.botaT = clock + 160; J.son('jpisa', 0.4, 1.6); J.temblor(2); const g = J.azar() * TAU; for (let i = 0; i < 4; i++) J.bala(j.x, j.y - 8, g + i / 4 * TAU, 92, 'hueso', {gira: 9, vida: 2600}); } }
      const g = clock / 700; C.x += Math.cos(g) * 34 * dt; C.y += Math.sin(g * 1.7) * 26 * dt; J.chocar(C, 10);
    } else { const g = Math.atan2(j.y - C.y, j.x - C.x), l = Math.hypot(j.x - C.x, j.y - C.y); j.z = 0; C.x += Math.cos(g) * 150 * dt; C.y += Math.sin(g) * 150 * dt; J.chocar(C, 8); if (l < 14 || e > 7000) { j.x = C.x; j.y = C.y; j.cuerpo = null; J.vfx('aterriza', j.x, j.y, 0.5); J.son('jchoque', 0.5); cansado('duerme', j.golpeado ? 2200 : 900); j.golpeado = 0; } }
    return;
  }
  // ---------- el Cabo Torreón ----------
  if (esDeTorre(j.st)) { pensarTorre(J, {pasa, e, p2, fu}); return; }
  if (j.st === 'canon') { // balas de cañón al suelo: revientan en ladrillos y botan la muralla que pillen
    const n = p2 ? 4 : 3;
    if (j.hecho < n && e >= 380 + j.hecho * 420) {
      const i = j.hecho++, x = J.limX(yo.x + (i ? (J.azar() - 0.5) * 50 : 0)), y = J.limY(yo.y + (i ? (J.azar() - 0.5) * 50 : 0)); J.son('g-explosion', 0.5, 1.4); J.temblor(3);
      J.marca({tipo: 'canon', x, y, r: 22, dur: 880, dano: 1, ox: j.x + (yo.x < j.x ? -18 : 18), oy: j.y - 26});
      J.despues(880, () => { J.son('c-bomba', 0.7); J.temblor(4); J.tumba?.(x, y, 27); const g = J.azar() * TAU, k = p2 ? 6 : 5; for (let q = 0; q < k; q++) J.bala(x, y - 6, g + q / k * TAU, 88, 'ladrillo', {gira: 6, vida: 1500}); });
    }
    if (e > 380 + n * 420 + 700) pasa('piensa'); return;
  }
  if (j.st === 'aspira') { // abre el portón, te traga (ver tiron) y escupe
    if (!j.hecho) { j.hecho = 1; J.son('jrugido', 0.6); }
    if (e > 500 && e < 1900 && clock >= (j.sigT || 0)) { j.sigT = clock + 230; if (J.traga?.(j.x, j.y, 120)) j.come = Math.min(6, (j.come || 0) + 1); } // se come las murallas, y las devuelve
    const n = (p2 ? 4 : 3) + Math.floor((j.come || 0) / 3);
    if (e >= 2000 && j.hecho <= n && e >= 2000 + (j.hecho - 1) * 260) { const k = 6 + (j.hecho % 2); j.hecho++; J.son('gescupe', 0.9); J.temblor(3); for (let i = 0; i < k; i++) J.bala(j.x, j.y - 8, a + (i - (k - 1) / 2) * 0.24, 140, 'ladrillo', {gira: 7}); }
    if (e > 2000 + n * 260 + 600) { j.come = 0; pasa('piensa'); } return;
  }
  if (j.st === 'marcha') { // tres saltos en fila hacia ti
    const c = p2 ? 640 : 760, i = Math.floor(e / c), q = e % c;
    if (i >= 3) { if (e > 3 * c + 450) pasa('piensa'); return; }
    if (j.hecho === i * 2) { j.hecho++; apunta(80, c - 40); J.son('jcarga', 0.4, 1.3); }
    vuela(i * c + 140, c - 180, 26); if (q >= c - 60 && j.hecho === i * 2 + 1) { j.hecho++; cae(26, 1); }
    return;
  }
  if (j.st === 'flechas') { // los arqueros de las ventanas: cruz que gira
    const dur = p2 ? 2600 : 2100;
    if (e >= 480 && e < 480 + dur && clock >= (j.sigB || 0)) { j.sigB = clock + 170; const br = p2 ? 5 : 4, g = j.dir + 0.4 + (e - 480) / 1000 * (j.n % 2 ? 0.95 : -0.95); J.son('aflecha', 0.35); for (let i = 0; i < br; i++) J.bala(j.x, j.y - 14, g + i / br * TAU, 125, null, {flecha: true, r: 3}); }
    if (e > 480 + dur + 350) pasa('piensa'); return;
  }
  if (j.st === 'giro') { // el soldadito tira todas las palancas: trompo por la sala hasta marearse
    if (!j.hecho) { if (e < 480) { j.dir = a; return; } j.hecho = 1; J.son('jcarga'); j.vx = Math.cos(j.dir) * 170; j.vy = Math.sin(j.dir) * 170; }
    const x = j.x += j.vx * dt, y = j.y += j.vy * dt; J.chocar(j, j.r); const bx = Math.abs(j.x - x) > 0.05, by = Math.abs(j.y - y) > 0.05;
    if (bx || by) { const v = Math.hypot(j.vx, j.vy), g = Math.atan2(yo.y - j.y, yo.x - j.x) + (J.azar() - 0.5) * 0.7; j.vx = Math.cos(g) * v; j.vy = Math.sin(g) * v; if (clock > (j.botaT || 0)) { j.botaT = clock + 220; J.son('jchoque', 0.6); J.temblor(5); const q = J.azar() * TAU; for (let i = 0; i < 7; i++) J.bala(j.x, j.y - 8, q + i / 7 * TAU, 95, 'ladrillo', {gira: 6, vida: 2600}); } }
    if (e > 3500) { cansado('mareo', 2100); J.son('jqueja', 0.8); } return;
  }
  // ---------- el Chef Tizón ----------
  if (j.st === 'salpica') { // salsa ardiendo por el aire: deja charcos de fuego
    const n = p2 ? 3 : 2;
    if (j.hecho < n && e >= 420 + j.hecho * 480) {
      const i = j.hecho++; J.son('gescupe', 0.7);
      for (let q = 0; q < 3; q++) { const g = J.azar() * TAU, l = q ? 26 + J.azar() * 34 : i ? 8 : 0, x = J.limX(yo.x + Math.cos(g) * l), y = J.limY(yo.y + Math.sin(g) * l); J.marca({tipo: 'salsa', x, y, r: 14, dur: 820 + q * 60, dano: 1, ox: j.x, oy: j.y - 26}); J.despues(820 + q * 60, () => J.charco({x, y, r: 13, fuego: 1}, 2500)); }
    }
    if (e > 420 + n * 480 + 650) pasa('piensa'); return;
  }
  if (j.st === 'albondiga') { // la batea con la sartén y rebota en los muros
    const n = p2 ? 3 : 2;
    if (j.hecho < n && e >= 460 + j.hecho * 430) { j.hecho++; J.son('jgolpe', 0.7); J.bala(j.x, j.y - 14, a + (j.hecho - 1.5) * 0.35, p2 ? 165 : 150, 'albondiga', {r: 6, bota: p2 ? 6 : 5, libre: true, vida: 6500}); }
    if (e > 460 + n * 430 + 500) pasa('piensa'); return;
  }
  if (j.st === 'estornuda') { // tres pimientazos que lo empujan hacia atrás
    const c = p2 ? 760 : 900, i = Math.floor(e / c), q = e % c; if (i >= 3) { pasa('piensa'); return; }
    if (q < c * 0.4) j.dir = a;
    if (q >= c * 0.62 && j.hecho === i) { j.hecho++; J.son('g-hechizo', 0.8, 1.3); J.temblor(3); const k = 5 + i % 2 + (p2 ? 1 : 0); for (let w = 0; w < k; w++) J.bala(j.x + Math.cos(j.dir) * 10, j.y - 14, j.dir + (w - (k - 1) / 2) * 0.17, 118 + 16 * (w % 2), null, {orbe: 'fuego'}); }
    if (q >= c * 0.62 && q < c * 0.8) anda(130, j.dir + Math.PI); return;
  }
  if (j.st === 'sarten') { // corre a darte con la sartén
    if (!j.hecho) { if (d > 34 && e < 1100) { anda(p2 ? 135 : 108); j.dir = a; return; } j.hecho = 1; j.pega = e; j.dir = a; const p = {x: j.x + Math.cos(a) * 24, y: j.y + Math.sin(a) * 24}; J.chocar(p, 4); j.dx = p.x; j.dy = p.y; J.marca({tipo: 'circulo', x: p.x, y: p.y, r: 28, dur: p2 ? 480 : 620, dano: 1, jefe: true}); }
    const g = e - j.pega - (p2 ? 480 : 620);
    if (g >= 0 && j.hecho === 1) { j.hecho = 2; J.son('jchoque'); J.temblor(6); J.vfx('aterriza', j.dx, j.dy, 0.7); J.onda(j.dx, j.dy, 0); if (p2) for (let i = 0; i < 8; i++) J.bala(j.dx, j.dy - 4, i / 8 * TAU, 100, null, {orbe: 'fuego', vida: 2200}); }
    if (g > 700) pasa('piensa'); return;
  }
  if (j.st === 'chile') { // le pica: corre como loco dejando fuego, hasta quedar sin aire
    if (e < 420) { j.dir = a; return; }
    if (!j.hecho) { j.hecho = 1; J.son('jrugido', 0.8); }
    let g = a - j.dir; while (g > Math.PI) g -= TAU; while (g < -Math.PI) g += TAU; j.dir += Math.max(-2.1 * dt, Math.min(2.1 * dt, g)); anda(148, j.dir);
    if (clock >= (j.sigB || 0)) { j.sigB = clock + 150; J.charco({x: j.x, y: j.y + 1, r: 11, fuego: 1}, 1900); }
    if (clock >= (j.sigO || 0)) { j.sigO = clock + 520; for (const s of [-1, 1]) J.bala(j.x, j.y - 14, j.dir + s * 1.3, 90, null, {orbe: 'fuego', vida: 2200}); }
    if (e > 3600) { cansado('mareo', 2100); J.son('jqueja', 0.8); } return;
  }
  pasa('piensa');
}
// Fuerza con que el portón te chupa: cada jugador la siente en su pantalla. Rodar la corta.
export function tiron(j, yo, clock, muros = []) { // detrás de una muralla no te alcanza
  if (j?.st !== 'aspira' || j.muerto) return null;
  const e = clock - j.t; if (e < 350 || e > 1950) return null;
  const dx = j.x - yo.x, dy = j.y - yo.y, d = Math.hypot(dx, dy); if (d < 8 || tapa(muros, yo.x, yo.y, j.x, j.y)) return null;
  const v = 34 + 16 * Math.min(1, (e - 350) / 900); return [dx / d * v, dy / d * v]; // siempre más lento que caminar (72)
}

const largo = {salto: 420};
export function cuadroDe(j, clock) { // [animación, cuadro]
  const e = clock - j.t, v = (ms, n = 6) => Math.floor(clock / ms) % n;
  if (j.muerto) return ['muere', Math.min(5, Math.floor((clock - j.muerto) / 170))];
  const deRey = esDelRey(j.st) && cuadroRey(j, clock); if (deRey) return deRey;
  switch (j.st) {
    case 'cambia': return j.hoja === 'chef' ? ['come', Math.min(5, Math.floor(e / 170))] : j.hoja === 'torre' ? ['mareo', v(80)] : ['llama', Math.min(3, Math.floor(e / 130))];
    case 'corona': return ['corona', e < 250 ? 0 : e < AVISO.corona ? 1 : e < AVISO.corona + 180 ? 2 : 3 + v(110, 3)];
    case 'huesos': { const c = j.f2 ? 330 : 430, q = e - AVISO.huesos + c; return ['huesos', (Math.floor(q / c) % 2 ? 0 : 3) + (q % c < 170 && e > AVISO.huesos ? 2 : q % c < 280 ? 0 : 1)]; }
    case 'salto': return ['salto', e < largo.salto ? 0 : e < 560 ? 1 : e < 1000 ? 2 + v(110, 2) : e < 1350 ? 4 : 5];
    case 'cabeza': return j.cuerpo ? ['cabeza', v(90)] : ['llama', Math.min(3, Math.floor(e / 130))];
    case 'canon': { const q = (e - 380 + 420) % 420; return ['canon', e < 380 ? (e < 200 ? 0 : 3) : q < 160 ? 1 : q < 280 ? 2 : 3]; }
    case 'aspira': return ['aspira', e < 250 ? 0 : e < 2000 ? 1 + v(100, 3) : (e - 2000) % 260 < 170 ? 4 : 5];
    case 'marcha': { const c = j.f2 ? 640 : 760, q = e % c; return ['marcha', e > 3 * c ? 5 : q < 140 ? 0 : q < 220 ? 1 : q < c - 40 ? 2 + v(90, 2) : 4]; }
    case 'flechas': return ['flechas', e < 480 ? Math.min(2, Math.floor(e / 160)) : 2 + v(120, 2)];
    case 'muralla': return ['muralla', e < 160 ? 0 : e < 320 ? 1 : e < 480 ? 2 : e < 640 ? 3 : e < 480 + TORRE.aviso ? 4 : 5];
    case 'desfile': return ['muralla', e < 160 ? 0 : e < 620 ? 1 + v(110, 2) : e < 900 ? 3 : e < 1200 ? 4 : 5];
    case 'giro': return e < 480 ? ['marcha', v(90, 2)] : ['giro', v(55)];
    case 'salpica': { const q = (e - 420 + 480) % 480; return ['salpica', e < 200 ? 0 : q < 170 && e > 420 ? 2 : 1]; }
    case 'albondiga': { const q = (e - 460 + 430) % 430; return ['albondiga', e < 200 ? 0 : q < 170 && e > 460 ? 2 : 1]; }
    case 'estornuda': { const c = j.f2 ? 760 : 900, q = e % c / c; return ['estornuda', q < 0.2 ? 0 : q < 0.42 ? 1 : q < 0.62 ? 2 : q < 0.82 ? 3 : 4]; }
    case 'sarten': { if (!j.hecho) return ['quieta', v(70)]; const g = e - j.pega - (j.f2 ? 480 : 620); return ['sarten', g < -200 ? 1 : g < 0 ? 2 : g < 300 ? 3 : g < 550 ? 4 : 5]; }
    case 'chile': return e < 420 ? ['come', 3 + v(80, 2)] : ['chile', v(70)];
    case 'duerme': case 'mareo': return [j.st, v(j.st === 'duerme' ? 190 : 110)];
  }
  return j.hurt && clock - j.hurt < 100 && !j.entrando ? ['muere', 0] : ['quieta', v(125)];
}
export function dibujarJefe(ctx, im, maz, j, clock, izq, sombra, cosas) {
  const Q = JEFES[maz]; j.hoja = Q.hoja; if (!im) return;
  const pinta = (n, f, x, y, flip) => { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(Math.round(x), Math.round(y + 2)); if (flip) ctx.scale(-1, 1); const [cw, ch, px, py] = Q.celda || [W, H, PX, PY]; ctx.drawImage(im, f * cw, (Q.filas.indexOf(n) + (j.f2 ? Q.filas.length : 0)) * ch, cw, ch, -px, -py, cw, ch); ctx.restore(); };
  const [n, f] = cuadroDe(j, clock), z = Math.round(j.muerto ? 0 : j.z || 0);
  ctx.save();
  if (j.muerto) ctx.globalAlpha = Math.max(0, Math.min(1, 1 - (clock - j.muerto - 1700) / 700));
  if (j.cuerpo && !j.muerto) { sombra(j.cuerpo.x, j.cuerpo.y, 17); pinta('cuerpo', Math.floor(clock / 90) % 6, j.cuerpo.x, j.cuerpo.y, Math.cos(clock / 700) < 0); }
  const sale = j.muerto ? null : asoma(j, clock); // metido en una tumba: solo lo que asoma
  if (sale !== null) { if (j.hurt && clock - j.hurt < 90) ctx.filter = 'brightness(1.7)'; if (sale > 0) recorte(ctx, j.x, j.y, () => pinta(n, f, j.x, j.y + 20 + (1 - sale) * 62, izq)); ctx.restore(); return; }
  sombra(j.x, j.y, n.startsWith('trono') ? 32 : Math.max(6, (n === 'cabeza' ? 8 : 14) * (Q.esc || 1) - z * 0.12));
  if (j.hurt && clock - j.hurt < 90 && !j.muerto) ctx.filter = 'brightness(1.7)';
  if (n.startsWith('trono')) dibujarTrono(ctx, cosas?.['rey-trono'], j, n, f, izq); else pinta(n, f, j.x, j.y - z, izq);
  ctx.restore();
}
// Retrato: 0 y 1 habla, 2 cansado, 3 susto, 4 y 5 segunda fase
export const caraDe = (t, listo, f2) => (f2 ? (t < 700 ? 3 : listo ? 4 : 4 + Math.floor(t / 120) % 2) : listo ? 0 : Math.floor(t / 120) % 2);
