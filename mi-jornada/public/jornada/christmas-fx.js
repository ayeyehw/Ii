// Efectos navideños interactivos (se cargan solo en temporada, desde christmas.js).
// - Nieve en canvas con viento, balanceo y profundidad, que se acumula sobre las tarjetas.
// - El viento sigue al ratón (o la inclinación del celular en Android).
// - Aurora boreal suave, trineo que cruza la luna, destellos al tocar el fondo.
// - Cuenta regresiva a Navidad junto a la fecha.
// Se pausa con la pestaña oculta y se apaga con "reducir movimiento".
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOBILE = matchMedia('(max-width: 650px)').matches;
const DPR = Math.min(devicePixelRatio || 1, MOBILE ? 1.5 : 2);
const COLORS = {snow: '#f2faf6', gold: '#f5d78e', lime: '#c8f26b', mint: '#9cd9be', rose: '#df8c8e'};

// ---------- cuenta regresiva ----------
function countdown() {
  const label = document.getElementById('todayLabel');
  if (!label || document.getElementById('xmasCountdown')) return;
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Santiago', year: 'numeric', month: '2-digit', day: '2-digit'}).formatToParts(new Date()).map((x) => [x.type, x.value]));
  const today = Date.UTC(+p.year, +p.month - 1, +p.day), year = +p.month === 1 ? +p.year - 1 : +p.year;
  const days = Math.round((Date.UTC(year, 11, 25) - today) / 86400000);
  const text = days > 1 ? `Faltan ${days} días para Navidad` : days === 1 ? 'Mañana es Navidad' : days === 0 ? '¡Feliz Navidad!' : '¡Feliz Año Nuevo!';
  const chip = document.createElement('span');
  chip.id = 'xmasCountdown'; chip.className = 'xmas-countdown';
  chip.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 9.6 7.4 4 8l4.2 3.8L7 17.5l5-2.9 5 2.9-1.2-5.7L20 8l-5.6-.6Z" fill="currentColor"/></svg><span>${text}</span>`;
  label.after(chip);
}

