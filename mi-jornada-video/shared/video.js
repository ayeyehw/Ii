// Video "Mi Jornada" — escenas como funciones puras del tiempo.
// createVideo(h) recibe la función que crea elementos:
//   - versión JavaScript: h genera HTML;
//   - versión Remotion:   h = React.createElement.
import {clamp, lerp, ease, prog, keys, spring, rand, fmtCLP, fmtHM} from './motion.js';

export const W = 1920, H = 1080, FPS = 30;
export const W_MOVIL = 1080, H_MOVIL = 1920;
const C = {navy: '#101b35', ink: '#172239', blue: '#155ee8', lime: '#c8f26b', cream: '#f4f1e8', paper: '#fffdf7', muted: '#69758a', green: '#2b6a3f', rose: '#e0787e', gold: '#f2c75c', mint: '#9cd9be', line: '#dfe3ea'};
const FONT = "'DM Sans Variable','DM Sans',system-ui,sans-serif";

// Línea de tiempo (segundos). Cada escena dura lo que su frase, más aire.
export const SCENES = [
  {id: 'hook', start: 0, end: 5.0},
  {id: 'problem', start: 5.0, end: 11.6},
  {id: 'reveal', start: 11.6, end: 15.0},
  {id: 'turnos', start: 15.0, end: 20.8},
  {id: 'horas', start: 20.8, end: 27.2},
  {id: 'plata', start: 27.2, end: 33.4},
  {id: 'avisos', start: 33.4, end: 39.6},
  {id: 'outro', start: 39.6, end: 45.5},
];
export const DURATION = 45.5;
const OVERLAP = 0.6;

// Narración y efectos.
const VOICES = [[1, 0.35, 4.0], [2, 5.25, 5.85], [3, 11.95, 2.2], [4, 15.35, 3.97], [5, 21.1, 5.43], [6, 27.6, 4.65], [7, 33.75, 5.07], [8, 40.3, 2.53]];
export const CUES = [
  ...VOICES.map(([n, at]) => ({src: `audio/voz-${n}.mp3`, at, volume: 1})),
  {src: 'audio/whoosh.mp3', at: 2.25, volume: 0.35}, {src: 'audio/pop.mp3', at: 2.45, volume: 0.35},
  {src: 'audio/whoosh2.mp3', at: 4.85, volume: 0.45}, {src: 'audio/paper.mp3', at: 5.25, volume: 0.45},
  ...Array.from({length: 14}, (_, i) => ({src: 'audio/pop.mp3', at: 5.2 + 0.2 + i * 0.28, volume: 0.22})),
  {src: 'audio/riser.mp3', at: 9.8, volume: 0.45},
  {src: 'audio/whoosh2.mp3', at: 11.55, volume: 0.5}, {src: 'audio/impact.mp3', at: 12.2, volume: 0.75}, {src: 'audio/shimmer.mp3', at: 13.35, volume: 0.4},
  {src: 'audio/whoosh.mp3', at: 14.95, volume: 0.45}, {src: 'audio/type.mp3', at: 15.7, volume: 0.3},
  ...Array.from({length: 7}, (_, i) => ({src: 'audio/pop.mp3', at: 16.85 + i * 0.15, volume: 0.3})),
  ...Array.from({length: 4}, (_, i) => ({src: 'audio/tick.mp3', at: 18.75 + i * 0.22, volume: 0.35})),
  {src: 'audio/whoosh.mp3', at: 20.75, volume: 0.45},
  ...Array.from({length: 11}, (_, i) => ({src: 'audio/tick.mp3', at: 21.45 + i * 0.18, volume: 0.14})),
  {src: 'audio/pop.mp3', at: 24.25, volume: 0.45},
  {src: 'audio/whoosh2.mp3', at: 27.15, volume: 0.5}, {src: 'audio/pop.mp3', at: 27.85, volume: 0.35}, {src: 'audio/pop.mp3', at: 28.85, volume: 0.35}, {src: 'audio/coin.mp3', at: 31.0, volume: 0.6},
  {src: 'audio/whoosh.mp3', at: 33.35, volume: 0.45},
  {src: 'audio/notif.mp3', at: 34.85, volume: 0.55}, {src: 'audio/notif.mp3', at: 36.05, volume: 0.5}, {src: 'audio/notif.mp3', at: 37.25, volume: 0.5},
  {src: 'audio/whoosh2.mp3', at: 39.55, volume: 0.5}, {src: 'audio/impact.mp3', at: 39.95, volume: 0.6}, {src: 'audio/shimmer.mp3', at: 41.0, volume: 0.45},
];
// Música: baja mientras habla la voz y se desvanece al final.
export function musicVolume(t) {
  const talking = VOICES.some(([, at, d]) => t > at - 0.15 && t < at + d + 0.1);
  const base = talking ? 0.12 : 0.26;
  return base * clamp(t / 1.2) * clamp((DURATION - t) / 1.8);
}

