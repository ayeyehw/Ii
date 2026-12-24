// Durable Object de la Plaza: una sola sala en vivo con WebSockets en hibernación, con varios mapas dentro.
// El worker autentica y entrega la identidad en cabeceras internas; aquí nunca llega una petición pública directa.
// El perfil de cada persona (monedas, personajes) se guarda en el almacenamiento del objeto; los objetos van en su base SQL
// (una fila por objeto) y se escriben en el mismo bloque que el perfil para que no se dupliquen ni se pierdan. El chat no se guarda.
// Las casas (tabla casas) van en la misma base: sus muebles son objetos de su dueña o dueño.
import {createRoom, join, leave, handle, kick, isBanned, exportWorld, importWorld, cleanProfile, WORLD_MSGS} from './plaza-core.mjs';
import {bagOf} from './plaza-items.mjs';
import {registrar, isCasa} from './plaza-casas.mjs';
import {exportGrupos, importGrupos} from './plaza-grupos.mjs';
import {Visitas} from './plaza-visitas.mjs';

const MAX_MSG = 1000, MAX_MSG_GRUPO = 16000; // los del grupo llevan los monstruos de la sala
// Regalos de la administración: un compañero que alguien ganó y no le quedó guardado. Se entrega al entrar, una sola vez.
// `para` es el SHA-256 del dueño, para que el id de nadie quede en el código.
export const REGALOS = [
  {para: 'efdebaa5fec105578cb954eaaddbfe18762eecaf5cb769a2fe7a1dd9ff4d56bc', c: 45},   // el tiburón de Juan (diciembre de 2026)
];
const sha256 = async (s) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), (b) => b.toString(16).padStart(2, '0')).join('');
const newConn = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');
// Todo lo que lleva encima quien juega (la caña echada, la prueba del patio, si está abajo en el calabozo, montado…): si
// la sala se duerme y despierta, sigue donde iba. Solo quedan fuera los frenos contra el apuro, que parten de cero.
const snapshot = ({moves, lastSay, lastAct, ...p}) => p;
const REPASO = 2000, MUNDO_CADA = 5000; // cada cuánto se repasa lo que quedó sin guardar, y cada cuánto el mundo como mucho

