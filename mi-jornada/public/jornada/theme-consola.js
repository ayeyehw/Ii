// Tema Consola: ambiente de partículas, arranque, transiciones suaves, sonidos de navegación,
// teclado y mando (Gamepad API). Solo se carga si el tema está activo (ver theme-loader.js).
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOBILE = matchMedia('(max-width: 760px)').matches;
const $ = (s) => document.querySelector(s);
const EASE = 'cubic-bezier(.2,.8,.2,1)', SPRING = 'cubic-bezier(.34,1.4,.64,1)';

// ---------- arranque ----------
function boot() {
  let seen = false; try { seen = sessionStorage.getItem('cs-boot') === '1'; sessionStorage.setItem('cs-boot', '1'); } catch {}
  if (seen || REDUCED) return;
  const el = document.createElement('div');
  el.className = 'cs-boot';
  el.innerHTML = `<svg viewBox="0 0 120 120"><defs><filter id="csglow"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <rect class="cs-boot-ring" x="10" y="10" width="100" height="100" rx="28" fill="none" stroke="#fff" stroke-width="2.5" filter="url(#csglow)" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
    <text class="cs-boot-text" x="60" y="76" text-anchor="middle" font-family="DM Sans,system-ui,sans-serif" font-size="46" font-weight="300" fill="#fff" letter-spacing="-2" opacity="0">mj</text></svg>`;
  document.body.append(el);
  el.querySelector('.cs-boot-ring').animate([{strokeDashoffset: 100}, {strokeDashoffset: 0}], {duration: 900, easing: EASE, fill: 'forwards'});
  el.querySelector('.cs-boot-text').animate([{opacity: 0, transform: 'translateY(6px)'}, {opacity: 1, transform: 'none'}], {duration: 600, delay: 500, easing: EASE, fill: 'forwards'});
  el.querySelector('svg').animate([{transform: 'scale(1)', filter: 'brightness(1)'}, {transform: 'scale(1.06)', filter: 'brightness(1.6)'}, {transform: 'scale(1)', filter: 'brightness(1)'}], {duration: 700, delay: 1000, easing: 'ease-in-out'});
  el.animate([{opacity: 1}, {opacity: 0}], {duration: 600, delay: 1600, easing: 'ease-in', fill: 'forwards'}).finished.then(() => el.remove());
}

// ---------- ambiente: cintas de partículas que fluyen ----------
function ambient() {
  const canvas = document.createElement('canvas');
  canvas.className = 'cs-ambient'; canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 1.5);
  let W = 0, H = 0;
  const resize = () => { W = innerWidth; H = innerHeight; canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.width = W + 'px'; canvas.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  resize(); addEventListener('resize', resize);
  const ribbons = [{y: 0.62, amp: 0.10, len: 1.2, sp: 0.06, col: '127,196,255', n: MOBILE ? 70 : 140, w: 0.10}, {y: 0.7, amp: 0.07, len: 1.8, sp: -0.045, col: '255,255,255', n: MOBILE ? 50 : 110, w: 0.07}, {y: 0.55, amp: 0.06, len: 2.6, sp: 0.03, col: '61,139,255', n: MOBILE ? 40 : 90, w: 0.12}];
  const dust = Array.from({length: MOBILE ? 30 : 60}, () => ({x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.4, v: 0.004 + Math.random() * 0.01, p: Math.random() * 6.28}));
  if (REDUCED) { draw(0); return; }
  let last = 0;
  function draw(now) {
    if (now - last > 33 || REDUCED) {
      last = now; const t = now / 1000;
      ctx.clearRect(0, 0, W, H);
      for (const r of ribbons) {
        for (let i = 0; i < r.n; i++) {
          const k = i / r.n, x = k * W, phase = k * Math.PI * 2 * r.len + t * r.sp * 6;
          for (let layer = -2; layer <= 2; layer++) {
            const y = H * (r.y + Math.sin(phase + layer * 0.18) * r.amp + layer * r.w * 0.06 + Math.sin(k * 11 + t * 0.6) * 0.008);
            const a = (0.18 + 0.32 * Math.pow(Math.sin(phase * 0.5 + t * 0.4) * 0.5 + 0.5, 2)) * (1 - Math.abs(layer) * 0.22);
            ctx.fillStyle = `rgba(${r.col},${a.toFixed(3)})`;
            ctx.fillRect(x + Math.sin(t + i) * 2, y, 1.6, 1.6);
          }
        }
      }
      for (const d of dust) { d.y -= d.v * 0.016; if (d.y < -0.02) d.y = 1.02; const a = 0.15 + 0.25 * Math.sin(t * 1.3 + d.p); ctx.fillStyle = `rgba(200,225,255,${a.toFixed(3)})`; ctx.beginPath(); ctx.arc(d.x * W + Math.sin(t * 0.5 + d.p) * 10, d.y * H, d.r, 0, 6.28); ctx.fill(); }
    }
    if (!document.hidden && !REDUCED) requestAnimationFrame(draw);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(draw); });
  requestAnimationFrame(draw);
}

