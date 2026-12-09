// Sonido de la Plaza: música (archivo largo en <audio>) y efectos (un solo banco decodificado con Web Audio).
// Los navegadores solo permiten sonar después de un toque, por eso todo arranca con unlock().
const KEY_M = 'pz-music', KEY_S = 'pz-sfx';
const read = (k) => { try { return localStorage.getItem(k) !== '0'; } catch { return true; } };
const write = (k, v) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch {} };

export const Audio = {
  musicOn: read(KEY_M), sfxOn: read(KEY_S), ctx: null, buf: null, sprite: null, music: null, target: 0.55, fadeT: 0, callado: false,
  init(el) { this.music = el; el.volume = 0; },
  async unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        try {
          const [meta, data] = await Promise.all([fetch('./plaza/sfx.json?v=4').then((r) => r.json()), fetch('./plaza/sfx.mp3?v=4').then((r) => r.arrayBuffer())]);
          this.sprite = meta.sprite;
          this.buf = await new Promise((ok, bad) => this.ctx.decodeAudioData(data, ok, bad));
        } catch { this.buf = null; }
        this.loadFile('grito', './plaza/grito.mp3?v=1');
        this.loadFile('lluvia', './plaza/lluvia.mp3?v=2');
        for (const n of ['amor', 'baile', 'risa', 'enojo', 'logro', 'rayo', 'chapuzon']) this.loadFile('p-' + n, `./plaza/p-${n}.mp3?v=1`);
      }
    }
    if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
    this.applyMusic();
  },
  // Volumen de la música: más alto en el menú, más bajo jugando.
  setLevel(v) { this.target = v; this.applyMusic(); },
  // Una zona con música propia (el calabozo) calla la de la plaza; nada la vuelve a subir hasta soltarla.
  callar(v) { this.callado = v; if (v && this.music) { clearInterval(this.fadeT); this.music.volume = 0; this.music.pause(); } else this.applyMusic(); },
  applyMusic() {
    const m = this.music; if (!m) return;
    clearInterval(this.fadeT);
    const goal = this.musicOn && !this.callado ? this.target : 0;
    if (goal > 0 && m.paused) m.play().catch(() => {});
    this.fadeT = setInterval(() => {
      const d = goal - m.volume;
      if (Math.abs(d) < 0.03) { m.volume = goal; clearInterval(this.fadeT); if (!goal) m.pause(); return; }
      m.volume = Math.max(0, Math.min(1, m.volume + Math.sign(d) * 0.03));
    }, 40);
  },
  // Cambia la canción de fondo (la tienda del herrero tiene la suya); cada canción vuelve a donde iba.
  pos: {},
  tema(src) {
    const m = this.music; if (!m || m.getAttribute('src') === src) return;
    this.pos[m.getAttribute('src')] = m.currentTime; m.volume = 0;
    m.setAttribute('src', src); m.currentTime = this.pos[src] || 0;
    if (!this.musicOn || this.callado) m.pause();
    this.applyMusic();
  },
  toggleMusic() { this.musicOn = !this.musicOn; write(KEY_M, this.musicOn); this.applyMusic(); return this.musicOn; },
  toggleSfx() { this.sfxOn = !this.sfxOn; write(KEY_S, this.sfxOn); return this.sfxOn; },
  // Sonidos largos en su propio archivo (el grito del mago).
  files: {},
  async loadFile(name, url) {
    try { const data = await fetch(url).then((r) => r.arrayBuffer()); this.files[name] = await new Promise((ok, bad) => this.ctx.decodeAudioData(data, ok, bad)); } catch {}
  },
  playFile(name, {vol = 1} = {}) {
    const b = this.files[name];
    if (!this.sfxOn || !b || this.ctx?.state !== 'running') return;
    const src = this.ctx.createBufferSource(), g = this.ctx.createGain();
    src.buffer = b; g.gain.value = vol; src.connect(g).connect(this.ctx.destination); src.start();
  },
  // Sonido de ambiente en bucle (lluvia). Usa la grabación si ya cargó; si no, el banco. Devuelve {src, g}.
  loop(name, vol = 1) {
    const f = this.files[name];
    if (f && this.ctx.state === 'running') {
      const src = this.ctx.createBufferSource(), g = this.ctx.createGain(), now = this.ctx.currentTime;
      src.buffer = f; src.loop = true; src.loopStart = 0.06; src.loopEnd = f.duration - 0.06; // salta el relleno del MP3
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(vol, now + 2.5);
      src.connect(g).connect(this.ctx.destination); src.start(0, Math.random() * (f.duration - 1));
      return {src, g, file: true};
    }
    if (!this.buf || !this.sprite?.[name] || this.ctx.state !== 'running') return null;
    const [start, len] = this.sprite[name], src = this.ctx.createBufferSource(), g = this.ctx.createGain();
    src.buffer = this.buf; src.loop = true; src.loopStart = start / 1000 + 0.026; src.loopEnd = (start + len) / 1000 + 0.026; g.gain.value = vol;
    src.connect(g).connect(this.ctx.destination); src.start(0, src.loopStart);
    return {src, g};
  },
  play(name, {vol = 1, rate = 1} = {}) {
    if (!this.sfxOn || !this.buf || !this.sprite?.[name] || this.ctx.state !== 'running') return;
    const [start, len] = this.sprite[name], src = this.ctx.createBufferSource(), g = this.ctx.createGain();
    src.buffer = this.buf; src.playbackRate.value = rate; g.gain.value = vol;
    src.connect(g).connect(this.ctx.destination);
    src.start(0, start / 1000 + 0.026, len / 1000); // 26 ms: retardo del codificador MP3
  },
};