export class PlazaRoom {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.room = createRoom(); this.socks = new Map(); this.regalos = REGALOS; this.guardado = new Map(); this.repaso = null; this.grupos = null; // grupos: null = aún no se sabe qué hay guardado
    this.sql = ctx.storage?.sql || null;
    if (this.sql) {
      this.sql.exec('CREATE TABLE IF NOT EXISTS items (uid TEXT PRIMARY KEY, owner TEXT, data TEXT)');
      this.sql.exec('CREATE INDEX IF NOT EXISTS items_owner ON items (owner)');
      this.sql.exec('CREATE TABLE IF NOT EXISTS serials (tpl TEXT PRIMARY KEY, n INTEGER)');
      this.sql.exec('CREATE TABLE IF NOT EXISTS casas (id TEXT PRIMARY KEY, owner TEXT, data TEXT)');
      for (const r of this.sql.exec('SELECT tpl, n FROM serials').toArray()) this.room.serials.set(r.tpl, r.n);
      for (const r of this.sql.exec('SELECT data FROM casas').toArray()) { try { registrar(this.room, JSON.parse(r.data)); } catch {} }
    }
    this.visitas = new Visitas(this.sql); // cuánto juega cada quien: solo lo lee la administración
    const conectados = new Set();
    for (const ws of ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (!a?.conn || !a.p) continue;
      this.socks.set(a.conn, ws);
      this.room.players.set(a.conn, {hp: 5, lastHit: 0, sit: false, ...a.p, map: a.p.map || 'plaza', moves: [], lastSay: -Infinity, lastAct: {}});
      if (a.prof) this.room.profiles.set(a.p.owner, a.prof);
      conectados.add(a.p.owner);
      this.visitas.retomar(a.conn, a.p.owner, a.v);
      this.loadItems(a.p.owner);
      this.loadCasa(a.p.map);
    }
    const load = async () => {
      if (!ctx.storage) return;
      // El perfil guardado manda sobre el adjunto de la conexión: el adjunto puede ser una copia vieja (una conexión ya
      // reemplazada que Cloudflare sigue listando porque el teléfono nunca contestó el cierre) y pisaría lo ganado después.
      for (const owner of conectados) { const s = await ctx.storage.get('pl:' + owner); if (s) { const f = cleanProfile(s); this.room.profiles.set(owner, f); this.guardado.set(owner, JSON.stringify(f)); } }
      const bans = (await ctx.storage.get('bans')) || {};
      for (const [owner, until] of Object.entries(bans)) if (until > Date.now()) this.room.bans.set(owner, until);
      if (conectados.size) { importGrupos(this.room, await ctx.storage.get('grupos'), conectados, Date.now()); this.grupos = JSON.stringify(exportGrupos(this.room)); }
      importWorld(this.room, await ctx.storage.get('world')); // mismos ítems para todos aunque la sala haya dormido
      for (const r of this.sql ? this.sql.exec('SELECT tpl, n FROM serials').toArray() : []) if (r.n > (this.room.serials.get(r.tpl) || 0)) this.room.serials.set(r.tpl, r.n);
    };
    this.ready = ctx.blockConcurrencyWhile ? ctx.blockConcurrencyWhile(load) : load();
  }

  async fetch(request) {
    // Solo desde el servidor: lo público entra siempre por /api/plaza/ws. Quién puede mirar lo decide app/api/admin/visitas.
    if (new URL(request.url).pathname === '/visitas') return this.libro(request);
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('Se esperaba WebSocket', {status: 426});
    const h = request.headers, pair = new WebSocketPair(), [client, server] = Object.values(pair);
    let look = null;
    try { look = JSON.parse(h.get('X-Plaza-Look') || 'null'); } catch {}
    const casa = /^(mia|[0-9a-f]{8})$/.test(h.get('X-Plaza-Casa') || '') ? h.get('X-Plaza-Casa') : undefined;
    await this.accept(server, {
      owner: h.get('X-Plaza-Owner'), name: decodeURIComponent(h.get('X-Plaza-Name') || ''), look, admin: h.get('X-Plaza-Admin') === '1', casa,
    });
    return new Response(null, {status: 101, webSocket: client});
  }

  async libro(request) {
    await this.ready;
    if (request.method === 'DELETE') { this.visitas.olvidar(request.headers.get('X-Plaza-Owner') || ''); return Response.json({ok: true}); }
    const perfiles = new Map(), dentro = new Map();
    for (const [k, f] of (await this.ctx.storage?.list?.({prefix: 'pl:'})) || []) perfiles.set(k.slice(3), f);
    for (const [owner, f] of this.room.profiles) perfiles.set(owner, f); // lo vivo manda sobre lo guardado
    for (const [c, p] of this.room.players) if (this.socks.has(c)) dentro.set(p.owner, {abajo: !!p.abajo, casa: isCasa(p.map)});
    return Response.json(this.visitas.informe(Date.now(), perfiles, dentro));
  }

  // Trae a memoria los objetos de una persona (una sola vez por sala viva).
  loadItems(owner) {
    if (!this.sql || this.room.ledger.has(owner)) return;
    const bag = bagOf(this.room, owner);
    for (const r of this.sql.exec('SELECT data FROM items WHERE owner = ?', owner).toArray()) {
      try { const it = JSON.parse(r.data); if (it?.uid) bag.set(it.uid, it); } catch {}
    }
  }

  // Para visitar una casa hacen falta los muebles de su dueña aunque esté desconectada.
  loadCasa(mapOrId) {
    const id = isCasa(mapOrId) ? mapOrId.slice(5) : mapOrId, c = typeof id === 'string' && this.room.casas.get(id);
    if (c) this.loadItems(c.owner);
  }

  // Separado de fetch para poder probarlo sin el runtime de Cloudflare.
  async accept(ws, who) {
    await this.ready;
    // la huella va antes de leer el perfil: entre la lectura y el join no debe colarse otro evento
    const h = this.regalos.length && who.owner ? await sha256(who.owner) : '', regalos = this.regalos.filter((g) => g.para === h).map((g) => g.c);
    this.ctx.acceptWebSocket(ws);
    if (!who.owner || isBanned(this.room, who.owner, Date.now())) {
      ws.send(JSON.stringify({t: 'kicked'})); ws.close(4001, 'Fuera de la plaza por ahora');
      return;
    }
    let stored, nuevo = false;
    if (!this.room.profiles.has(who.owner)) {
      stored = (await this.ctx.storage?.get('pl:' + who.owner)) ?? null;
      if (!stored) { const inv = await this.ctx.storage?.get('inv:' + who.owner); if (Array.isArray(inv)) stored = {inv}; }
      if (stored === null) { stored = undefined; nuevo = true; } // perfil nuevo
    }
    this.loadItems(who.owner);
    if (who.casa) this.loadCasa(who.casa);
    const conn = newConn(), {replaced, out} = join(this.room, conn, {...who, regalos}, Date.now(), stored);
    if (replaced) { const old = this.socks.get(replaced); this.socks.delete(replaced); try { old?.close(4000, 'Abriste la plaza en otro lugar'); } catch {} }
    this.socks.set(conn, ws);
    if (replaced) this.visitas.cierra(replaced, Date.now());
    this.visitas.entra(conn, who.owner, Date.now(), {nuevo, abajo: !!this.room.players.get(conn)?.abajo});
    await this.persist(conn, out, true);
    this.send(conn, out);
  }

  save(conn) {
    const p = this.room.players.get(conn), ws = this.socks.get(conn);
    if (!p || !ws) return;
    const v = this.visitas.adjunto(conn);
    try { ws.serializeAttachment({conn, p: snapshot(p), prof: this.room.profiles.get(p.owner), v}); }
    catch { try { ws.serializeAttachment({conn, p: snapshot(p), v}); } catch {} } // el adjunto tiene tope: sin el perfil, que igual vuelve del almacenamiento
  }

  // Guarda los perfiles que cambiaron (los que reciben un mensaje 'me') y actualiza el adjunto de cada conexión tocada.
  async persist(conn, out, always = false) {
    const touched = new Set(always ? [conn] : []);
    for (const o of out) if (['me', 'ko', 'hit', 'throw', 'hello', 'sit'].includes(o.msg.t)) touched.add(o.to === 'conn' ? o.conn : conn);
    for (const o of out) for (const h of o.msg.hits || []) for (const [c, p] of this.room.players) if (p.id === h.id) touched.add(c);
    const owners = new Set(out.filter((o) => o.msg.t === 'me').map((o) => this.room.players.get(o.to === 'conn' ? o.conn : conn)?.owner).filter(Boolean));
    if (always) { const p = this.room.players.get(conn); if (p) owners.add(p.owner); }
    for (const c of touched) this.save(c);
    const R = this.room, items = R.dirty.size || R.gone.size;
    if (!this.ctx.storage) { R.dirty.clear(); R.gone.clear(); R.casasSucias.clear(); return; }
    // Todo lo que sigue va sin await entre medio: Cloudflare confirma juntas estas escrituras.
    if (this.sql && items) {
      const ownerOf = new Map();
      for (const [owner, bag] of R.ledger) for (const uid of R.dirty) if (bag.has(uid)) ownerOf.set(uid, owner);
      for (const uid of R.gone) this.sql.exec('DELETE FROM items WHERE uid = ?', uid);
      for (const [uid, owner] of ownerOf) this.sql.exec('INSERT OR REPLACE INTO items (uid, owner, data) VALUES (?, ?, ?)', uid, owner, JSON.stringify(R.ledger.get(owner).get(uid)));
      for (const [tpl, n] of R.serials) this.sql.exec('INSERT OR REPLACE INTO serials (tpl, n) VALUES (?, ?)', tpl, n);
    }
    if (this.sql) for (const id of R.casasSucias) { const c = R.casas.get(id); if (c) this.sql.exec('INSERT OR REPLACE INTO casas (id, owner, data) VALUES (?, ?, ?)', id, c.owner, JSON.stringify(c)); }
    R.casasSucias.clear();
    R.dirty.clear(); R.gone.clear();
    const writes = [];
    // la vida del Pollo de Hule cambia con cada golpe: se guarda a lo más cada 5 s (o al tiro si pasó algo del mundo)
    const jefe = R.jefeSucio && Date.now() - (this.jefeT || 0) > MUNDO_CADA;
    if (items || jefe || out.some((o) => WORLD_MSGS.has(o.msg.t) && o.to !== 'self')) writes.push(this.guardarMundo());
    for (const owner of owners) writes.push(this.guardarPerfil(owner));
    writes.push(this.guardarGrupos());
    await Promise.all(writes);
  }

  guardarMundo() { this.room.jefeSucio = false; this.jefeT = Date.now(); return this.ctx.storage.put('world', exportWorld(this.room)); }
  guardarPerfil(owner) { const f = this.room.profiles.get(owner); this.guardado.set(owner, JSON.stringify(f)); return this.ctx.storage.put('pl:' + owner, f); }

  guardarGrupos() { const l = exportGrupos(this.room), j = JSON.stringify(l); if (j === this.grupos) return null; this.grupos = j; return this.ctx.storage.put('grupos', structuredClone(l)); }

  // No todo lo que se gana avisa con un 'me' (un pez, una hoja de Remache, el huevo que metes a incubar): un momento después
  // del último mensaje se guarda lo que haya cambiado. Mientras el repaso está pendiente, la sala no se duerme.
  agendar(ms = REPASO) {
    if (this.repaso !== null || !this.ctx.storage) return;
    this.repaso = setTimeout(() => { this.repaso = null; this.repasar().catch(() => {}); }, ms); this.repaso?.unref?.();
  }
  async repasar(alSalir) {
    if (!this.ctx.storage) return;
    const R = this.room, writes = [], falta = MUNDO_CADA - (Date.now() - (this.jefeT || 0));
    for (const conn of this.socks.keys()) this.save(conn);
    for (const owner of new Set([...[...R.players.values()].map((p) => p.owner), ...(alSalir ? [alSalir] : [])])) if (R.profiles.has(owner) && JSON.stringify(R.profiles.get(owner)) !== this.guardado.get(owner)) writes.push(this.guardarPerfil(owner));
    writes.push(this.guardarGrupos());
    if (R.jefeSucio) { if (falta <= 0 || alSalir) writes.push(this.guardarMundo()); else this.agendar(falta); }
    await Promise.all(writes);
  }

  async webSocketMessage(ws, data) {
    const conn = ws.deserializeAttachment()?.conn;
    if (!conn || typeof data !== 'string' || data.length > (data.startsWith('{"t":"g"') ? MAX_MSG_GRUPO : MAX_MSG)) return;
    await this.ready;
    let msg; try { msg = JSON.parse(data); } catch { return; }
    if (msg?.t === 'kick') {
      const owners = new Map([...this.room.players].map(([c, p]) => [c, p.owner])), {target, out} = kick(this.room, conn, String(msg.id || ''), Date.now());
      if (!target) return;
      const tws = this.socks.get(target); this.socks.delete(target); this.visitas.cierra(target, Date.now());
      this.send(conn, out);
      try { tws?.send(JSON.stringify({t: 'kicked'})); tws?.close(4001, 'Fuera de la plaza por ahora'); } catch {}
      if (this.ctx.storage) await Promise.all([this.ctx.storage.put('bans', Object.fromEntries(this.room.bans)), this.repasar(owners.get(target))]);
      return;
    }
    const me = this.room.players.get(conn);
    if (me) this.loadCasa(me.map);
    if (msg?.t === 'casa' && typeof msg.id === 'string') this.loadCasa(msg.id);
    const morir = msg?.t === 'calabozoFin' && me && this.room.profiles.get(me.owner)?.[msg.g ? 'calRunG' : msg.gu ? 'calGu' : 'calRun']?.piso;
    const out = handle(this.room, conn, msg, Date.now());
    this.anotar(conn, msg, out, morir);
    if (msg?.t === 'g' && out.every((o) => o.msg.t === 'g')) { this.send(conn, out); return; } // reenvío del grupo: nada que guardar
    if (out.length && ['move', 'warp', 'sit', 'emote', 'sentar', 'casa'].includes(msg?.t)) this.save(conn);
    this.agendar();
    await this.persist(conn, out);
    this.send(conn, out);
  }

  // El libro de visitas: se mira lo que ya se contestó, sin cambiar nada de la partida.
  anotar(conn, msg, out, morir) {
    const R = this.room, now = Date.now(), owner = R.players.get(conn)?.owner;
    if (this.visitas.toca(conn, msg?.t, !!R.players.get(conn)?.abajo, now)) this.save(conn); // lo ya escrito no puede quedar también en el adjunto
    for (const o of out) {
      if (o.msg.t === 'calabozo' || o.msg.t === 'calabozoPiso') { const de = o.to === 'conn' ? R.players.get(o.conn)?.owner : owner; if (de) this.visitas.partida(de, o.msg, now, !!msg?.seguir); }
      else if (o.msg.t === 'calabozoPremio' && o.msg.muerto && msg.tu && owner) this.visitas.muere(owner, morir);
    }
  }

  async webSocketClose(ws) { await this.drop(ws); }
  async webSocketError(ws) { await this.drop(ws); }
  async drop(ws) {
    await this.ready;
    const conn = ws.deserializeAttachment()?.conn;
    if (!conn || this.socks.get(conn) !== ws) return; // ya reemplazada o expulsada
    const owner = this.room.players.get(conn)?.owner;
    this.socks.delete(conn); this.visitas.cierra(conn, Date.now());
    this.send(conn, leave(this.room, conn));
    if (owner) await this.repasar(owner); // que nadie se vaya con algo sin guardar
  }

  send(conn, out) {
    for (const o of out) {
      const {to, map, msg} = o, s = JSON.stringify(msg);
      for (const [c, ws] of this.socks) {
        if (to === 'self' && c !== conn) continue;
        if (to === 'conn' && c !== o.conn) continue;
        if (to === 'map' || to === 'mapOthers') {
          if (to === 'mapOthers' && c === conn) continue;
          if (this.room.players.get(c)?.map !== map) continue;
        }
        try { ws.send(s); } catch {}
      }
    }
  }
}
