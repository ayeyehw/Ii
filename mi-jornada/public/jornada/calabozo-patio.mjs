// El patio de práctica por dentro: la sala, los muñecos, el gong, el estante de armas y la prueba de 20 segundos.
// El combate es el del calabozo (calabozo.js); aquí va solo lo que cambia. Las reglas están en plaza-patio.mjs.
import {PATIO, FAMS_PATIO, PATIO_MS, BLANCOS, MEDALLAS, medallaDe, esFamPatio} from './plaza-patio.mjs';
import {momento} from './plaza/nueva/escena.js?v=4';

const TAB = {x: 192, y: 60}, GONG = {x: 84, y: 61}, ESTANTE = {x: 298, y: 60}, ANTORCHAS = [[46, 63], [342, 63]], SALIDA = 192;
const CUENTA = 2100, VENTANA = 3000; // la cuenta de tres y cuánto mira hacia atrás el daño por segundo
export const SALA_PATIO = {id: 0, gx: 0, gy: 0, tipo: 'patio', tema: 'piedra', pilares: [], jarrones: [], monstruos: [], troneras: [], interruptor: [GONG.x, GONG.y + 3]};
export const MUNECO = {hp: 6, vel: 0, r: 8, dano: 0, esc: 1.8}; // hp: solo para el aguante; nunca se cae
const METAL = [['#5a2c22', '#b06a3c', '#e8a878'], ['#3d4266', '#8c96bc', '#e2e8fa'], ['#6a3a18', '#e8a53a', '#fff0a4']], VACIA = ['#2a1e38', '#3a2c4c', '#4a3a5e'];
const DISCO = ['..ooo..', '.obbbo.', 'obccbbo', 'obcbbbo', 'obbbbbo', '.obbbo.', '..ooo..'];
const PAJA = {muneco: ['#fdeeb4', '#eec878', '#a06c42'], pollo: ['#fdea94', '#f6c250', '#a85a30'], diana: ['#e8d4c8', '#c28c66', '#88384e']};
const num = (d) => String(Math.round(d * 10) / 10).replace('.', ',');
const alguno = (l) => l[Math.floor(Math.random() * l.length)];
const HOLA = ['Volviste. Yo sigo aquí, por la estaca.', 'Hoy me cambiaron la paja. Se nota poco.', 'El pollo dice que no te tiene miedo. Yo no dije nada.', 'Pasa. Total, me van a coser igual.'];

