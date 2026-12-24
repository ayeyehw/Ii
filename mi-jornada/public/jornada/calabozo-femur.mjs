// Fémur en cada pantalla: el perro del Rey, su hueso, la correa y las pantuflas. La pelea la piensa calabozo-bata.mjs en la pantalla del anfitrión;
// aquí cada quien los dibuja y decide si lo tocaron. A Fémur también se le pega (comparte la vida con el Rey), y al hueso, para mandarlo lejos.
import {BATA, PEGA_CAN, FILAS_CAN, panEn, huesoEn, mandarHueso, orilla, vueltaDe, cuadroCan, cuadroBata} from './calabozo-bata.mjs';
const W = 128, H = 116, PX = 64, PY = 92, TAU = Math.PI * 2;
// de dónde sale la correa: el collar de Fémur y la mano del Rey (hacia dónde mira, y a qué altura del piso)
const COLLAR = {anda: [15, 27], corre: [15, 31], roe: [12, 17], aulla: [11, 36], mareo: [13, 27], frena: [14, 28]}, GIRA = [[19, 28], [-2, 29], [-16, 38], [-16, 38], [0, 41], [16, 41]];
const MANO = {quieta: [-10, 20], lanza: [-9, 20], correa: [13, 30], enredo: [0, 20], tumbado: [-10, 9], descalzo: [-10, 21], vuela: [18, 16], salta: [8, 44]};
const ROJO = ['#1a0e1c', '#8a1c38', '#ea4a5e'], VIVA = ['#3a0a1c', '#ff5a4a', '#ffe0a0'];