// ---------- hora arriba a la derecha y nombre de sección en celular ----------
function clock() {
  const place = () => {
    const bar = $('.topbar'); if (!bar) return;
    let c = $('.cs-clock'); if (!c) { c = document.createElement('span'); c.className = 'cs-clock'; c.setAttribute('aria-hidden', 'true'); bar.prepend(c); }
    c.textContent = new Date().toLocaleTimeString('es-CL', {hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Santiago'});
  };
  place(); setInterval(place, 15000);
  let name = $('.cs-section-name'); if (!name) { name = document.createElement('div'); name.className = 'cs-section-name'; document.body.append(name); }
  const setName = () => { const b = $('.sidebar nav button.active'); name.textContent = (b?.title || b?.textContent || '').replace(/^[^\p{L}]+/u, '').trim(); };
  setName(); new MutationObserver(setName).observe($('.sidebar nav'), {attributes: true, subtree: true, attributeFilter: ['class']});
}

// ---------- sonidos de navegación (sintetizados, sin archivos) ----------
let audio = null, unlocked = false;
const unlock = () => { if (unlocked) return; unlocked = true; try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch {} };
addEventListener('pointerdown', unlock, {once: true, capture: true}); addEventListener('keydown', unlock, {once: true, capture: true});
function blip(kind = 'move') {
  if (!audio || REDUCED) return;
  const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain(), f = audio.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = 3200;
  o.type = 'sine';
  const [f0, f1, vol, dur] = kind === 'select' ? [660, 990, 0.08, 0.16] : kind === 'back' ? [520, 330, 0.06, 0.14] : [880, 940, 0.035, 0.07];
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.6);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f).connect(g).connect(audio.destination); o.start(t); o.stop(t + dur + 0.02);
}

// ---------- transiciones al cambiar de sección ----------
function transitions() {
  const view = $('#view'); if (!view || REDUCED) return;
  let lastPage = '';
  const animate = () => {
    const page = $('.sidebar nav button.active')?.dataset.page || '';
    const changed = page !== lastPage; lastPage = page;
    if (!changed) return;
    const heading = $('.page-heading');
    heading?.animate([{opacity: 0, transform: 'translateX(-24px)'}, {opacity: 1, transform: 'none'}], {duration: 600, easing: EASE});
    const items = [...view.querySelectorAll(':scope > *, :scope > * > .week-main > *, :scope > * > .week-aside > *')].filter((el) => el.offsetParent !== null).slice(0, 14);
    items.forEach((el, i) => el.animate([{opacity: 0, transform: 'translateY(28px) scale(.985)'}, {opacity: 1, transform: 'none'}], {duration: 700, delay: 60 + i * 55, easing: SPRING, fill: 'backwards'}));
  };
  new MutationObserver(animate).observe(view, {childList: true});
  animate();
}

// ---------- navegación: ratón, teclado y mando ----------
function navigation() {
  const buttons = () => [...document.querySelectorAll('.sidebar nav button')];
  const go = (dir) => { const list = buttons(), i = list.findIndex((b) => b.classList.contains('active')), next = list[(i + dir + list.length) % list.length]; if (next) { next.click(); next.focus({preventScroll: true}); blip('move'); } };
  document.querySelector('.sidebar nav')?.addEventListener('pointerover', (e) => { if (e.target.closest('button') && e.pointerType === 'mouse') blip('move'); });
  document.querySelector('.sidebar nav')?.addEventListener('click', () => blip('select'));
  addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
    if (e.key === 'ArrowRight' && e.target.closest?.('.sidebar nav') || e.key === ']') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft' && e.target.closest?.('.sidebar nav') || e.key === '[') { e.preventDefault(); go(-1); }
  });
  // Mando: cruceta o gatillos para cambiar de sección, A para elegir, B para volver.
  let pads = 0, prev = {};
  addEventListener('gamepadconnected', () => { pads++; if (pads === 1) requestAnimationFrame(poll); showToast('Mando conectado'); });
  addEventListener('gamepaddisconnected', () => { pads = Math.max(0, pads - 1); });
  function pressed(gp, i) { return gp.buttons[i]?.pressed; }
  function poll() {
    for (const gp of navigator.getGamepads ? navigator.getGamepads() : []) {
      if (!gp) continue;
      const now = {};
      for (const i of [0, 1, 4, 5, 12, 13, 14, 15]) now[i] = pressed(gp, i);
      const axis = gp.axes[0] || 0; now.ax = axis > 0.6 ? 1 : axis < -0.6 ? -1 : 0;
      const p = prev[gp.index] || {};
      const edge = (k) => now[k] && !p[k];
      if (edge(15) || edge(5) || (now.ax === 1 && p.ax !== 1)) go(1);
      if (edge(14) || edge(4) || (now.ax === -1 && p.ax !== -1)) go(-1);
      if (edge(13)) { scrollBy({top: 260, behavior: 'smooth'}); blip('move'); }
      if (edge(12)) { scrollBy({top: -260, behavior: 'smooth'}); blip('move'); }
      if (edge(0)) { (document.activeElement && document.activeElement !== document.body ? document.activeElement : document.querySelector('.sidebar nav button.active'))?.click(); blip('select'); }
      if (edge(1)) { const d = document.querySelector('dialog[open]'); if (d) d.close(); else document.querySelector('.vp-skip')?.click(); blip('back'); }
      prev[gp.index] = now;
    }
    if (pads > 0) requestAnimationFrame(poll);
  }
}
function showToast(text) { const t = document.getElementById('toast'); if (!t) return; t.textContent = text; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 1800); }

boot();
ambient();
const start = () => { clock(); transitions(); navigation(); };
if (document.querySelector('.sidebar nav')) start(); else addEventListener('DOMContentLoaded', start);
