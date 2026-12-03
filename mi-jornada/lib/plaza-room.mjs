// Durable Object de la Plaza: una sola sala en vivo con WebSockets en hibernación, con varios mapas dentro.
// El worker autentica y entrega la identidad en cabeceras internas; aquí nunca llega una petición pública directa.
// El perfil de cada persona (mochila, monedas, personajes) se guarda en el almacenamiento del objeto; el chat no se guarda.
import {createRoom, join, leave, handle, kick, isBanned, exportWorld, importWorld, WORLD_MSGS} from './plaza-core.mjs';

const MAX_MSG = 1000;
const newConn = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');
const snapshot = (p) => ({id: p.id, owner: p.owner, name: p.name, look: p.look, map: p.map, x: p.x, y: p.y, admin: p.admin, hp: p.hp, lastHit: p.lastHit, weapon: p.weapon || null});

export class PlazaRoom {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.room = createRoom(); this.socks = new Map();
    for (const ws of ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (!a?.conn || !a.p) continue;
      this.socks.set(a.conn, ws);
      this.room.players.set(a.conn, {hp: 5, lastHit: 0, ...a.p, map: a.p.map || 'plaza', moves: [], lastSay: -Infinity, lastAct: {}, sit: false});
      if (a.prof) this.room.profiles.set(a.p.owner, a.prof);
    }
    const load = async () => {
      if (!ctx.storage) return;
      const bans = (await ctx.storage.get('bans')) || {};
      for (const [owner, until] of Object.entries(bans)) if (until > Date.now()) this.room.bans.set(owner, until);
      importWorld(this.room, await ctx.storage.get('world')); // mismos ítems para todos aunque la sala haya dormido
    };
    this.ready = ctx.blockConcurrencyWhile ? ctx.blockConcurrencyWhile(load) : load();
  }

  async fetch(request) {
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('Se esperaba WebSocket', {status: 426});
    const h = request.headers, pair = new WebSocketPair(), [client, server] = Object.values(pair);
    let look = null;
    try { look = JSON.parse(h.get('X-Plaza-Look') || 'null'); } catch {}
    await this.accept(server, {
      owner: h.get('X-Plaza-Owner'), name: decodeURIComponent(h.get('X-Plaza-Name') || ''), look, admin: h.get('X-Plaza-Admin') === '1',
    });
    return new Response(null, {status: 101, webSocket: client});
  }

  // Separado de fetch para poder probarlo sin el runtime de Cloudflare.
  async accept(ws, who) {
    await this.ready;
    this.ctx.acceptWebSocket(ws);
    if (!who.owner || isBanned(this.room, who.owner, Date.now())) {
      ws.send(JSON.stringify({t: 'kicked'})); ws.close(4001, 'Fuera de la plaza por ahora');
      return;
    }
    let stored;
    if (!this.room.profiles.has(who.owner)) {
      stored = (await this.ctx.storage?.get('pl:' + who.owner)) ?? null;
      if (!stored) { const inv = await this.ctx.storage?.get('inv:' + who.owner); if (Array.isArray(inv)) stored = {inv}; }
      if (stored === null) stored = undefined; // perfil nuevo
    }
    const conn = newConn(), {replaced, out} = join(this.room, conn, who, Date.now(), stored);
    if (replaced) { const old = this.socks.get(replaced); this.socks.delete(replaced); try { old?.close(4000, 'Abriste la plaza en otro lugar'); } catch {} }
    this.socks.set(conn, ws);
    await this.persist(conn, out, true);
    this.send(conn, out);
  }

  save(conn) {
    const p = this.room.players.get(conn), ws = this.socks.get(conn);
    if (p && ws) try { ws.serializeAttachment({conn, p: snapshot(p), prof: this.room.profiles.get(p.owner)}); } catch {}
  }

  // Guarda los perfiles que cambiaron (los que reciben un mensaje 'me') y actualiza el adjunto de cada conexión tocada.
  async persist(conn, out, always = false) {
    const touched = new Set(always ? [conn] : []);
    for (const o of out) if (o.msg.t === 'me' || o.msg.t === 'ko' || o.msg.t === 'hit' || o.msg.t === 'throw') touched.add(o.to === 'conn' ? o.conn : conn);
    for (const o of out) for (const h of o.msg.hits || []) for (const [c, p] of this.room.players) if (p.id === h.id) touched.add(c);
    const owners = new Set(out.filter((o) => o.msg.t === 'me').map((o) => this.room.players.get(o.to === 'conn' ? o.conn : conn)?.owner).filter(Boolean));
    if (always) { const p = this.room.players.get(conn); if (p) owners.add(p.owner); }
    for (const c of touched) this.save(c);
    if (this.ctx.storage && out.some((o) => WORLD_MSGS.has(o.msg.t) && o.to !== 'self')) await this.ctx.storage.put('world', exportWorld(this.room));
    if (this.ctx.storage) for (const owner of owners) await this.ctx.storage.put('pl:' + owner, this.room.profiles.get(owner));
  }

  async webSocketMessage(ws, data) {
    const conn = ws.deserializeAttachment()?.conn;
    if (!conn || typeof data !== 'string' || data.length > MAX_MSG) return;
    await this.ready;
    let msg; try { msg = JSON.parse(data); } catch { return; }
    if (msg?.t === 'kick') {
      const {target, out} = kick(this.room, conn, String(msg.id || ''), Date.now());
      if (!target) return;
      const tws = this.socks.get(target); this.socks.delete(target);
      this.send(conn, out);
      try { tws?.send(JSON.stringify({t: 'kicked'})); tws?.close(4001, 'Fuera de la plaza por ahora'); } catch {}
      if (this.ctx.storage) await this.ctx.storage.put('bans', Object.fromEntries(this.room.bans));
      return;
    }
    const out = handle(this.room, conn, msg, Date.now());
    if (out.length && ['move', 'warp', 'sit', 'emote'].includes(msg?.t)) this.save(conn);
    await this.persist(conn, out);
    this.send(conn, out);
  }

  async webSocketClose(ws) { this.drop(ws); }
  async webSocketError(ws) { this.drop(ws); }
  drop(ws) {
    const conn = ws.deserializeAttachment()?.conn;
    if (!conn || this.socks.get(conn) !== ws) return; // ya reemplazada o expulsada
    this.socks.delete(conn);
    this.send(conn, leave(this.room, conn));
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