export function crearPatio(d) {
  const {ctx, cv, S, G, TEMPLATES, pixelText, pixelBox, send, j} = d;
  const im = {}, carga = (k, u) => { const i = new Image(); i.onload = () => { im[k] = i; }; i.src = u; };
  carga('fondo', './plaza/nueva/patio.png?v=1'); carga('cosas', './plaza/nueva/cosas.png?v=4');
  let jp = null, jc = null; fetch('./plaza/nueva/patio.json?v=1').then((r) => r.json()).then((q) => { jp = q.spr; }).catch(() => {}); fetch('./plaza/nueva/cosas.json?v=4').then((r) => r.json()).then((q) => { jc = q.spr; }).catch(() => {});
  let fam = 'espada'; try { const k = localStorage.getItem('pz-patio-fam'); if (esFamPatio(k)) fam = k; } catch { /* sin memoria */ }
  let prueba = null, fin = null, golpes = [], bits = [], gongT = -1e9, cerca = true, notas = 0;
  const QUIEN = {nombre: 'El de paja', cara: (x, y, s) => { const q = jc?.muneco; if (!q || !im.cosas) return; const [a, b] = q.f[0], k = Math.max(1, Math.round(s / 26)); ctx.drawImage(im.cosas, a + 11, b, 26, 26, Math.round(x - 13 * k), Math.round(y - 25 * k), 26 * k, 26 * k); }};
  const mio = (k = fam) => S.records?.mio?.[k] || 0, nombre = () => S.players?.get(S.me)?.name || 'Tú';
  const cosa = (q, img, f, x, y, m) => { if (!q || !img) return; const [a, b] = q.f[f] || q.f[0]; if (m) { ctx.save(); ctx.translate(Math.round(x), 0); ctx.scale(-1, 1); ctx.drawImage(img, a, b, q.w, q.h, -q.ox - 1, Math.round(y) - q.oy, q.w, q.h); ctx.restore(); } else ctx.drawImage(img, a, b, q.w, q.h, Math.round(x) - q.ox, Math.round(y) - q.oy, q.w, q.h); };
  const blancas = {}; // la silueta clara del instante del golpe
  const blanca = (t, f) => blancas[t + f] ||= (() => { const q = jc[t], c = document.createElement('canvas'); c.width = q.w; c.height = q.h; const x = c.getContext('2d'); x.drawImage(im.cosas, q.f[f][0], q.f[f][1], q.w, q.h, 0, 0, q.w, q.h); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff6e0'; x.fillRect(0, 0, q.w, q.h); return c; })();
  const medalla = (x, y, p, n) => { const [o, b, c] = n > 0 ? METAL[n - 1] : VACIA, C = {o, b, c}; DISCO.forEach((l, r) => [...l].forEach((ch, i) => { if (C[ch]) { ctx.fillStyle = C[ch]; ctx.fillRect(Math.round(x + (i - 3.5) * p), Math.round(y + (r - 3.5) * p), Math.ceil(p), Math.ceil(p)); } })); };
  const arma = () => PATIO[fam].arma;

  function entrar() {
    for (const b of BLANCOS) j.nace('muneco', b.x, b.y, {prac: 1, tipo: b.t, x0: b.x, y0: b.y, r: b.r, hp: 1e6, max: 1e6, naciendo: 0});
    send({t: 'records'});
    let primera = false; try { primera = !localStorage.getItem('pz-patio'); localStorage.setItem('pz-patio', '1'); } catch { /* sin memoria */ }
    j.despues(900, () => { if (!prueba) j.hablar(QUIEN, primera ? 'Soy el de paja. Cuando suena el gong, cuento tus golpes por veinte segundos. No es personal.' : alguno(HOLA), primera ? 6500 : 3800); });
  }
  function gong() {
    const t = j.clock(); if (t - gongT < 700) return; gongT = t;
    j.son('c-campana', 0.9, 0.62); j.tiembla(3); j.brillo('ondaOro', GONG.x, GONG.y - 26, 0.8, {crece: 2.2, ms: 16});
    if (prueba) return;
    fin = null; prueba = {st: 'cuenta', t0: t, n: 4, total: 0}; j.callar();
  }
  function golpe(e, n, crit, a) {
    const t = j.clock(); e.hitT = t; e.hitA = a; golpes.push([t, n]);
    for (let i = 0, m = crit ? 9 : 4; i < m && bits.length < 90; i++) bits.push({x: e.x + (Math.random() - 0.5) * 12, y: e.y, z: 14 + Math.random() * 18, vx: Math.cos(a) * (20 + Math.random() * 60) + (Math.random() - 0.5) * 50, vy: (Math.random() - 0.5) * 26, vz: 30 + Math.random() * 60, c: PAJA[e.tipo][i % 3], l: 1 + (i % 3), t0: t});
    if (prueba?.st === 'va') { prueba.total += n; prueba.pop = t; }
  }
  // tras cada golpe se mecen y vuelven a su huella; si una maniobra los tiene en el aire o en la mano, espera
  function mueve(m, dt) {
    const t = j.clock(); m.hp = m.max; m.izq = false;
    if (m.enMano || m.vuela || m.alz > 0) { m.fuera = t; m.kx = m.ky = 0; return; }
    m.x += m.kx * dt * 0.4; m.y += m.ky * dt * 0.4; m.kx *= 0.82; m.ky *= 0.82; j.choca(m);
    if (t - (m.fuera || -1e9) < 450) return;
    const k = 1 - Math.exp(-dt * 6); m.x += (m.x0 - m.x) * k; m.y += (m.y0 - m.y) * k;
  }
  function paso(dt) {
    const t = j.clock(), yo = j.yo(); golpes = golpes.filter(([q]) => t - q < VENTANA);
    for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= 230 * dt; if (b.z <= 0) { b.z = 0; b.vx *= 0.8; b.vy *= 0.8; b.vz = 0; } } bits = bits.filter((b) => t - b.t0 < 1900);
    if (prueba) {
      const p = prueba, e = t - p.t0;
      if (p.st === 'cuenta') { const n = Math.ceil((CUENTA - e) / 700); if (n < p.n && n > 0) { p.n = n; j.son('conteo', 0.7); } if (e >= CUENTA) { Object.assign(p, {st: 'va', t0: t, s: 99}); j.parte(); send({t: 'patio', k: 'va', fam}); j.son('c-campana', 0.7, 0.9); } }
      else { const s = Math.ceil((PATIO_MS - e) / 1000); if (s < p.s) { p.s = s; if (s <= 5 && s > 0) j.son('conteo', 0.5, 1 + (5 - s) * 0.08); } if (e >= PATIO_MS) acaba(); }
      return;
    }
    const lejos = Math.hypot(yo.x - ESTANTE.x, (yo.y - ESTANTE.y - 4) * 1.4); if (lejos > 34) cerca = false; else if (lejos < 22 && !cerca) { cerca = true; elegir(); }
    if (Math.abs(yo.x - SALIDA) < 17 && yo.y > 203 && j.baja()) j.salir();
  }
  function acaba() {
    const d2 = Math.round(prueba.total), antes = mio(), mejor = d2 > antes, med = medallaDe(fam, d2); prueba = null; gongT = j.clock();
    fin = {t0: j.clock(), d: d2, mejor, med: med > medallaDe(fam, antes) ? med : 0, antes, puesto: 0, coins: 0}; send({t: 'patio', k: 'fin', fam, d: d2}); j.suelta();
    j.son('c-campana', 0.9, 0.62); j.son(mejor ? 'fanfarria' : 'estrella', 0.8); j.brillo('ondaOro', GONG.x, GONG.y - 26, 0.8, {crece: 2.2, ms: 16}); if (mejor) j.tiembla(5);
    j.despues(2600, () => { if (prueba) return; j.hablar(QUIEN, !d2 ? 'Cero. Gracias.' : fin?.med === 3 ? `${d2}. Voy a necesitar paja nueva.` : mejor && antes ? `${d2}. Antes eran ${antes}. Lo sentí en la estaca.` : mejor ? `${d2}. Lo anoto en la madera, para que nadie se olvide.` : alguno([`${d2}. Has pegado mejor.`, `${d2}. El pollo se quedó dormido.`, `${d2}. Te faltaron ${antes - d2 + 1}.`]), 3600); });
  }
  function elegir() {
    if (prueba) return;
    j.callar();
    j.menu({grilla: true, titulo: 'Elige tu arma de prueba', pausa: true, sel: FAMS_PATIO.indexOf(fam), cartas: FAMS_PATIO.map((k) => ({k: 'patio', fam: k})), fn: (c) => { fam = c.fam; try { localStorage.setItem('pz-patio-fam', fam); } catch { /* sin memoria */ } fin = null; j.usar(arma()); j.son('estrella', 0.5, 1.2); }});
  }
  function msg(m) {
    if (m.t !== 'patio') return false;
    if (fin && m.fam === fam) { fin.puesto = m.puesto; fin.coins = m.coins; fin.mejor = m.d > m.antes; } setTimeout(() => send({t: 'records'}), 650);
    return true;
  }

  // ---------- dibujo ----------
  const suelo = () => { ctx.fillStyle = '#1a1030'; ctx.fillRect(-40, -40, 464, 304); if (im.fondo) ctx.drawImage(im.fondo, 0, 0, 384, 224, 0, 0, 384, 224); };
  function tabla() { // la lista de esta arma; en plena prueba tu número va subiendo entre los nombres
    let l = (S.records?.patio?.[fam] || []).map((e) => ({n: e.name, d: e.d}));
    if (prueba?.st === 'va') { const yo = nombre(); l = l.filter((e) => e.n !== yo); l.push({n: 'Tú', d: Math.round(prueba.total), v: 1}); l.sort((a, b) => b.d - a.d || (a.v ? 1 : -1)); }
    l = l.map((e, i) => ({...e, i: i + 1})); const v = l.findIndex((e) => e.v), a = v < 0 ? 0 : Math.max(0, Math.min(v - 1, l.length - 3)); return l.slice(a, a + 3);
  }
  function tablero() {
    if (!jp || !im.fondo) return; cosa(jp.tablero, im.fondo, 0, TAB.x, TAB.y);
    const x0 = TAB.x - 63, x1 = TAB.x + 63, y0 = TAB.y - 45, txt = (s, x, y, z, fill, align) => pixelText(ctx, s, x, y, z, {fill, stroke: null, align}), prox = medallaDe(fam, mio());
    txt(PATIO[fam].nom, x0, y0 + 1, 8, '#f6c448', 'left'); if (prox < 3) { txt(String(PATIO[fam].med[prox]), x1 - 9, y0 + 1, 7, '#c8adb2', 'right'); medalla(x1 - 3.5, y0 - 2, 1, prox + 1); } else for (let i = 0; i < 3; i++) medalla(x1 - 3.5 - i * 8, y0 - 2, 1, 3 - i);
    const l = tabla(); if (!l.length) txt('Nadie ha firmado aquí.', TAB.x, y0 + 20, 7, '#9a7c94', 'center');
    l.forEach((e, i) => { const y = y0 + 11 + i * 9.5, c = e.v ? '#fff3a0' : ['#f6d59a', '#d0d6ee', '#dca078'][e.i - 1] || '#c8adb2'; txt(String(e.i), x0 + 3, y, 7, c, 'center'); txt(e.n.length > 16 ? e.n.slice(0, 15) + '.' : e.n, x0 + 10, y, 7, e.v ? c : '#f2e6d0', 'left'); txt(String(e.d), x1, y, 7, c, 'right'); });
  }
  function cosas(l) {
    const t = j.clock(), f = Math.floor(t / 130), g = t - gongT;
    l.push({y: 40, d: tablero}, {y: ESTANTE.y, d: () => { cosa(jc?.armero, im.cosas, 0, ESTANTE.x, ESTANTE.y); }}, {y: GONG.y, d: () => cosa(jp?.gong, im.fondo, g < 1300 ? [1, 2, 1, 2, 3, 2, 3, 0][Math.floor(g / 165)] || 0 : 0, GONG.x, GONG.y)});
    ANTORCHAS.forEach(([x, y], i) => l.push({y, d: () => cosa(jc?.antorcha, im.cosas, (f + i * 2) % 4, x, y)}));
    for (const b of bits) l.push({y: b.y, d: () => { const q = t - b.t0; if (q > 1500 && Math.floor(q / 60) % 2) return; ctx.fillStyle = b.c; ctx.fillRect(Math.round(b.x), Math.round(b.y - b.z), b.l, 1); }});
    if (!prueba && t % 4600 < 260 && jp) l.push({y: GONG.y + 1, d: () => { const k = Math.floor(t % 4600 / 65), x = GONG.x - 6 + k * 3, y = GONG.y - 30 + k * 3; ctx.fillStyle = '#fff6d8'; ctx.fillRect(x, y - 1, 1, 3); ctx.fillRect(x - 1, y, 3, 1); }}); // el gong brilla de a ratos
  }
  function dibujaMuneco(m) {
    const q = jc?.[m.tipo]; if (!q || !im.cosas) return; const e = j.clock() - (m.hitT ?? -1e9), n = q.f.length, f = e < 440 ? [1, 2, 1, 2, n > 3 ? 3 : 1, 0][Math.floor(e / 75)] || 0 : 0, izq = Math.cos(m.hitA || 0) < 0 && e < 440;
    cosa(q, im.cosas, f, m.x, m.y, izq); if (e < 45) { const c = blanca(m.tipo, f); ctx.save(); ctx.globalAlpha = 0.5; ctx.translate(Math.round(m.x), 0); if (izq) ctx.scale(-1, 1); ctx.drawImage(c, izq ? -q.ox - 1 : -q.ox, Math.round(m.y) - q.oy); ctx.restore(); }
  }
  function luz() { // la misma hora que en la Plaza; de noche alumbran las dos antorchas
    const M = momento(d.hora()), t = j.clock(); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgb(${M.color.map((v) => Math.round(v + (255 - v) * 0.12))})`; ctx.fillRect(-60, -60, 504, 344);
    if (M.luces > 0.02) { ctx.globalCompositeOperation = 'lighter'; for (const [x, y, r, a] of [...ANTORCHAS.map(([x, y], i) => [x, y - 30, 118 + Math.sin(t / 90 + i * 2) * 5, 0.27]), [TAB.x, 40, 100, 0.12]]) { const g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(255,190,110,${a * M.luces})`); g.addColorStop(1, 'rgba(255,140,60,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); } }
    ctx.restore();
  }
  function placa(cx, y, w, h, u) { const p = Math.max(2, Math.round(u * 0.5)); pixelBox(ctx, Math.round(cx - w / 2), Math.round(y), Math.round(w), Math.round(h), p, {fill: '#3a2030', line: '#c28c66', shade: '#28152e'}); return p; }
  function hud(u) {
    const t = j.clock(), cx = cv.width / 2, T = (s, x, y, z, fill = '#fff6e4', align = 'center', stroke = '#1a1030') => pixelText(ctx, s, x, y, z, {fill, stroke, px: Math.max(1, z / 12), align}), y0 = u * 3;
    if (prueba?.st === 'cuenta') { const e = t - prueba.t0, n = Math.max(1, Math.ceil((CUENTA - e) / 700)), k = (e % 700) / 700; T(String(n), cx, cv.height * 0.42, u * (26 - 8 * Math.min(1, k * 4)), '#f6c448'); return; }
    if (prueba) {
      const e = t - prueba.t0, q = Math.max(0, 1 - e / PATIO_MS), w = Math.min(cv.width * 0.52, u * 74), p = placa(cx, y0, w, u * 17, u), pop = t - (prueba.pop ?? -1e9) < 110 ? 1.14 : 1, apura = q < 0.25, s = Math.ceil(q * PATIO_MS / 1000);
      T(num(prueba.total).split(',')[0], cx, y0 + u * 9.6, u * 8.4 * pop, prueba.total > mio() && mio() ? '#fff3a0' : '#fff6e4'); T(`${s} s`, cx + w / 2 - p * 4, y0 + u * 9, u * 4.4, apura ? '#ff8a7a' : '#d9c08a', 'right'); if (mio()) T(String(mio()), cx - w / 2 + p * 4, y0 + u * 9, u * 4.4, '#d9c08a', 'left');
      const bw = w - p * 8, by = Math.round(y0 + u * 12.2), bh = Math.max(p, Math.round(u * 1.8)); ctx.fillStyle = '#1a1030'; ctx.fillRect(Math.round(cx - bw / 2), by, Math.round(bw), bh); ctx.fillStyle = apura ? '#e8706e' : '#f6c448'; ctx.fillRect(Math.round(cx - bw / 2), by, Math.round(bw * q), bh); return;
    }
    if (fin) { const e = t - fin.t0; if (e > 5200) { fin = null; return; }
      const a = Math.min(1, e / 700), n = Math.round(fin.d * (1 - (1 - a) ** 3)), sale = e > 4800 ? (e - 4800) / 400 : 0, l = [fin.med ? `Medalla de ${MEDALLAS[fin.med - 1].toLowerCase()}` : null, fin.mejor && fin.d ? (fin.puesto === 1 ? 'Tu nombre va primero en la madera' : fin.antes ? `Récord tuyo: antes ${fin.antes}` : 'Tu primera marca') : `Tu récord: ${fin.antes}`, fin.coins ? `+${fin.coins} monedas` : null].filter(Boolean), h = u * (18 + l.length * 5.2), w = Math.min(cv.width * 0.8, u * 82), y = y0 + u * 2 - sale * (h + u * 8);
      placa(cx, y, w, h, u); T(String(n), cx, y + u * 13.5, u * 12 * (e > 640 && e < 800 ? 1.15 : 1), fin.mejor ? '#fff3a0' : '#fff6e4'); if (e > 700) { if (fin.med) { const z = Math.max(2, Math.round(u * 1.2)); medalla(cx - w / 2 + z * 7, y + u * 9.5, z, fin.med); medalla(cx + w / 2 - z * 7, y + u * 9.5, z, fin.med); } l.forEach((s, i) => T(s, cx, y + u * (19.5 + i * 5.2), u * 3.7, i === 0 && fin.med ? METAL[fin.med - 1][2] : '#e8d4c8')); }
      return;
    }
    if (golpes.length) { const s = golpes.reduce((q, [, n]) => q + n, 0) / Math.max(1, Math.min(VENTANA, t - golpes[0][0]) / 1000), w = u * 44; placa(cx, y0, w, u * 9, u); T(`${num(s)} por segundo`, cx, y0 + u * 6, u * 3.9); }
  }
  function grilla(u, el, ent) { // el estante: cada familia con su arma, tus medallas y tu marca
    ctx.fillStyle = `rgba(18,9,24,${0.6 * ent})`; ctx.fillRect(0, 0, cv.width, cv.height);
    const n = el.cartas.length, parado = cv.height > cv.width, cols = el.cols = parado ? 3 : 6, filas = Math.ceil(n / cols), gap = u * 2.2, T = (s, x, y, z, fill = '#fff6e4', align = 'center') => pixelText(ctx, s, x, y, z, {fill, stroke: '#1a1030', px: Math.max(1, z / 12), align});
    const cw = Math.min((cv.width * 0.92 - gap * (cols - 1)) / cols, u * 25), ch = Math.min(cw * 1.02, (cv.height * 0.66 - gap * (filas - 1)) / filas), y0 = cv.height * (parado ? 0.17 : 0.18) + (1 - ent) * u * 8, p = Math.max(2, Math.round(u * 0.4));
    T(el.titulo, cv.width / 2, y0 - u * 5, u * 5.4, '#f6c448'); el.cajas = [];
    el.cartas.forEach((c, i) => {
      const f = Math.floor(i / cols), enF = Math.min(cols, n - f * cols), x = Math.round(cv.width / 2 - (enF * cw + (enF - 1) * gap) / 2 + (i % cols) * (cw + gap)), y = Math.round(y0 + f * (ch + gap)), sel = i === el.sel, d2 = mio(c.fam), md = medallaDe(c.fam, d2);
      el.cajas.push({x, y, w: cw, h: ch}); pixelBox(ctx, x, y, Math.round(cw), Math.round(ch), p, {fill: sel ? '#5a3448' : '#341c36', line: sel ? '#f6c448' : '#774a4a', shade: '#1e0f28'});
      const fr = G.objMap?.[TEMPLATES[PATIO[c.fam].arma]?.icon]; if (fr && G.obj) { const z = Math.max(1, Math.floor(ch * 0.5 / Math.max(fr[2], fr[3]))); ctx.imageSmoothingEnabled = false; ctx.drawImage(G.obj, fr[0], fr[1], fr[2], fr[3], Math.round(x + cw / 2 - fr[2] * z / 2), Math.round(y + ch * 0.36 - fr[3] * z / 2 - (sel ? Math.round(Math.abs(Math.sin(performance.now() / 260)) * p) : 0)), fr[2] * z, fr[3] * z); }
      const z = Math.max(1, Math.round(ch / 52)); for (let q = 0; q < 3; q++) medalla(x + p * 3 + z * 3.5 + q * z * 8, y + ch - p * 3 - z * 3.5, z, q < md ? q + 1 : 0); if (d2) T(String(d2), x + cw - p * 3, y + ch - p * 3, Math.min(u * 3.8, ch * 0.2), '#f2e6d0', 'right');
    });
    const c = el.cartas[el.sel], q = PATIO[c.fam], y = y0 + filas * (ch + gap) + u * 4.6, md = medallaDe(c.fam, mio(c.fam)); T(q.nom, cv.width / 2, y, u * 4.8, '#f6c448'); const z = Math.max(2, Math.round(u * 0.55)); q.med.forEach((m, i) => { const x = cv.width / 2 + (i - 1) * u * 19 - u * 4; medalla(x, y + u * 5.4, z, i < md ? i + 1 : 0); T(String(m), x + z * 5.5, y + u * 6.8, u * 3.8, METAL[i][2], 'left'); });
  }
  return {entrar, gong, golpe, mueve, paso, elegir, msg, suelo, cosas, dibujaMuneco, luz, hud, grilla, arma, enPrueba: () => !!prueba, estado: () => ({fam, st: prueba?.st || null, total: prueba?.total ?? fin?.d ?? null, fin: fin && {...fin}}), pon: (k) => { fam = k; j.usar(arma()); }};
}