export function createVideo(h, {portrait = false} = {}) {
  const P = portrait, VW = P ? W_MOVIL : W, VH = P ? H_MOVIL : H, L = (a, b) => (P ? b : a);
  const st = (o) => o; // estilos como objetos (formato React)
  const box = (style, ...children) => h('div', {style: st(style)}, ...children);
  const abs = (style, ...children) => box({position: 'absolute', ...style}, ...children);
  const svg = (props, ...children) => h('svg', {xmlns: 'http://www.w3.org/2000/svg', ...props}, ...children);

  // Palabras que aparecen una por una con resorte y desenfoque.
  function words(t, at, text, style = {}, {stagger = 0.12, rise = 46, accent = {}} = {}) {
    return text.split(' ').map((w, i) => {
      const k = spring(t, at + i * stagger, {freq: 1.6, damping: 0.55}), o = prog(t, at + i * stagger, 0.35);
      return h('span', {key: i, style: {display: 'inline-block', marginRight: '0.24em', opacity: o, transform: `translateY(${(1 - k) * rise}px)`, filter: `blur(${(1 - o) * 10}px)`, ...style, ...(accent[i] || {})}}, w);
    });
  }
  const logo = (size, dark = false) => svg({viewBox: '0 0 120 120', width: size, height: size, style: {display: 'block', overflow: 'visible'}},
    h('rect', {x: 6, y: 12, width: 108, height: 104, rx: 30, fill: dark ? '#050b1a' : '#8fbf55'}),
    h('rect', {x: 6, y: 4, width: 108, height: 104, rx: 30, fill: dark ? C.navy : C.lime}),
    h('text', {x: 60, y: 79, textAnchor: 'middle', fontFamily: FONT, fontSize: 60, fontWeight: 800, fill: dark ? C.lime : C.navy, letterSpacing: -4}, 'mj'));
  const icon = {
    mail: (c, s = 28) => svg({viewBox: '0 0 24 24', width: s, height: s, fill: 'none', stroke: c, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round'}, h('rect', {x: 3, y: 5, width: 18, height: 14, rx: 2.5}), h('path', {d: 'm4 7 8 6 8-6'})),
    pin: (c, s = 28) => svg({viewBox: '0 0 24 24', width: s, height: s, fill: 'none', stroke: c, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round'}, h('path', {d: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z'}), h('circle', {cx: 12, cy: 9.5, r: 2.5})),
    check: (c, s = 22) => svg({viewBox: '0 0 24 24', width: s, height: s, fill: 'none', stroke: c, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round'}, h('path', {d: 'm5 12.5 4.5 4.5L19 7.5'})),
    bell: (c, s = 28) => svg({viewBox: '0 0 24 24', width: s, height: s, fill: 'none', stroke: c, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round'}, h('path', {d: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15Z'}), h('path', {d: 'M10 20a2 2 0 0 0 4 0'})),
    clock: (c, s = 28) => svg({viewBox: '0 0 24 24', width: s, height: s, fill: 'none', stroke: c, strokeWidth: 2, strokeLinecap: 'round'}, h('circle', {cx: 12, cy: 12, r: 8.5}), h('path', {d: 'M12 7.5V12l3 2'})),
    sheet: (c, s = 28) => svg({viewBox: '0 0 24 24', width: s, height: s, fill: 'none', stroke: c, strokeWidth: 2, strokeLinecap: 'round'}, h('rect', {x: 4, y: 3, width: 16, height: 18, rx: 2}), h('path', {d: 'M4 9h16M4 15h16M10 3v18'})),
  };
  const dotGrid = (t, color, alpha = 0.18) => abs({inset: 0, backgroundImage: `radial-gradient(${color} 1.6px, transparent 1.7px)`, backgroundSize: '44px 44px', backgroundPosition: `${t * 14}px ${t * 9}px`, opacity: alpha});

  // ---------- 1. Gancho ----------
  function hook(t) {
    const out = prog(t, 4.95, 0.55, ease.inCubic);
    const up = keys(t, [[2.15, 0], [2.75, 1]]);
    const underline = prog(t, 3.55, 0.7, ease.outQuart);
    const marker = prog(t, 1.15, 0.45, ease.outQuart);
    return abs({inset: 0, background: C.cream, overflow: 'hidden'},
      dotGrid(t, '#b9b29c', 0.35),
      ...Array.from({length: 7}, (_, i) => {
        const a = prog(t, 0.2 + i * 0.12, 0.8), x = 80 + rand(i + 1) * (VW - 200), y = 90 + rand(i + 9) * (VH - 200), r = t * (20 + rand(i) * 30) * (i % 2 ? 1 : -1);
        return abs({left: x, top: y + Math.sin(t * 1.3 + i) * 14, opacity: a * 0.22, transform: `rotate(${r}deg) scale(${0.8 + rand(i + 3) * 1.2})`}, icon.clock(C.navy, 54));
      }),
      abs({inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + out * 0.08})`, opacity: 1 - out, filter: `blur(${out * 12}px)`},
        box({fontFamily: FONT, fontWeight: 800, fontSize: L(104, 112), lineHeight: 1.08, letterSpacing: '-0.035em', color: C.navy, transform: `translateY(${-up * L(130, 260)}px) scale(${1 - up * 0.4})`, opacity: 1 - up * 0.55, position: 'relative', whiteSpace: L('nowrap', 'normal'), maxWidth: L('none', 900), textAlign: 'center'},
          ...words(t, 0.35, '¿Cuántas horas trabajaste este mes?', {}, {stagger: 0.13, accent: {1: {background: `linear-gradient(${C.lime},${C.lime}) no-repeat 0 88% / ${marker * 100}% 38%`, borderRadius: 6}}})),
        box({position: 'relative', marginTop: L(-10, -120), fontFamily: FONT, fontWeight: 800, fontSize: L(112, 124), lineHeight: 1.08, letterSpacing: '-0.035em', color: C.navy, whiteSpace: L('nowrap', 'normal'), maxWidth: L('none', 960), textAlign: 'center'},
          ...words(t, 2.4, '¿Y cuántas horas extra te deben?', {}, {stagger: 0.11, accent: {4: {color: C.blue}, 5: {color: C.blue}}}),
          svg({viewBox: '0 0 600 40', width: L(500, 520), height: 34, style: {position: 'absolute', right: L(30, 200), bottom: -22, overflow: 'visible'}},
            h('path', {d: 'M5 25 C 150 5, 300 38, 595 12', fill: 'none', stroke: C.blue, strokeWidth: 10, strokeLinecap: 'round', strokeDasharray: 640, strokeDashoffset: 640 * (1 - underline)})))));
  }

  // ---------- 2. El problema ----------
  const CARDS = Array.from({length: 14}, (_, i) => ({kind: ['breik', 'geo', 'geo', 'sheet', 'breik', 'geo', 'note', 'geo', 'breik', 'sheet', 'geo', 'note', 'geo', 'breik'][i], x: L(160, 30) + rand(i * 7 + 1) * L(1360, 620), y: L(110, 220) + rand(i * 7 + 2) * L(640, 1450), r: (rand(i * 7 + 3) - 0.5) * 34, from: rand(i * 7 + 4) * Math.PI * 2}));
  function card(kind, i) {
    const shadow = '0 18px 40px rgba(16,27,53,.16), 0 2px 6px rgba(16,27,53,.08)';
    if (kind === 'note') return box({width: 230, height: 210, background: '#ffe98a', borderRadius: 6, boxShadow: shadow, padding: 22, fontFamily: "'Comic Sans MS','Marker Felt',cursive", fontSize: 26, color: '#5b4a12', lineHeight: 1.3}, i % 2 ? 'sáb: ¿salí 21:40?? anotar extra' : 'martes 3 h extra ¿me pagaron?');
    if (kind === 'sheet') return box({width: 340, background: '#fff', borderRadius: 10, boxShadow: shadow, overflow: 'hidden', fontFamily: FONT},
      box({background: '#1f7a45', color: '#fff', padding: '10px 14px', fontSize: 18, fontWeight: 700, display: 'flex', gap: 8, alignItems: 'center'}, icon.sheet('#fff', 20), 'horas_nov_FINAL(2).xlsx'),
      ...Array.from({length: 5}, (_, r) => box({display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', borderTop: `1px solid ${C.line}`, fontSize: 17, color: C.ink}, ...['?', '8:30', '#REF!'].map((v, c) => box({padding: '8px 10px', borderLeft: c ? `1px solid ${C.line}` : 'none', color: v === '#REF!' ? '#c0392b' : C.ink}, r === 0 ? ['Día', 'Horas', 'Extra'][c] : (c === 0 ? `${r + 2} nov` : v))))));
    const breik = kind === 'breik';
    return box({width: 420, background: '#fff', borderRadius: 18, boxShadow: shadow, padding: '18px 20px', fontFamily: FONT, color: C.ink},
      box({display: 'flex', alignItems: 'center', gap: 12},
        box({width: 44, height: 44, borderRadius: 12, background: breik ? '#ffe7d6' : '#dff3ea', display: 'grid', placeItems: 'center'}, breik ? icon.mail('#e8742a', 24) : icon.pin('#1f8a5b', 24)),
        box({flex: 1}, box({fontSize: 20, fontWeight: 800}, breik ? 'Breik' : 'GeoVictoria'), box({fontSize: 15, color: C.muted}, breik ? 'info@breik.app' : 'no-reply@geovictoria.com')),
        box({width: 12, height: 12, borderRadius: 6, background: C.blue})),
      box({marginTop: 12, fontSize: 19, fontWeight: 700}, breik ? `Tus turnos (${1 + (i % 4) * 7} al ${7 + (i % 4) * 7} de diciembre)` : 'Notificación por Marca'),
      box({marginTop: 4, fontSize: 16, color: C.muted}, breik ? 'Lun 11:00 – 20:00 c=30 · Mar Día libre · …' : `Tipo de Registro: ${i % 2 ? 'Salida' : 'Ingreso'} · Hora: ${i % 2 ? '20:' + String(3 + i).padStart(2, '0') : '10:5' + (i % 9)}:12`));
  }
  function problem(t) {
    const unread = Math.round(keys(t, [[0.3, 0], [4.2, 47]], ease.outCubic));
    const msg = prog(t, 4.55, 0.5);
    const cam = 1 + keys(t, [[0, 0], [6.6, 0.07]], ease.inOutCubic);
    const shake = t > 3 && t < 4.6 ? Math.sin(t * 60) * 2.5 * (1 - (t - 3) / 1.6) : 0;
    const collapse = prog(t, 6.55, 0.6, ease.inCubic);
    return abs({inset: 0, background: '#efe9dc', overflow: 'hidden', opacity: prog(t, 0, 0.45)},
      dotGrid(t, '#b5ab92', 0.3),
      abs({inset: 0, transform: `scale(${cam}) translateX(${shake}px)`, filter: `blur(${msg * 7}px)`, opacity: 1 - msg * 0.45},
        ...CARDS.map((c, i) => {
          const at = 0.2 + i * 0.28, k = spring(t, at, {freq: 1.5, damping: 0.6}), vis = t > at ? 1 : 0;
          const fx = Math.cos(c.from) * 1500, fy = Math.sin(c.from) * 1100;
          const jitter = t > at + 0.8 ? Math.sin(t * 2 + i) * 1.5 : 0;
          const cx = VW / 2 - 200, cy = VH / 2 - 120;
          const x = lerp(lerp(c.x + fx, c.x, k), cx, collapse), y = lerp(lerp(c.y + fy, c.y, k), cy, collapse);
          return abs({left: 0, top: 0, opacity: vis * (1 - collapse * 0.6), transform: `translate(${x}px,${y}px) rotate(${c.r * k + (1 - k) * 80 + jitter}deg) scale(${(0.9 + rand(i) * 0.2) * (1 - collapse)})`, zIndex: i}, card(c.kind, i));
        })),
      abs({right: L(70, 50), top: L(56, 90), display: 'flex', alignItems: 'center', gap: 14, padding: '14px 24px', borderRadius: 999, background: C.navy, color: '#fff', fontFamily: FONT, fontSize: 30, fontWeight: 800, transform: `scale(${spring(t, 0.3)})`, opacity: 1 - collapse},
        icon.mail('#fff', 30), box({fontVariantNumeric: 'tabular-nums', minWidth: 50}, String(unread)), box({fontWeight: 500, opacity: 0.8, fontSize: 24}, 'sin leer')),
      abs({inset: 0, display: 'grid', placeItems: 'center', opacity: msg * (1 - collapse)},
        box({padding: L('34px 56px', '40px 50px'), maxWidth: L('none', 900), textAlign: 'center', lineHeight: 1.1, borderRadius: 28, background: 'rgba(255,253,247,.94)', boxShadow: '0 30px 80px rgba(16,27,53,.25)', fontFamily: FONT, fontSize: L(96, 100), fontWeight: 800, letterSpacing: '-0.03em', color: C.navy, transform: `scale(${0.85 + spring(t, 4.55, {freq: 1.8, damping: 0.5}) * 0.15})`},
          ...words(t, 4.6, 'Es fácil perder la cuenta.', {}, {stagger: 0.09, accent: {3: {color: C.rose}, 4: {color: C.rose, textDecoration: 'line-through', textDecorationThickness: '8px'}}}))));
  }

  // ---------- 3. Revelación ----------
  function reveal(t) {
    const wipe = prog(t, 0.1, 0.75, ease.inOutQuart);
    const ring = prog(t, 0.65, 1.1, ease.outCubic);
    const drop = spring(t, 0.35, {freq: 1.4, damping: 0.42});
    const exit = prog(t, 3.35, 0.6, ease.inOutCubic);
    const letters = 'Mi Jornada'.split('');
    return abs({inset: 0, clipPath: `circle(${wipe * L(1300, 1200)}px at 50% 50%)`, background: `radial-gradient(circle at 50% 45%, #1d3160, ${C.navy} 70%)`, overflow: 'hidden'},
      ...Array.from({length: 40}, (_, i) => abs({left: rand(i + 50) * VW, top: rand(i + 90) * VH, width: 3, height: 3, borderRadius: 2, background: '#fff', opacity: 0.25 + 0.35 * Math.sin(t * 3 + i)})),
      abs({left: VW / 2 - 300, top: VH / 2 - 300 - 60, width: 600, height: 600, borderRadius: '50%', border: `6px solid ${C.lime}`, transform: `scale(${0.2 + ring * 1.6})`, opacity: (1 - ring) * (t > 0.65 ? 1 : 0)}),
      abs({inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `translateX(${-exit * L(700, 500)}px) scale(${1 - exit * 0.3})`, opacity: 1 - exit},
        box({transform: `translateY(${(1 - drop) * -700}px) rotate(${(1 - drop) * -25}deg)`, filter: 'drop-shadow(0 30px 60px rgba(200,242,107,.35))'}, logo(230)),
        ...Array.from({length: 18}, (_, i) => {
          const k = prog(t, 0.8, 0.9, ease.outExpo), a = (i / 18) * Math.PI * 2, d = 180 + rand(i) * 160;
          return abs({left: VW / 2, top: VH / 2 - 120, width: 12, height: 12, borderRadius: 6, background: [C.lime, C.gold, C.mint, '#fff'][i % 4], transform: `translate(${Math.cos(a) * d * k - 6}px,${Math.sin(a) * d * k - 6}px) scale(${1 - k})`, opacity: t > 0.8 ? 1 - k * 0.8 : 0});
        }),
        box({marginTop: 34, display: 'flex', fontFamily: FONT, fontWeight: 800, fontSize: L(150, 138), letterSpacing: '-0.04em', color: '#fff'},
          ...letters.map((ch, i) => {const k = spring(t, 1.05 + i * 0.05, {freq: 1.8, damping: 0.5}); return h('span', {key: i, style: {display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${(1 - k) * 90}px) rotate(${(1 - k) * 12}deg)`, opacity: clamp(k * 1.5)}}, ch);})),
        box({marginTop: 6, fontFamily: FONT, fontSize: 52, fontWeight: 600, color: C.lime}, ...words(t, 1.85, 'Tu tiempo, en orden.', {}, {stagger: 0.1}))));
  }

  // ---------- 4. Turnos automáticos ----------
  const WEEK = [['Lun', '30', '11:00', '20:00'], ['Mar', '1', null], ['Mié', '2', '13:00', '22:00'], ['Jue', '3', '11:00', '20:00'], ['Vie', '4', '12:00', '21:00'], ['Sáb', '5', null], ['Dom', '6', '11:00', '20:00']];
  const MARKS = {0: ['10:57', '20:03'], 2: ['12:54', '22:41'], 3: ['10:58', '19:59']};
  function turnos(t) {
    const enter = prog(t, 0, 0.65, ease.outQuart);
    const exit = prog(t, 5.75, 0.6, ease.inOutCubic);
    const mail = spring(t, 0.45, {freq: 1.4, damping: 0.6});
    const colX = (i) => L(790, 46) + i * L(152, 142), colY = L(340, 1130);
    return abs({inset: 0, background: C.cream, overflow: 'hidden', transform: `translateX(${(1 - enter) * VW}px) translateY(${-exit * 160}px)`, opacity: 1 - exit},
      dotGrid(t, '#b9b29c', 0.25),
      abs({left: L(120, 70), top: L(150, 150), maxWidth: L('none', 760), lineHeight: 1.05, fontFamily: FONT, fontWeight: 800, fontSize: L(84, 108), letterSpacing: '-0.03em', color: C.navy}, ...words(t, 0.4, 'Tus turnos llegan solos', {}, {stagger: 0.1, accent: {3: {color: C.blue}}})),
      // Correo de Breik
      abs({left: L(120, 70), top: L(340, 430), width: L(560, 940), transform: `translateY(${(1 - mail) * 120}px) rotate(${(1 - mail) * -6}deg)`, opacity: clamp(mail * 1.4)},
        box({background: '#fff', borderRadius: 24, boxShadow: '0 30px 70px rgba(16,27,53,.16)', padding: 28, fontFamily: FONT, color: C.ink},
          box({display: 'flex', alignItems: 'center', gap: 14},
            box({width: 56, height: 56, borderRadius: 16, background: '#ffe7d6', display: 'grid', placeItems: 'center'}, icon.mail('#e8742a', 30)),
            box({}, box({fontSize: 24, fontWeight: 800}, 'Breik'), box({fontSize: 18, color: C.muted}, 'Tus turnos (30 nov al 6 dic)'))),
          box({marginTop: 16, borderTop: `1px solid ${C.line}`},
            ...WEEK.map((d, i) => {const a = prog(t, 0.8 + i * 0.11, 0.3); const sent = prog(t, 1.75 + i * 0.15, 0.5); return box({display: 'flex', justifyContent: 'space-between', padding: '9px 2px', fontSize: 21, borderBottom: `1px solid ${C.line}`, opacity: a * (1 - sent * 0.55), transform: `translateX(${(1 - a) * 30}px)`}, h('b', {}, `${d[0]} ${d[1]}`), h('span', {style: {color: d[2] ? C.ink : C.muted}}, d[2] ? `${d[2]} – ${d[3]}  c=30` : 'Día libre'));})))),
      // Semana
      ...WEEK.map((d, i) => {
        const a = spring(t, 0.55 + i * 0.06, {freq: 1.6, damping: 0.6});
        return abs({left: colX(i), top: colY, width: L(138, 132), height: L(560, 600), borderRadius: 22, background: '#fff', boxShadow: '0 14px 40px rgba(16,27,53,.10)', transform: `translateY(${(1 - a) * 80}px)`, opacity: clamp(a * 1.3), fontFamily: FONT, textAlign: 'center', paddingTop: 18},
          box({fontSize: 20, color: C.muted, fontWeight: 700}, d[0]), box({fontSize: 40, fontWeight: 800, color: C.navy}, d[1]));
      }),
      // Turnos que vuelan del correo a la semana
      ...WEEK.map((d, i) => {
        const at = 1.75 + i * 0.15, k = prog(t, at, 0.7, ease.outCubic), land = spring(t, at + 0.55, {freq: 2.2, damping: 0.45});
        if (t < at) return null;
        const sx = L(380, 600), sy = L(470, 560) + i * 44, ex = colX(i) + 10, ey = colY + 120;
        const x = lerp(sx, ex, k), y = lerp(sy, ey, k) - Math.sin(Math.PI * k) * 140;
        return abs({left: 0, top: 0, width: 118, transform: `translate(${x}px,${y}px) scale(${0.7 + 0.3 * k + (land - 1) * 0.08})`, fontFamily: FONT, textAlign: 'center', zIndex: 5},
          d[2] ? box({borderRadius: 16, background: C.blue, color: '#fff', padding: '16px 6px', boxShadow: '0 10px 24px rgba(21,94,232,.35)'}, box({fontSize: 24, fontWeight: 800}, d[2]), box({fontSize: 16, opacity: 0.8}, 'a'), box({fontSize: 24, fontWeight: 800}, d[3]))
            : box({borderRadius: 16, background: '#f1ece0', color: C.muted, padding: '30px 6px', fontSize: 22, fontWeight: 700}, 'Libre'));
      }),
      // Marcas de GeoVictoria
      abs({left: L(1500, 70), top: L(175, 1030), display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px', borderRadius: 999, background: '#dff3ea', color: '#1f8a5b', fontFamily: FONT, fontSize: 22, fontWeight: 800, transform: `scale(${spring(t, 3.2)})`}, icon.pin('#1f8a5b', 24), 'GeoVictoria'),
      ...Object.entries(MARKS).map(([i, [a, b]], n) => {
        const k = spring(t, 3.75 + n * 0.22, {freq: 2, damping: 0.45});
        return abs({left: colX(Number(i)) + L(8, 5), top: colY + L(330, 360), width: 122, transform: `translateY(${(1 - k) * -60}px) scale(${clamp(k)})`, opacity: clamp(k * 2), fontFamily: FONT, zIndex: 6},
          box({borderRadius: 14, background: '#e9f7ef', border: '2px solid #9fd8b8', padding: '8px 6px', textAlign: 'center', color: '#1f6e48'},
            box({display: 'flex', justifyContent: 'center'}, icon.check('#1f8a5b', 26)),
            box({fontSize: 18, fontWeight: 800}, a), box({fontSize: 18, fontWeight: 800}, b)));
      }));
  }

  // ---------- 5. Horas al minuto ----------
  const WEEKS = [[42.5, 43.1], [34, 33.6], [42.5, 46.0], [42.5, 45.8]];
  function horas(t) {
    const enter = prog(t, 0, 0.6, ease.outQuart);
    const total = keys(t, [[0.6, 0], [2.7, 168 * 60 + 30]], ease.outCubic);
    const pill = spring(t, 3.45, {freq: 1.8, damping: 0.45});
    const chartH = L(430, 600), maxV = 50, baseY = L(860, 1640), chartX = L(1100, 90), gap = L(170, 235);
    return abs({inset: 0, background: '#fff', overflow: 'hidden', transform: `translateY(${(1 - enter) * VH}px)`},
      abs({left: L(120, 90), top: L(110, 150), fontFamily: FONT, fontWeight: 800, fontSize: L(84, 100), letterSpacing: '-0.03em', color: C.navy}, ...words(t, 0.35, 'Calculado al minuto', {}, {stagger: 0.1, accent: {2: {color: C.blue}}})),
      abs({left: L(120, 90), top: L(330, 380), fontFamily: FONT, color: C.navy},
        box({fontSize: 30, fontWeight: 700, color: C.muted, opacity: prog(t, 0.6, 0.4)}, 'Trabajado en noviembre'),
        box({fontSize: L(132, 164), fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1.05, fontVariantNumeric: 'tabular-nums', color: C.navy}, fmtHM(total)),
        box({display: 'flex', flexWrap: 'wrap', maxWidth: L('none', 900), gap: 16, marginTop: 34},
          ...[['21 turnos', C.blue], ['2 atrasos', C.rose], ['1 marca pendiente', '#c08a1e']].map(([label, c], i) => {const k = spring(t, 4.5 + i * 0.18, {freq: 1.8, damping: 0.5}); return box({padding: '14px 24px', borderRadius: 999, border: `3px solid ${c}`, color: c, fontSize: 26, fontWeight: 800, transform: `translateY(${(1 - k) * 40}px)`, opacity: clamp(k * 1.5)}, label);}))),
      // Gráfico
      ...[0, 10, 20, 30, 40, 50].map((v, i) => abs({left: chartX, top: baseY - (v / maxV) * chartH, width: L(700, 900) * prog(t, 0.6 + i * 0.06, 0.6), height: 2, background: i ? '#eef1f6' : '#cfd6e2'})),
      ...WEEKS.map(([p, r], i) => {
        const kp = spring(t, 1.0 + i * 0.22, {freq: 1.3, damping: 0.6}), kr = spring(t, 1.15 + i * 0.22, {freq: 1.3, damping: 0.55});
        const x = chartX + 30 + i * gap;
        return [abs({left: x, top: baseY - (p / maxV) * chartH * kp, width: 64, height: (p / maxV) * chartH * kp, borderRadius: '14px 14px 0 0', border: `3px dashed #b7c3d9`, borderBottom: 'none', boxSizing: 'border-box'}),
          abs({left: x + 74, top: baseY - (r / maxV) * chartH * kr, width: 64, height: (r / maxV) * chartH * kr, borderRadius: '14px 14px 0 0', background: r > p ? C.blue : '#7fa6f0'}),
          abs({left: x + 20, top: baseY + 16, fontFamily: FONT, fontSize: 22, fontWeight: 700, color: C.muted, opacity: prog(t, 1 + i * 0.2, 0.4)}, `Sem ${i + 1}`)];
      }).flat(),
      abs({left: chartX + 40, top: baseY + 70, display: 'flex', gap: 28, fontFamily: FONT, fontSize: 22, color: C.muted, opacity: prog(t, 2, 0.5)},
        box({display: 'flex', alignItems: 'center', gap: 8}, box({width: 22, height: 22, border: '3px dashed #b7c3d9', borderRadius: 6}), 'Programado'),
        box({display: 'flex', alignItems: 'center', gap: 8}, box({width: 22, height: 22, background: C.blue, borderRadius: 6}), 'Trabajado')),
      abs({left: L(chartX + 330, 470), top: L(250, 880), padding: '18px 30px', borderRadius: 999, background: C.lime, color: C.navy, fontFamily: FONT, fontSize: 40, fontWeight: 800, boxShadow: '0 16px 40px rgba(143,191,85,.45)', transform: `scale(${pill}) rotate(${(1 - pill) * -8}deg)`, transformOrigin: 'bottom left'}, '+4 h 30 min extra'),
      svg({width: VW, height: VH, style: {position: 'absolute', inset: 0, pointerEvents: 'none'}},
        h('path', {d: `M ${L(chartX + 560, 760)} ${L(340, 970)} Q ${L(chartX + 640, 900)} ${L(400, 1010)} ${L(chartX + 610, chartX + 30 + 3 * gap + 106)} ${baseY - (46 / maxV) * chartH - 20}`, fill: 'none', stroke: C.navy, strokeWidth: 5, strokeLinecap: 'round', strokeDasharray: 400, strokeDashoffset: 400 * (1 - prog(t, 3.7, 0.5))})));
  }

  // ---------- 6. La plata ----------
  function plata(t) {
    const wipe = prog(t, 0, 0.75, ease.inOutQuart);
    const money = keys(t, [[2.55, 0], [3.8, 22500]], ease.outExpo);
    const big = spring(t, 2.5, {freq: 1.5, damping: 0.5});
    const exit = prog(t, 5.75, 0.6, ease.inOutCubic);
    const row = (at, ...children) => {const k = spring(t, at, {freq: 1.7, damping: 0.55}); return box({display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 22, transform: `translateX(${(1 - k) * -120}px)`, opacity: clamp(k * 1.5)}, ...children);};
    const bars = [30, 0, 90, 45, 0, 60, 30, 75, 0, 45, 60, 0, 90, 30];
    return abs({inset: 0, clipPath: `circle(${wipe * L(2300, 2400)}px at ${L(1570, 700)}px ${L(300, 1000)}px)`, background: `linear-gradient(135deg, ${C.blue}, #0f47c4)`, overflow: 'hidden', transform: `scale(${1 - exit * 0.12})`, borderRadius: exit * 60},
      abs({inset: 0, backgroundImage: 'radial-gradient(rgba(255,255,255,.12) 1.5px, transparent 1.6px)', backgroundSize: '48px 48px', backgroundPosition: `${-t * 10}px 0`}),
      abs({left: L(130, 80), top: L(150, 230), right: L('auto', 60), fontFamily: FONT, color: '#fff'},
        row(0.55, box({fontSize: 110, fontWeight: 800, letterSpacing: '-0.03em'}, '$5.000'), box({fontSize: 40, fontWeight: 600, opacity: 0.85}, 'por hora extra')),
        row(1.35, box({fontSize: 90, fontWeight: 800, color: C.lime, transform: `rotate(${(1 - prog(t, 1.35, 0.6)) * -180}deg)`, display: 'inline-block'}, '×'), box({fontSize: 110, fontWeight: 800, letterSpacing: '-0.03em'}, '4 h 30 min')),
        box({height: 4, width: L(760, 900) * prog(t, 2.2, 0.5, ease.outQuart), background: 'rgba(255,255,255,.5)', borderRadius: 2, margin: '26px 0 10px'}),
        box({fontSize: L(250, 215), fontWeight: 800, letterSpacing: '-0.05em', lineHeight: 1, color: C.lime, fontVariantNumeric: 'tabular-nums', transform: `scale(${0.7 + big * 0.3})`, transformOrigin: 'left center', opacity: clamp(big * 2), textShadow: '0 20px 60px rgba(0,0,0,.25)'}, fmtCLP(money)),
        box({fontSize: 48, fontWeight: 700, marginTop: 6, opacity: prog(t, 3.1, 0.5)}, 'por cobrar este mes')),
      // Histograma de horas extra por día
      abs({left: L(1240, 80), top: L(300, 1260), width: L(560, 920), height: L(420, 460), borderRadius: 30, background: 'rgba(255,255,255,.1)', border: '2px solid rgba(255,255,255,.2)', padding: 34, boxSizing: 'border-box', fontFamily: FONT, color: '#fff', transform: `translateY(${(1 - spring(t, 1.0, {freq: 1.4, damping: 0.6})) * 200}px)`, opacity: prog(t, 1.0, 0.5)},
        box({fontSize: 26, fontWeight: 700, opacity: 0.85}, 'Horas extra por día'),
        box({display: 'flex', alignItems: 'flex-end', gap: 10, height: 230, marginTop: 30},
          ...bars.map((v, i) => {const k = spring(t, 2.6 + i * 0.07, {freq: 1.8, damping: 0.5}); return box({flex: 1, height: Math.max(6, v * 2.4 * k), borderRadius: 6, background: v ? C.lime : 'rgba(255,255,255,.25)'});})),
        box({display: 'flex', justifyContent: 'space-between', marginTop: 14, fontSize: 20, opacity: 0.75}, h('span', {}, '1 nov'), h('span', {}, '14 nov'))),
      ...Array.from({length: 16}, (_, i) => {const k = prog(t, 3.8, 1.2, ease.outCubic), a = -Math.PI / 2 + (rand(i + 5) - 0.5) * 2.2, d = 200 + rand(i + 11) * 260; return abs({left: L(560, 460), top: L(640, 1000), width: 18, height: 18, borderRadius: 9, background: i % 3 ? C.lime : C.gold, transform: `translate(${Math.cos(a) * d * k}px,${Math.sin(a) * d * k + k * k * 260}px) scale(${1 - k * 0.7})`, opacity: t > 3.8 ? 1 - k : 0});}));
  }

  // ---------- 7. Avisos ----------
  const NOTIFS = [['Llegó tu horario', '5 turnos desde el lunes 1. Toca para verlos.'], ['Te falta marcar la salida', 'Turno de ayer: hay entrada pero no salida.'], ['Tus horas de noviembre están listas', '168 h 30 min · $22.500 por cobrar']];
  function avisos(t) {
    const enter = prog(t, 0, 0.6, ease.outQuart);
    const phone = spring(t, 0.3, {freq: 1.2, damping: 0.55});
    const exit = prog(t, 5.75, 0.6, ease.inOutCubic);
    const ring = t > 0.7 && t < 2.2 ? Math.sin((t - 0.7) * 28) * 18 * (1 - (t - 0.7) / 1.5) : 0;
    return abs({inset: 0, background: `radial-gradient(circle at ${L('70% 40%', '50% 65%')}, #213a6b, ${C.navy} 65%)`, overflow: 'hidden', opacity: enter, transform: `scale(${1 + exit * 0.1})`},
      abs({left: L(130, 90), top: L(330, 190), fontFamily: FONT, color: '#fff'},
        box({display: 'inline-flex', padding: 20, borderRadius: 28, background: 'rgba(200,242,107,.14)', transform: `rotate(${ring}deg) scale(${spring(t, 0.55)})`, transformOrigin: '50% 10%'}, icon.bell(C.lime, 72)),
        box({fontSize: L(130, 124), fontWeight: 800, letterSpacing: '-0.04em', marginTop: 24}, ...words(t, 0.55, 'Te avisamos.', {}, {stagger: 0.12})),
        box({fontSize: 46, fontWeight: 500, opacity: 0.8, marginTop: 8}, ...words(t, 1.1, 'Antes de que se te olvide.', {}, {stagger: 0.08, rise: 24}))),
      abs({left: L(1180, 305), top: L(110, 800), width: 470, height: 940, borderRadius: 74, background: '#0b1426', border: '14px solid #1c2a45', boxShadow: '0 50px 120px rgba(0,0,0,.5)', overflow: 'hidden', transform: `translateY(${(1 - phone) * 700}px) rotate(${-7 + phone * 3}deg)`},
        abs({inset: 0, background: 'linear-gradient(170deg,#2f5f56,#14323a 55%,#0d2229)'}),
        abs({left: '50%', top: 18, width: 150, height: 36, marginLeft: -75, borderRadius: 20, background: '#000'}),
        abs({top: 96, width: '100%', textAlign: 'center', fontFamily: FONT, color: '#fff'}, box({fontSize: 26, opacity: 0.8}, 'lunes 1 de diciembre'), box({fontSize: 120, fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1}, '9:41')),
        ...NOTIFS.map(([title, body], i) => {
          const at = 1.4 + i * 1.2, k = spring(t, at, {freq: 1.7, damping: 0.5}), push = NOTIFS.slice(i + 1).reduce((n, _, j) => n + spring(t, 1.4 + (i + 1 + j) * 1.2, {freq: 1.7, damping: 0.6}) * 156, 0);
          return abs({left: 22, right: 22, top: 300 + push, transform: `translateY(${(1 - k) * -260}px) scale(${0.9 + 0.1 * clamp(k)})`, opacity: clamp(k * 2), padding: 18, borderRadius: 28, background: 'rgba(255,255,255,.92)', display: 'flex', gap: 14, fontFamily: FONT, color: C.ink, boxShadow: '0 12px 30px rgba(0,0,0,.25)'},
            box({flex: 'none'}, logo(54)),
            box({}, box({display: 'flex', justifyContent: 'space-between', fontSize: 16, color: C.muted}, h('span', {}, 'MI JORNADA'), h('span', {}, 'ahora')), box({fontSize: 22, fontWeight: 800, marginTop: 2}, title), box({fontSize: 19, color: '#4a5568', marginTop: 2}, body)));
        })));
  }

  // ---------- 8. Cierre ----------
  function outro(t) {
    const bg = prog(t, 0, 0.8, ease.inOutQuart);
    const pop = spring(t, 0.3, {freq: 1.5, damping: 0.45});
    const urlK = spring(t, 1.85, {freq: 1.6, damping: 0.55});
    const under = prog(t, 1.45, 0.7, ease.outQuart);
    return abs({inset: 0, background: C.cream, overflow: 'hidden', opacity: prog(t, 0, 0.3)},
      abs({left: VW / 2 - L(1400, 1250), top: VH / 2 - L(1400, 1250), width: L(2800, 2500), height: L(2800, 2500), borderRadius: '50%', background: C.lime, transform: `scale(${bg})`}),
      ...Array.from({length: 60}, (_, i) => {const at = 1.3 + rand(i) * 0.6, k = clamp((t - at) / 3.2); if (t < at) return null; return abs({left: rand(i + 3) * VW, top: -40 + k * (VH + 120), width: 14, height: 22, borderRadius: 3, background: [C.navy, C.blue, '#fff', C.gold, C.rose][i % 5], transform: `rotate(${k * 720 * (rand(i + 7) - 0.5)}deg) translateX(${Math.sin(k * 8 + i) * 40}px)`, opacity: 0.9});}),
      abs({inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, color: C.navy},
        box({transform: `scale(${pop}) rotate(${(1 - pop) * 30}deg)`}, logo(170, true)),
        box({marginTop: 30, fontSize: L(150, 140), fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.02, position: 'relative', maxWidth: L('none', 820), textAlign: 'center'}, ...words(t, 0.7, 'Tu tiempo, en orden.', {}, {stagger: 0.12}),
          svg({viewBox: '0 0 520 40', width: L(520, 500), height: 40, style: {position: 'absolute', right: L(10, 150), bottom: -30, overflow: 'visible'}}, h('path', {d: 'M5 22 C 140 4, 300 36, 515 12', fill: 'none', stroke: C.navy, strokeWidth: 12, strokeLinecap: 'round', strokeDasharray: 560, strokeDashoffset: 560 * (1 - under)}))),
        box({marginTop: 70, display: 'flex', alignItems: 'center', gap: 16, padding: '20px 36px', borderRadius: 999, background: C.navy, color: '#fff', fontSize: 40, fontWeight: 700, transform: `translateY(${(1 - urlK) * 80}px)`, opacity: clamp(urlK * 1.6)}, 'app.mijornada.workers.dev')));
  }

  const RENDER = {hook, problem, reveal, turnos, horas, plata, avisos, outro};

  // Fotograma completo en el instante t.
  function frame(t) {
    const layers = SCENES.filter((s, i) => t >= s.start - (i ? 0 : 0) && t < s.end + (i < SCENES.length - 1 ? OVERLAP : 1)).map((s) => h('div', {key: s.id, style: {position: 'absolute', inset: 0}}, RENDER[s.id](t - s.start)));
    return h('div', {style: {position: 'relative', width: VW, height: VH, overflow: 'hidden', background: C.cream, fontFamily: FONT}}, ...layers);
  }
  return {frame, W: VW, H: VH, FPS, DURATION, SCENES, CUES, musicVolume};
}
