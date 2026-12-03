// Durable Object de la Plaza: una sola sala en vivo con WebSockets en hibernación.
// El worker autentica y entrega la identidad en cabeceras internas; aquí nunca llega una petición pública directa.
import {createRoom, join, leave, handle, kick, isBanned} from './plaza-core.mjs';

const MAX_MSG = 1000;
const newConn = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');
const snapshot = (p) => ({id: p.id, owner: p.owner, name: p.name, look: p.look, x: p.x, y: p.y, admin: p.admin});

export class PlazaRoom {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.room = createRoom(); this.socks = new Map();
    for (const ws of ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (!a?.conn || !a.p) continue;
      this.socks.set(a.conn, ws);
      this.room.players.set(a.conn, {...a.p, moves: [], lastSay: -Infinity});
    }
    if (ctx.storage) ctx.blockConcurrencyWhile?.(async () => {
      const bans = (await ctx.storage.get('bans')) || {};
      for (const [owner, until] of Object.entries(bans)) if (until > Date.now()) this.room.bans.set(owner, until);
    });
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
    this.ctx.acceptWebSocket(ws);
    if (!who.owner || isBanned(this.room, who.owner, Date.now())) {
      ws.send(JSON.stringify({t: 'kicked'})); ws.close(4001, 'Fuera de la plaza por ahora');
      return;
    }
    const conn = newConn(), {replaced, out} = join(this.room, conn, who, Date.now());
    if (replaced) { const old = this.socks.get(replaced); this.socks.delete(replaced); try { old?.close(4000, 'Abriste la plaza en otro lugar'); } catch {} }
    this.socks.set(conn, ws);
    ws.serializeAttachment({conn, p: snapshot(this.room.players.get(conn))});
    this.send(conn, out);
  }

  async webSocketMessage(ws, data) {
    const conn = ws.deserializeAttachment()?.conn;
    if (!conn || typeof data !== 'string' || data.length > MAX_MSG) return;
    let msg; try { msg = JSON.parse(data); } catch { return; }
    if (msg?.t === 'kick') {
      const {target, out} = kick(this.room, conn, String(msg.id || ''), Date.now());
      if (!target) return;
      const tws = this.socks.get(target); this.socks.delete(target);
      try { tws?.send(JSON.stringify({t: 'kicked'})); tws?.close(4001, 'Fuera de la plaza por ahora'); } catch {}
      this.send(conn, out);
      if (this.ctx.storage) await this.ctx.storage.put('bans', Object.fromEntries(this.room.bans));
      return;
    }
    const out = handle(this.room, conn, msg, Date.now());
    if (msg?.t === 'move' && out.length) ws.serializeAttachment({conn, p: snapshot(this.room.players.get(conn))});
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
    for (const {to, msg} of out) {
      const s = JSON.stringify(msg);
      for (const [c, ws] of this.socks) {
        if ((to === 'self' && c !== conn) || (to === 'others' && c === conn)) continue;
        try { ws.send(s); } catch {}
      }
    }
  }
}