export function crearFemur(J) { // J: lo del calabozo que hace falta, leído en vivo
  const c = () => J.clock(); let perro = null, hueso = null, vis = null, resto = null, antes = null, polvo = 0;
  const hay = (j) => !!(j && j.var && j.can);
  const nuevo = (j) => { perro = Object.assign(Object.create(j), {dueno: j, x: j.can.x, y: j.can.y, r: 13, esc: 1.25}); hueso = {jefe: true, hueso: 1, x: 0, y: 0, r: 9, esc: 0.5, hp: 1, max: 1, st: ''}; vis = {x: j.can.x, y: j.can.y}; antes = null; resto = null; };
  const libre = (j) => j.hue && !j.muerto && huesoEn(j.hue, c()).libre;
  // ---------- dónde está cada cosa ahora ----------
  function mueve(j, dt) {
    const k = j.can, e = c() - j.t;
    if (j.st === 'barre' && e >= BATA.barre.junta) { const r = vueltaDe(e - BATA.barre.junta, j.f2); [vis.x, vis.y] = orilla(j.g0 + j.giro * r.g, r.k); return; } // la vuelta sale del reloj: igual y pareja en todas las pantallas
    const dx = k.x - vis.x, dy = k.y - vis.y, f = J.manda() || Math.hypot(dx, dy) > 90 ? 1 : Math.min(1, dt * 15); vis.x += dx * f; vis.y += dy * f;
  }
  const izqRey = (j) => (j.mont || j.tira || j.st === 'bota' || j.st === 'barre' || j.st === 'aulla' ? !!j.izq : J.yo().x < j.x);
  function puntas(j) { // la mano y el collar: [x, y del piso, altura]
    const [n] = cuadroBata(j, c()), m = MANO[n] || MANO.quieta, s = izqRey(j) ? -1 : 1, [a, f, flip] = cuadroCan(j.can, c()), g = a === 'cola' ? GIRA[f] : COLLAR[a] || COLLAR.anda, q = flip ? -1 : 1;
    return [[j.x + m[0] * s, j.y, m[1] + (j.z || 0)], [vis.x + g[0] * q, vis.y, g[1]]];
  }
  function toca(j, dt) { // lo que te pega a ti
    const yo = J.yo(); if (yo.hp <= 0) return;
    if (!j.mont && !j.abierto && PEGA_CAN[j.can.st] && Math.hypot(vis.x - yo.x, vis.y - yo.y) < 15) J.herirme(1, perro);
    if (j.st === 'barre' && antes) { // la correa: de a pasos cortos, para que en un teléfono lento no se salte a nadie
      const r = vueltaDe(c() - j.t - BATA.barre.junta, j.f2); if (r.viva && !r.frena) for (let n = Math.max(1, Math.ceil(Math.hypot(vis.x - antes.x, vis.y - antes.y) / 7)), i = 1; i <= n; i++) {
        const dx = antes.x + (vis.x - antes.x) * i / n - j.x, dy = antes.y + (vis.y - antes.y) * i / n - j.y, l2 = dx * dx + dy * dy || 1, k = ((yo.x - j.x) * dx + (yo.y - j.y) * dy) / l2; if (k < 0.06 || k > 0.98) continue;
        const x = j.x + dx * k, y = j.y + dy * k; if (Math.hypot(yo.x - x, yo.y - y) < 6) { J.herirme(1, {x: x - dy * 0.2 * j.giro, y: y + dx * 0.2 * j.giro, quien: 'j:cripta2'}); break; } }
    }
    for (const p of j.pan || []) { const q = panEn(p, c()); if (q && Math.hypot(q[0] - yo.x, q[1] - yo.y) < BATA.pantufla.r + 5) J.herirme(0.5, {x: q[0], y: q[1], quien: 'j:cripta2'}); }
  }
  function adios(j, dt) { // el Rey queda hecho un montón de huesos y Fémur, feliz, elige uno
    if (!resto) { if (j.mont) { vis.x = j.x; vis.y = j.y + 2; } const s = vis.x < j.x ? -1 : 1; resto = {st: 'mareo', t: c(), izq: s < 0 ? 0 : 1, x: vis.x, y: vis.y, dx: 192 + s * 131, dy: 148, va: 0}; // a un lado, lejos del portal y de lo que suelta
      J.son('jqueja', 0.4, 1.9); }
    const R = resto, e = c() - R.t; if (R.st === 'mareo' && e > 900) { R.st = 'anda'; R.t = c(); }
    if (R.st === 'anda') { const dx = R.dx - R.x, dy = R.dy - R.y, l = Math.hypot(dx, dy), k = l > 1 ? Math.min(1, 62 * dt / l) : 1; R.x += dx * k; R.y += dy * k; R.va = l > 2 ? 1 : 0; if (R.va && Math.abs(dx) > 2) R.izq = dx < 0 ? 1 : 0; if (!R.va) { R.st = 'roe'; R.t = c(); R.izq = R.x > j.x ? 1 : 0; J.son('g-crack', 0.5, 1.5); } }
  }
  // ---------- dibujo ----------
  function pinta(k, x, y, z = 0) {
    const im = J.cosas()?.femur, ctx = J.ctx(), [n, f, flip] = cuadroCan(k, c()); J.sombra(x, y, 17); if (!im) return; const j = J.jefe();
    ctx.save(); ctx.imageSmoothingEnabled = false; if (j?.hurt && c() - j.hurt < 90 && !j.muerto) ctx.filter = 'brightness(1.7)'; ctx.translate(Math.round(x), Math.round(y + 2 - z)); if (flip) ctx.scale(-1, 1); ctx.drawImage(im, f * W, FILAS_CAN.indexOf(n) * H, W, H, -PX, -PY, W, H); ctx.restore();
  }
  // Una cuerda al pixel: l = [[x, y], ...]. Tres pasadas (borde, cuerpo y brillo), cada una de un solo trazo
  function soga(l, col, brillo) {
    const ctx = J.ctx(), px = []; for (let i = 1; i < l.length; i++) { const [x0, y0] = l[i - 1], [x1, y1] = l[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let q = 0; q < n; q++) px.push(Math.round(x0 + (x1 - x0) * q / n), Math.round(y0 + (y1 - y0) * q / n)); }
    ctx.fillStyle = col[0]; ctx.beginPath(); for (let i = 0; i < px.length; i += 4) ctx.rect(px[i] - 1, px[i + 1] - 1, 4, 4); ctx.fill('nonzero');
    ctx.fillStyle = col[1]; ctx.beginPath(); for (let i = 0; i < px.length; i += 2) ctx.rect(px[i], px[i + 1], 2, 2); ctx.fill('nonzero');
    ctx.fillStyle = col[2]; ctx.beginPath(); for (let i = 0; i < px.length; i += 2) if (((i >> 1) + brillo) % 7 < 3) ctx.rect(px[i], px[i + 1], 1, 1); ctx.fill('nonzero');
  }
  function correa(j) {
    if (j.mont || j.muerto || j.entrando && j.y < 90) return; const [[x0, y0, z0], [x1, y1, z1]] = puntas(j), l = [], N = 26, ctx = J.ctx(), barre = j.st === 'barre' && j.tensa, largo = Math.hypot(x1 - x0, y1 - y0), sag = Math.max(0, BATA.correa * 1.15 - largo) * 0.55, viva = barre && j.tensa > 1;
    const panza = barre ? 0 : Math.min(18, sag * 0.4) * Math.abs(y1 - y0) / (largo + 10) * (x0 < j.x ? -1 : 1); // suelta y con el perro arriba o abajo, hace una curva hacia el lado de la mano
    for (let i = 0; i <= N; i++) { const s = i / N, z = barre ? 4 + (z0 - 4) * Math.max(0, 1 - s / 0.26) ** 2 + (z1 - 4) * Math.max(0, 1 - (1 - s) / 0.17) ** 2 + (viva ? Math.sin(s * 19 - c() / 26) * 1.2 * Math.sin(Math.PI * s) : 0) : Math.max(1, z0 + (z1 - z0) * s - sag * 4 * s * (1 - s)); l.push([x0 + (x1 - x0) * s + panza * Math.sin(Math.PI * s), y0 + (y1 - y0) * s - z]); }
    ctx.fillStyle = 'rgba(10,6,20,.34)'; ctx.beginPath(); for (let i = 0, n = Math.max(1, Math.round(largo / 2)); i <= n; i++) ctx.rect(Math.round(x0 + (x1 - x0) * i / n + panza * Math.sin(Math.PI * i / n)) - 1, Math.round(y0 + (y1 - y0) * i / n), 3, 2); ctx.fill('nonzero');
    soga(l, barre && (viva || Math.floor(c() / 80) % 2) ? VIVA : ROJO, viva ? Math.floor(c() / 30) : 0);
  }
  function girando(im, lado, x, y, f) { const ctx = J.ctx(); if (im) ctx.drawImage(im, f * lado, 0, lado, lado, Math.round(x - lado / 2), Math.round(y - lado / 2), lado, lado); }
  function elHueso(j) {
    const Q = j.hue, p = huesoEn(Q, c()), im = J.cosas()?.huesote; let {x, y, z} = p;
    if (!p.sale) { if (c() < Q.t0 - 480) return; x = j.x + (izqRey(j) ? 21 : -21); y = j.y; z = 40; girando(im, 36, x, y - z, 0); return; } // en la mano, listo para tirarlo
    const q = c() - Q.t0 - Q.dur, bote = q > 0 && q < 260 ? Math.abs(Math.sin(q / 260 * Math.PI)) * 6 : 0; J.sombra(x, y, 9 - Math.min(5, z * 0.08));
    if (p.libre && Math.floor(c() / 110) % 2) { const ctx = J.ctx(); ctx.save(); ctx.filter = 'brightness(1.35)'; girando(im, 36, x, y - 7 - z - bote, q > 0 ? 0 : Math.floor(c() / 45) % 6); ctx.restore(); } else girando(im, 36, x, y - 7 - z - bote, q > 0 ? 0 : Math.floor(c() / 45) % 6);
  }
  return {
    entra() { perro = hueso = vis = resto = antes = null; },
    blancos() { const j = J.jefe(), l = []; if (!hay(j) || !perro || perro.dueno !== j || j.muerto || j.entrando || resto) return l; if (!j.mont) l.push(perro); if (libre(j)) l.push(hueso); return l; },
    // le pegaste al hueso hacia `a`
    pega(a) { const j = J.jefe(); if (!hay(j) || !libre(j)) return; const p = huesoEn(j.hue, c()); if (J.manda()) mandarHueso(J.presta(), a); else J.evento({k: 'fh', a: Math.round(a * 100) / 100}); J.son('jgolpe', 0.7, 1.5); J.vfx('crit', p.x, p.y - 8, 0.7); J.brillo('estrellaOro', p.x, p.y - 10, 0.7, {ms: 20}); J.temblor(4); J.para(55); },
    red(ev) { const j = J.jefe(); if (J.manda() && hay(j) && Number.isFinite(+ev.a)) mandarHueso(J.presta(), +ev.a); }, // le pegó otra persona del grupo
    paso(dt) {
      const j = J.jefe(); if (!hay(j)) return; if (!perro || perro.dueno !== j) nuevo(j); if (j.muerto) { adios(j, dt); return; }
      mueve(j, dt); perro.x = vis.x; perro.y = vis.y; perro.bajo = !!j.mont; if (j.hue) { const p = huesoEn(j.hue, c()); hueso.x = p.x; hueso.y = p.y; }
      if (!j.entrando && !J.intro()) toca(j, dt);
      if (j.st === 'barre' && j.tensa > 1 && c() > polvo) { polvo = c() + 90; const s = 0.3 + Math.random() * 0.55; J.vfx('polvoC', j.x + (vis.x - j.x) * s, j.y + (vis.y - j.y) * s, 0.28); }
      antes = {x: vis.x, y: vis.y};
    },
    carril(mk, k) { // por donde va a pasar: franja con flechas de lado a lado
      const ctx = J.ctx(), t = Math.floor(c() / 26), y0 = Math.round(mk.y - mk.r), h = Math.round(mk.r * 2), s = mk.lado; ctx.fillStyle = '#c8283c'; ctx.globalAlpha = 0.16 + 0.16 * k; ctx.fillRect(26, y0, 332, h); ctx.globalAlpha = 0.6 + 0.4 * k;
      ctx.fillStyle = '#ff6a54'; ctx.beginPath(); for (let x = (t * s) % 12; x < 344; x += 12) { const a = 26 + Math.max(0, x), b = Math.min(358, 26 + x + 7); if (b > a) { ctx.rect(a, y0, b - a, 1); ctx.rect(a, y0 + h - 1, b - a, 1); } } ctx.fill();
      ctx.beginPath(); for (let x = -20; x < 332; x += 22) { const o = 26 + (((x + t * s * 2) % 352) + 352) % 352 - 10; for (let i = -6; i <= 6; i++) { const a = Math.round(o - s * Math.abs(i)); if (a > 26 && a < 355) ctx.rect(a, Math.round(mk.y + i), 3, 1); } } ctx.fill(); ctx.globalAlpha = 1;
    },
    suelo() {
      const j = J.jefe(); if (!hay(j) || !vis || j.muerto) return; const ctx = J.ctx(), e = c() - j.t;
      if (j.st === 'barre' && e < BATA.barre.junta + 200) { // la vuelta que va a dar, y para qué lado
        const a = Math.min(1, e / 200, (BATA.barre.junta + 200 - e) / 200), t = c() / 700; ctx.globalAlpha = Math.max(0, a) * 0.85; ctx.fillStyle = '#ff6a54'; ctx.beginPath();
        for (let i = 0; i < 22; i++) { const g = j.giro * (i / 22 * TAU + t); for (let q = 0; q < 7; q++) { const [x, y] = orilla(g + j.giro * q * 0.018), w = q < 5 ? 2 : 7 - q; ctx.rect(Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w); } } ctx.fill(); ctx.globalAlpha = 1;
      }
      if (j.st === 'busca' && j.hue && j.hecho > 1 && !j.hue.come) { const p = huesoEn(j.hue, c()), dx = j.hue.x - vis.x, dy = j.hue.y - vis.y, l = Math.hypot(dx, dy); if (l > 26 && p.sale) J.franja(ctx, {x: vis.x, y: vis.y, a: Math.atan2(dy, dx), largo: l - 12, ancho: 16, t: c()}); } // por ahí viene
      if (j.tensa) correa(j);
    },
    enCola(cosas) {
      const j = J.jefe(); if (resto) { const R = resto; cosas.push({y: R.y, d: () => pinta(R, R.x, R.y)}); return; } if (!hay(j) || !vis || j.muerto) return;
      if (!j.mont) { cosas.push({y: vis.y - (j.st === 'silba' && j.hecho > 1 ? 2 : 0), d: () => pinta(j.can, vis.x, vis.y)}); if (!j.tensa) cosas.push({y: Math.min(j.y, vis.y) - 0.5, d: () => correa(j)}); }
      if (j.hue && !j.hue.come) cosas.push({y: huesoEn(j.hue, c()).y, d: () => elHueso(j)});
      for (const p of j.pan || []) { const q = panEn(p, c()); if (q) cosas.push({y: q[1] + 4, d: () => { const ctx = J.ctx(), im = J.cosas()?.pantufla, f = Math.floor((c() - p.t0) / 52) % 6; J.sombra(q[0], q[1] + 1, 7); ctx.globalCompositeOperation = 'lighter'; for (const [ms, al] of [[110, 0.14], [55, 0.3]]) { const o = panEn(p, c() - ms); if (o) { ctx.globalAlpha = al; girando(im, 28, o[0], o[1] - 10, (f + 5) % 6); } } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; girando(im, 28, q[0], q[1] - 10, f); }}); }
    },
    claros() { // lo que se ve aunque la cripta esté oscura: [x, y, radio, cuánto]
      const j = J.jefe(), l = []; if (resto) return [[resto.x, resto.y - 14, 70, 0.9]]; if (!hay(j) || !vis || j.muerto) return l; if (!j.mont) l.push([vis.x, vis.y - 18, 66, 0.85]); if (j.hue && !j.hue.come) { const p = huesoEn(j.hue, c()); l.push([p.x, p.y - 6 - p.z * 0.5, 34, 0.85]); }
      for (const p of j.pan || []) { const q = panEn(p, c()); if (q) l.push([q[0], q[1] - 8, 26, 0.7]); } if (j.st === 'barre') for (const k of [0.35, 0.65]) l.push([j.x + (vis.x - j.x) * k, j.y + (vis.y - j.y) * k, 40, 0.6]); return l;
    },
    donde: () => (resto ? {...resto} : vis && {...vis, st: J.jefe()?.can?.st}),
  };
}
