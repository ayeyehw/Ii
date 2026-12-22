// Piezas propias de las cuatro mazmorras: pilares, pinchos, piso que se rompe, hoyos, muretes, troneras, pedestal, muro rajado,
// hiedra y bordes del Infierno. Todo sale de calabozo/piezas.png. Mundos: c cripta, f fortaleza, k catedral, i infierno.
// hoja: nombre → [x, y, ancho, alto]
const C = {'aba0':[308,182,48,16],'aba1':[356,182,48,16],'cas-c0':[224,222,26,12],'cas-c1':[250,222,26,12],'cas-c2':[276,222,26,12],'cas-f0':[302,222,26,12],'cas-f1':[328,222,26,12],'cas-f2':[354,222,26,12],'cas-i0':[380,222,26,12],'cas-i1':[406,222,26,12],'cas-i2':[432,222,26,12],'cas-k0':[458,222,26,12],'cas-k1':[484,222,26,12],'cas-k2':[0,238,26,12],'cos0':[363,0,16,48],'cos1':[379,0,16,48],'gri-cn0':[0,84,34,34],'gri-cn1':[34,84,34,34],'gri-cn2':[68,84,34,34],'gri-co0':[102,84,16,34],'gri-co1':[118,84,16,34],'gri-co2':[134,84,16,34],'gri-cs0':[404,182,34,16],'gri-cs1':[438,182,34,16],'gri-cs2':[472,182,34,16],'gri-fn0':[150,84,34,34],'gri-fn1':[184,84,34,34],'gri-fn2':[218,84,34,34],'gri-fo0':[252,84,16,34],'gri-fo1':[268,84,16,34],'gri-fo2':[284,84,16,34],'gri-fs0':[0,206,34,16],'gri-fs1':[34,206,34,16],'gri-fs2':[68,206,34,16],'gri-in0':[300,84,34,34],'gri-in1':[334,84,34,34],'gri-in2':[368,84,34,34],'gri-io0':[402,84,16,34],'gri-io1':[418,84,16,34],'gri-io2':[434,84,16,34],'gri-is0':[102,206,34,16],'gri-is1':[136,206,34,16],'gri-is2':[170,206,34,16],'gri-kn0':[450,84,34,34],'gri-kn1':[0,118,34,34],'gri-kn2':[34,118,34,34],'gri-ko0':[68,118,16,34],'gri-ko1':[84,118,16,34],'gri-ko2':[100,118,16,34],'gri-ks0':[204,206,34,16],'gri-ks1':[238,206,34,16],'gri-ks2':[272,206,34,16],'hie0':[452,0,22,40],'hie1':[0,152,22,30],'hie2':[395,0,22,46],'hie3':[278,152,22,24],'hie4':[474,0,22,36],'hiel0':[17,0,17,70],'hiel1':[34,0,17,54],'hiel2':[0,0,17,84],'hiel3':[417,0,17,46],'hoy-c0':[116,118,16,34],'hoy-c1':[132,118,16,34],'hoy-c2':[148,118,16,34],'hoy-c3':[164,118,16,34],'hoy-f0':[180,118,16,34],'hoy-f1':[196,118,16,34],'hoy-f2':[212,118,16,34],'hoy-f3':[228,118,16,34],'hoy-i0':[244,118,16,34],'hoy-i1':[260,118,16,34],'hoy-i2':[276,118,16,34],'hoy-i3':[292,118,16,34],'hoy-k0':[308,118,16,34],'hoy-k1':[324,118,16,34],'hoy-k2':[340,118,16,34],'hoy-k3':[356,118,16,34],'los-c00':[306,206,16,16],'los-c01':[322,206,16,16],'los-c02':[338,206,16,16],'los-c10':[354,206,16,16],'los-c11':[370,206,16,16],'los-c12':[386,206,16,16],'los-f00':[402,206,16,16],'los-f01':[418,206,16,16],'los-f02':[434,206,16,16],'los-f10':[450,206,16,16],'los-f11':[466,206,16,16],'los-f12':[482,206,16,16],'los-i00':[0,222,16,16],'los-i01':[16,222,16,16],'los-i02':[32,222,16,16],'los-i10':[48,222,16,16],'los-i11':[64,222,16,16],'los-i12':[80,222,16,16],'los-k00':[96,222,16,16],'los-k01':[112,222,16,16],'los-k02':[128,222,16,16],'los-k10':[144,222,16,16],'los-k11':[160,222,16,16],'los-k12':[176,222,16,16],'mur-c':[300,152,96,24],'mur-f':[396,152,96,24],'mur-i':[0,182,96,24],'mur-k':[96,182,96,24],'ori-co0':[192,222,4,16],'ori-co1':[196,222,4,16],'ori-cs0':[26,238,16,4],'ori-cs1':[42,238,16,4],'ori-fo0':[200,222,4,16],'ori-fo1':[204,222,4,16],'ori-fs0':[58,238,16,4],'ori-fs1':[74,238,16,4],'ori-io0':[208,222,4,16],'ori-io1':[212,222,4,16],'ori-is0':[90,238,16,4],'ori-is1':[106,238,16,4],'ori-ko0':[216,222,4,16],'ori-ko1':[220,222,4,16],'ori-ks0':[122,238,16,4],'ori-ks1':[138,238,16,4],'ped-c':[400,118,24,31],'ped-f':[424,118,24,31],'ped-i':[448,118,24,31],'ped-k':[472,118,24,31],'pil-c0':[51,0,26,54],'pil-c1':[77,0,26,54],'pil-c2':[103,0,26,54],'pil-f0':[129,0,26,54],'pil-f1':[155,0,26,54],'pil-f2':[181,0,26,54],'pil-i0':[207,0,26,54],'pil-i1':[233,0,26,54],'pil-i2':[259,0,26,54],'pil-k0':[285,0,26,54],'pil-k1':[311,0,26,54],'pil-k2':[337,0,26,54],'pin-c0':[22,152,16,30],'pin-c1':[38,152,16,30],'pin-c2':[54,152,16,30],'pin-c3':[70,152,16,30],'pin-f0':[86,152,16,30],'pin-f1':[102,152,16,30],'pin-f2':[118,152,16,30],'pin-f3':[134,152,16,30],'pin-i0':[150,152,16,30],'pin-i1':[166,152,16,30],'pin-i2':[182,152,16,30],'pin-i3':[198,152,16,30],'pin-k0':[214,152,16,30],'pin-k1':[230,152,16,30],'pin-k2':[246,152,16,30],'pin-k3':[262,152,16,30],'pio':[434,0,18,44],'pis':[264,182,44,18],'tap-k':[372,118,28,34],'tro-c':[192,182,18,20],'tro-f':[210,182,18,20],'tro-i':[228,182,18,20],'tro-k':[246,182,18,20]};
const MUNDO = {cripta: 'c', fortaleza: 'f', catedral: 'k', infierno: 'i'};
export const mundoPieza = (maz) => MUNDO[maz] || 'f';
export const azarPieza = (x, y, n) => ((Math.imul(x + 7, 73) ^ Math.imul(y + 3, 151)) >>> 2) % n;
export const PIEZA = C;
function pon(ctx, im, n, x, y, espejo = false) {
  const [a, b, w, h] = C[n]; x = Math.round(x); y = Math.round(y);
  if (!espejo) { ctx.drawImage(im, a, b, w, h, x, y, w, h); return; }
  ctx.save(); ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.drawImage(im, a, b, w, h, 0, 0, w, h); ctx.restore();
}
// enteros los más, alguno trizado y uno que otro quebrado; siempre el mismo en el mismo lugar
const PILAR = [0, 1, 0, 0, 2, 1, 0];
export const estadoPilar = (x, y) => PILAR[azarPieza(x, y, 7)];
export function pilarPieza(ctx, im, w, x, y, st = estadoPilar(x, y)) { pon(ctx, im, `pil-${w}${st}`, x - 13, y - 48); }
// p = pincho(g) del calabozo: sube en la fila 272 y baja en la 256
export const nivelPincho = ({f, fila}) => fila === 256 ? Math.max(0, 3 - Math.floor(f / 2)) : f === 0 ? 0 : f < 3 ? 1 : f < 5 ? 2 : 3;
export function pinchosPieza(ctx, im, w, lista, estado) { // de arriba hacia abajo, para que una fila no le tape las puntas a la otra
  for (const [x, y, g] of [...lista].sort((a, b) => a[1] - b[1])) pon(ctx, im, `pin-${w}${nivelPincho(estado(g))}`, x, y - 14);
}
export function losaPieza(ctx, im, w, x, y, rota, dx = 0) { pon(ctx, im, `los-${w}${rota ? 1 : 0}${azarPieza(x, y, 3)}`, x + dx, y); }
// Cada baldosa mira a sus vecinas: borde de piedra y muro que se pierde en lo oscuro donde empieza el hoyo, canto donde termina.
export function hoyosPieza(ctx, im, w, rects) {
  const H = new Set(); for (const [x, y, an, al] of rects) for (let j = 0; j < al; j += 16) for (let i = 0; i < an; i += 16) H.add((x + i) + ',' + (y + j));
  const hay = (x, y) => H.has(x + ',' + y);
  for (const k of H) {
    const [x, y] = k.split(',').map(Number), v = azarPieza(x, 0, 4); let f = 0; while (f < 3 && hay(x, y - 16 * (f + 1))) f++;
    const [a, b] = C[`hoy-${w}${v}`];
    if (f < 2) ctx.drawImage(im, a, b + f * 16, 16, 16, x, y, 16, 16); else { ctx.fillStyle = w === 'i' ? '#40100c' : '#07050a'; ctx.fillRect(x, y, 16, 16); }
    const r = azarPieza(x, y, 2), t = f ? 0 : 5;
    for (const der of [false, true]) if (!hay(x + (der ? 16 : -16), y)) { const [p, q] = C[`ori-${w}o${r}`]; ctx.save(); ctx.translate(der ? x + 16 : x, y); if (der) ctx.scale(-1, 1); ctx.drawImage(im, p, q + t, 4, 16 - t, 0, t, 4, 16 - t); ctx.restore(); }
    if (!hay(x, y + 16)) pon(ctx, im, `ori-${w}s${r}`, x, y + 12);
  }
}
// sube desde el piso (k de 0 a 1); la hoja trae seis tramos: punta, cuatro del medio y punta
export function muretePieza(ctx, im, w, x, y, an, k) {
  const [a, b, , h] = C['mur-' + w], alto = Math.round(h * Math.min(1, k)), n = Math.round(an / 16); if (alto <= 0) return;
  for (let i = 0; i < n; i++) { const t = i === 0 ? 0 : i === n - 1 ? 5 : 1 + (i - 1 + azarPieza(x, y, 4)) % 4; ctx.drawImage(im, a + t * 16, b, 16, alto, x + i * 16, y + 17 - alto, 16, alto); }
}
export function troneraPieza(ctx, im, w, x) { pon(ctx, im, 'tro-' + w, x - 1, 27); }
export function pedestalPieza(ctx, im, w, x, y) { pon(ctx, im, 'ped-' + w, x - 12, y - 24); }
// El muro que esconde una sala: cada golpe le bota más ladrillos y deja más escombro al pie.
export function rajaPieza(ctx, im, w, d, x, W, H, golpes) {
  const n = Math.min(2, golpes);
  if (d === 'n') { if (w === 'k') pon(ctx, im, 'tap-k', 178, 9); pon(ctx, im, `gri-${w}n${n}`, x - 17, 13); pon(ctx, im, `cas-${w}${n}`, x - 13, 41); }
  else if (d === 's') { pon(ctx, im, `gri-${w}s${n}`, x - 17, H - 16); pon(ctx, im, `cas-${w}${n}`, x - 13, H - 25); }
}
export function rajaLado(ctx, im, w, d, y, W, golpes) {
  const n = Math.min(2, golpes), e = d === 'e';
  pon(ctx, im, `gri-${w}o${n}`, e ? W - 16 : 0, y - 17, e); pon(ctx, im, `cas-${w}${n}`, e ? W - 34 : 8, y + 2, e);
}
// Hiedra que cuelga del remate del muro (hie0-4) y de los costados (hiel0-3)
export function hiedraPieza(ctx, im, n, x, y, espejo) { pon(ctx, im, n, x, y, espejo); }
// Infierno: el canto de los muros de los costados y de abajo, y el vano de sus puertas
export function bordesInfierno(ctx, im, W, H) {
  for (let y = 16, i = 0; y < H - 16; y += 48, i++) { pon(ctx, im, 'cos' + i % 2, 0, y); pon(ctx, im, 'cos' + (i + 1) % 2, W - 16, y, true); }
  for (let x = 0, i = 0; x < W; x += 48, i++) pon(ctx, im, 'aba' + i % 2, x, H - 16);
}
export function vanoInfierno(ctx, im, p, W, H, rejas) {
  const s = p.dy < 0, e = !s && p.x > W / 2; ctx.save();
  if (s) pon(ctx, im, 'pis', p.x - 22, H - 17); else pon(ctx, im, 'pio', e ? W - 17 : -1, p.y - 22, e);
  if (rejas > 0) for (let i = -13; i < 15; i += 6) { // barrotes de fierro negro con la punta al rojo
    const l = Math.round(16 * rejas); ctx.fillStyle = '#0c0a10'; if (s) ctx.fillRect(p.x + i - 1, H - 16, 4, l); else ctx.fillRect(e ? W - l : 0, p.y + i - 1, l, 4);
    ctx.fillStyle = '#58506a'; if (s) ctx.fillRect(p.x + i, H - 16, 1, l); else ctx.fillRect(e ? W - l : 0, p.y + i, l, 1);
    ctx.fillStyle = '#d23a12'; if (s) ctx.fillRect(p.x + i, H - 17 + l, 2, 1); else ctx.fillRect(e ? W - l : l - 1, p.y + i, 1, 2);
  }
  ctx.restore();
}