// ---------- nieve con acumulación ----------
function snow() {
  document.querySelector('#christmasAtmosphere .xmas-snow')?.remove(); // reemplaza la nieve CSS
  const canvas = document.createElement('canvas');
  canvas.className = 'xmas-canvas'; canvas.setAttribute('aria-hidden', 'true');
  document.getElementById('christmasAtmosphere')?.append(canvas);
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0;
  const resize = () => { W = innerWidth; H = innerHeight; canvas.width = W * DPR; canvas.height = H * DPR; canvas.style.width = W + 'px'; canvas.style.height = H + 'px'; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); piles.clear(); };
  const COUNT = MOBILE ? 70 : 150;
  const flakes = Array.from({length: COUNT}, () => newFlake(true));
  function newFlake(anywhere) {
    const z = Math.random(); // profundidad: 0 lejos, 1 cerca
    return {x: Math.random() * (innerWidth + 200) - 100, y: anywhere ? Math.random() * innerHeight : -10 - Math.random() * 40, z, r: 0.8 + z * 2.6, vy: 18 + z * 46, phase: Math.random() * 6.28, sway: 8 + Math.random() * 18, a: 0.35 + z * 0.55};
  }
  // Viento: sigue el movimiento del ratón o la inclinación del celular.
  let wind = 0, windTarget = 0, lastX = null;
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; if (lastX !== null) windTarget = Math.max(-60, Math.min(60, windTarget + (e.clientX - lastX) * 0.6)); lastX = e.clientX; }, {passive: true});
  addEventListener('deviceorientation', (e) => { if (typeof e.gamma === 'number') windTarget = Math.max(-60, Math.min(60, e.gamma * 1.6)); }, {passive: true});

  // Nieve acumulada sobre el borde superior de las tarjetas.
  const SURFACES = '.today-card,.schedule,.week-summary,.alerts-panel,.connection,.sync-banner,.report-card,.pay-box,.post,.community-intro+section';
  const piles = new Map(); // elemento -> Float32Array con la altura de nieve por columna de 6 px
  let rects = [], rectsAt = 0;
  const readRects = () => { rects = [...document.querySelectorAll(SURFACES)].map((el) => ({el, r: el.getBoundingClientRect()})).filter(({r}) => r.width > 120 && r.bottom > 0 && r.top < H && r.top > 40); rectsAt = performance.now(); };
  addEventListener('scroll', () => { piles.clear(); rectsAt = 0; }, {passive: true});
  const pileOf = (el, width) => { let p = piles.get(el); if (!p || p.length !== Math.ceil(width / 6)) { p = new Float32Array(Math.ceil(width / 6)); piles.set(el, p); } return p; };

  // Destellos al tocar el fondo.
  const sparks = [];
  addEventListener('pointerdown', (e) => {
    if (e.target.closest('button,a,input,select,textarea,label,dialog,.connection,.schedule,.today-card,.week-summary,.sidebar,.vp-root,.post')) return;
    for (let i = 0; i < 16; i++) { const ang = Math.random() * 6.28, sp = 60 + Math.random() * 160; sparks.push({x: e.clientX, y: e.clientY, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 60, life: 1, r: 1.5 + Math.random() * 2.5, c: [COLORS.snow, COLORS.gold, COLORS.lime, COLORS.mint][i % 4], star: i % 3 === 0}); }
  }, {passive: true});

  const star = (x, y, r) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, rr = i % 2 ? r * 0.4 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); };
  let last = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (now - rectsAt > 900) readRects();
    wind += (windTarget - wind) * Math.min(1, dt * 1.5); windTarget *= Math.pow(0.4, dt);
    ctx.clearRect(0, 0, W, H);
    // copos
    ctx.fillStyle = COLORS.snow;
    for (const f of flakes) {
      f.phase += dt * (0.8 + f.z);
      f.y += f.vy * dt; f.x += (Math.sin(f.phase) * f.sway + wind * (0.4 + f.z)) * dt;
      let landed = false;
      if (f.z > 0.35) for (const {el, r} of rects) {
        if (f.x > r.left + 6 && f.x < r.right - 6 && f.y >= r.top - 2 && f.y <= r.top + 6) {
          const p = pileOf(el, r.width), col = Math.floor((f.x - r.left) / 6);
          if (p[col] < 16) { p[col] += 1.6 + f.r * 0.5; if (col > 0) p[col - 1] += 0.6; if (col < p.length - 1) p[col + 1] += 0.6; }
          landed = true; break;
        }
      }
      if (landed || f.y > H + 10 || f.x < -120 || f.x > W + 120) Object.assign(f, newFlake(false));
      ctx.globalAlpha = f.a; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    // montoncitos de nieve
    ctx.globalAlpha = 0.95;
    for (const {el, r} of rects) {
      const p = piles.get(el); if (!p) continue;
      ctx.beginPath(); ctx.moveTo(r.left + 4, r.top + 1);
      for (let i = 0; i < p.length; i++) { p[i] = Math.max(0, p[i] - dt * 0.05); const h = (p[i] + (p[i - 1] || p[i]) + (p[i + 1] || p[i])) / 3; ctx.lineTo(r.left + i * 6 + 3, r.top + 1 - h); }
      ctx.lineTo(r.right - 4, r.top + 1); ctx.closePath();
      ctx.shadowColor = 'rgba(255,255,255,.6)'; ctx.shadowBlur = 6; ctx.fill(); ctx.shadowBlur = 0;
    }
    // destellos
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.life -= dt * 1.3; if (s.life <= 0) { sparks.splice(i, 1); continue; }
      s.vy += 220 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.98;
      ctx.globalAlpha = s.life; ctx.fillStyle = s.c;
      if (s.star) star(s.x, s.y, s.r * 2.2); else { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill(); }
    }
    ctx.globalAlpha = 1; ctx.fillStyle = COLORS.snow;
    if (!document.hidden) requestAnimationFrame(tick);
  }
  resize(); addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); requestAnimationFrame(tick); } });
  requestAnimationFrame(tick);
}

// ---------- aurora boreal ----------
function aurora() {
  const sky = document.querySelector('#christmasBackdrop .xmas-sky');
  if (!sky) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'xmas-aurora'; canvas.setAttribute('aria-hidden', 'true');
  sky.prepend(canvas);
  const ctx = canvas.getContext('2d'), scale = 0.5; // se dibuja a media resolución: es una luz difusa
  let W = 0, H = 0;
  const resize = () => { W = Math.ceil(innerWidth * scale); H = Math.ceil(innerHeight * 0.6 * scale); canvas.width = W; canvas.height = H; };
  const bands = [{c: [156, 217, 190], y: 0.30, amp: 0.09, len: 1.3, sp: 0.07, a: 0.16}, {c: [200, 242, 107], y: 0.42, amp: 0.07, len: 1.8, sp: -0.05, a: 0.10}, {c: [120, 200, 220], y: 0.22, amp: 0.06, len: 2.4, sp: 0.04, a: 0.08}];
  let lastDraw = 0;
  function draw(now) {
    if (now - lastDraw > 66) { // ~15 fps: movimiento lento, poco gasto
      lastDraw = now; const t = now / 1000;
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
      for (const b of bands) {
        for (let x = 0; x <= W; x += 3) {
          const k = x / W, y = H * (b.y + Math.sin(k * Math.PI * b.len + t * b.sp * 6) * b.amp + Math.sin(k * 9 + t * 0.4) * 0.015);
          const hgt = H * (0.18 + 0.12 * Math.sin(k * 5 + t * 0.3)), alpha = b.a * (0.55 + 0.45 * Math.sin(k * 7 - t * 0.5));
          const g = ctx.createLinearGradient(0, y - hgt, 0, y + 6);
          g.addColorStop(0, `rgba(${b.c},0)`); g.addColorStop(0.8, `rgba(${b.c},${alpha})`); g.addColorStop(1, `rgba(${b.c},0)`);
          ctx.fillStyle = g; ctx.fillRect(x, y - hgt, 3.5, hgt + 6);
        }
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    if (!document.hidden) requestAnimationFrame(draw);
  }
  resize(); addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(draw); });
  requestAnimationFrame(draw);
}

// ---------- trineo ----------
function sleigh() {
  const sky = document.querySelector('#christmasBackdrop .xmas-sky');
  if (!sky) return;
  const el = document.createElement('div');
  el.className = 'xmas-sleigh'; el.setAttribute('aria-hidden', 'true');
  // Silueta: tres renos y el trineo, unidos por las riendas.
  const deer = (x) => `<path d="M${x} 20c2-4 6-5 9-4l3-6 1 1-2 5 3-2 1 1-3 3c2 1 3 3 2 5l-2-1-1 4h-2l1-4-6-1-2 4h-2l2-5c-2-1-2-0-2 0Z"/><path d="M${x + 12} 10l-1-5m1 5 3-4" stroke="currentColor" stroke-width="1.2" fill="none"/>`;
  el.innerHTML = `<svg viewBox="0 0 150 34" fill="currentColor">${deer(4)}${deer(30)}${deer(56)}<path d="M20 22 C 50 24, 80 24, 104 22" stroke="currentColor" stroke-width=".8" fill="none"/><path d="M96 14h28c4 0 6 2 6 6v4h-30Z"/><path d="M92 29h40c3 0 5-2 6-4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="112" cy="9" r="4"/><path d="M108 12h9v5h-9Z"/><circle cx="7" cy="17" r="1.6" fill="#ff6b6b"/></svg>`;
  sky.append(el);
  const fly = () => {
    if (document.hidden) return setTimeout(fly, 5000);
    const w = innerWidth, h = innerHeight, top = MOBILE ? 60 : Math.max(120, h * 0.18), dur = MOBILE ? 9000 : 13000;
    el.animate([
      {transform: `translate(${-200}px, ${top + 40}px) rotate(-6deg)`, opacity: 0},
      {opacity: 0.85, offset: 0.1},
      {transform: `translate(${w * 0.5}px, ${top - 30}px) rotate(-2deg)`, offset: 0.5},
      {opacity: 0.85, offset: 0.9},
      {transform: `translate(${w + 200}px, ${top + 10}px) rotate(4deg)`, opacity: 0},
    ], {duration: dur, easing: 'cubic-bezier(.45,.05,.55,.95)'}).finished.then(() => setTimeout(fly, 35000 + Math.random() * 25000));
  };
  setTimeout(fly, 6000);
}

// ---------- guirnalda de pino con luces ----------
function garland() {
  const host = document.getElementById('christmasAtmosphere');
  if (!host || document.querySelector('.xmas-pine')) return;
  const wrap = document.createElement('div');
  wrap.className = 'xmas-pine'; wrap.setAttribute('aria-hidden', 'true');
  host.prepend(wrap);
  const PALETTE = [['#ffd27a', '#e0a63a'], ['#ff8f8f', '#d9535b'], ['#8ff0c4', '#3fbf8a'], ['#9fd2ff', '#4a8fd6'], ['#e2ff86', '#9ccf3a']];
  let bulbs = [];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const build = () => {
    seed = 7;
    const W = innerWidth, SEG = MOBILE ? 120 : 170, SAG = MOBILE ? 9 : 13, TOP = 4, n = Math.max(2, Math.round(W / SEG)), seg = W / n;
    const needles = ['', '', ''], tones = ['#1d5642', '#2b7356', '#3f8f6a'];
    let lights = '', bows = '', halos = '';
    bulbs = [];
    // Curva de cada tramo (parábola entre dos anclajes).
    const at = (i, t) => { const x0 = i * seg, x = x0 + seg * t, y = TOP + 4 * SAG * t * (1 - t); return [x, y]; };
    for (let i = 0; i < n; i++) {
      // Agujas de pino a lo largo de la curva.
      for (let t = 0; t <= 1; t += 3.5 / seg) {
        const [x, y] = at(i, t);
        for (let k = 0; k < (MOBILE ? 4 : 6); k++) {
          const ang = rnd() * Math.PI * 2, len = 4 + rnd() * 5.5, tone = Math.floor(rnd() * 3);
          needles[tone] += `M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(ang) * len).toFixed(1)} ${(Math.sin(ang) * len * 0.75).toFixed(1)}`;
        }
      }
      // Bombillas colgando del tramo.
      const count = MOBILE ? 3 : 4;
      for (let k = 1; k <= count; k++) {
        const t = k / (count + 1), [x, y] = at(i, t), c = PALETTE[(i * count + k) % PALETTE.length], id = bulbs.length, tilt = (t - 0.5) * 24;
        halos += `<circle class="xb-halo" data-b="${id}" cx="${x.toFixed(1)}" cy="${(y + 13).toFixed(1)}" r="${MOBILE ? 10 : 12}" fill="url(#xg-halo-${(i * count + k) % PALETTE.length})"/>`;
        lights += `<g transform="translate(${x.toFixed(1)} ${(y + 2).toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(.78)"><path d="M0 -4v6" stroke="#244a3c" stroke-width="1.4"/><rect x="-3.2" y="1" width="6.4" height="5" rx="1.2" fill="url(#xg-cap)"/><path class="xb-glass" data-b="${id}" d="M0 5c-5.2 0-6.6 6.4-6.6 9.8 0 4.6 3.3 8.4 6.6 9.8 3.3-1.4 6.6-5.2 6.6-9.8C6.6 11.4 5.2 5 0 5Z" fill="url(#xg-glass-${(i * count + k) % PALETTE.length})"/><ellipse cx="-2.4" cy="11.5" rx="1.4" ry="3" fill="#fff" opacity=".75"/></g>`;
      }
      // Moño rojo en cada anclaje.
      const bx = i * seg;
      bows += `<g transform="translate(${bx.toFixed(1)} ${TOP}) scale(.75)"><path d="M0 0C-7-9-17-7-15 0-17 7-7 9 0 0Z" fill="#c8424e"/><path d="M0 0C7-9 17-7 15 0 17 7 7 9 0 0Z" fill="#c8424e"/><path d="M0 0C-5-5-11-4-11 0" stroke="#8f2533" stroke-width="1.2" fill="none"/><path d="M0 0C5-5 11-4 11 0" stroke="#8f2533" stroke-width="1.2" fill="none"/><path d="M-1 2-6 15-3 14-1 17 0 3Z M1 2 6 15 3 14 1 17 0 3Z" fill="#a8323e"/><circle r="3.4" fill="#e05a66"/></g>`;
    }
    const grads = PALETTE.map(([light, dark], j) => `<radialGradient id="xg-glass-${j}" cx="40%" cy="35%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></radialGradient><radialGradient id="xg-halo-${j}"><stop offset="0" stop-color="${light}" stop-opacity=".75"/><stop offset=".45" stop-color="${light}" stop-opacity=".22"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient>`).join('');
    wrap.innerHTML = `<svg width="${W}" height="${TOP + SAG + 30}" viewBox="0 0 ${W} ${TOP + SAG + 30}"><defs>${grads}<linearGradient id="xg-cap" x1="0" x2="1"><stop offset="0" stop-color="#8a6a2a"/><stop offset=".5" stop-color="#f1d58e"/><stop offset="1" stop-color="#7a5a20"/></linearGradient></defs>
      <g class="xb-halos">${halos}</g>
      ${needles.map((d, k) => `<path d="${d}" stroke="${tones[k]}" stroke-width="${MOBILE ? 1.7 : 1.9}" stroke-linecap="round" fill="none"/>`).join('')}
      <g class="xb-lights">${lights}</g>${bows}</svg>`;
    const haloEls = [...wrap.querySelectorAll('.xb-halo')];
    bulbs = [...wrap.querySelectorAll('.xb-glass')].map((glass, i) => ({glass, halo: haloEls[i], phase: rnd() * 6.28, speed: 0.6 + rnd() * 1.4}));
  };
  build();
  let resizeTimer; addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(build, 200); });
  // Más delgada al hacer scroll, para no tapar contenido.
  const compact = () => wrap.classList.toggle('is-compact', scrollY > 40);
  addEventListener('scroll', compact, {passive: true}); compact();
  if (REDUCED) return; // luces fijas encendidas
  // Patrones de luz: titileo, ola que recorre la guirnalda, respiración y destello.
  const MODES = ['twinkle', 'chase', 'breathe', 'twinkle', 'chase', 'sparkle'];
  let last = 0;
  function lightsTick(now) {
    if (now - last > 50) {
      last = now; const t = now / 1000, mode = MODES[Math.floor(t / 7) % MODES.length], local = t % 7;
      bulbs.forEach((b, i) => {
        let v;
        if (mode === 'twinkle') v = 0.55 + 0.45 * Math.sin(t * b.speed * 2.2 + b.phase);
        else if (mode === 'chase') v = 0.3 + 0.7 * Math.pow(Math.max(0, Math.cos((i * 0.55 - t * 4.2) % (Math.PI * 2))), 3);
        else if (mode === 'breathe') v = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.6));
        else v = local < 1.2 ? (Math.floor(local * 8) % 2 ? 1 : 0.35) : 0.55 + 0.45 * Math.sin(t * b.speed * 2 + b.phase);
        b.glass.style.opacity = (0.45 + 0.55 * v).toFixed(2);
        b.halo.style.opacity = (v * v).toFixed(2);
      });
    }
    if (!document.hidden) requestAnimationFrame(lightsTick);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(lightsTick); });
  requestAnimationFrame(lightsTick);
}

countdown();
garland();
if (!REDUCED) { snow(); aurora(); sleigh(); }
// La cuenta regresiva vuelve a colocarse si la barra superior se redibuja.
new MutationObserver(() => countdown()).observe(document.body, {childList: true, subtree: false});
