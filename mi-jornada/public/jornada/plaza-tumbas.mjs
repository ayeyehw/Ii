// Donde cayó alguien queda su tumba, y los demás la ven cuando bajan. Solo se mira: no da nada, no estorba y no pide venganza.
// Los pisos cambian en cada partida, así que "la misma sala" es: mismo piso y misma sala hecha a mano (o el mismo tipo de sala, si no era
// una de esas), en el mismo lugar del suelo. Lo guarda el servidor junto a los récords, sin tablas nuevas.
export const TUMBAS = {max: 40, porPiso: 2, dias: 14, enviar: 24};
const TIPOS = ['pelea', 'elite', 'jefe', 'portal', 'altar', 'reto', 'trato', 'tesoro', 'secreta', 'semijefe', 'rescate', 'pasillo', 'puzzle'], DIA = 86400000;
const hechaOk = (h) => (typeof h === 'string' && /^[a-zñ]{2,16}$/i.test(h) ? h : null);
const lookOk = (l) => (l && typeof l === 'object' && Number.isInteger(l.c) ? {c: l.c, ...(Number.isInteger(l.h) ? {h: l.h} : {})} : null);
export function tumbaOk(q) { // lo que manda el teléfono al morir
  if (!q || typeof q !== 'object' || !Number.isFinite(q.x) || !Number.isFinite(q.y)) return null; const t = TIPOS.includes(q.t) ? q.t : 'pelea';
  return {h: hechaOk(q.h), t, n: Number.isInteger(q.n) && q.n >= 0 && q.n < 30 ? q.n : 0, x: Math.round(Math.max(16, Math.min(620, q.x))), y: Math.round(Math.max(60, Math.min(420, q.y)))};
}
export function anotarTumba(l, owner, name, piso, q, now) { // una por persona y piso; las viejas se van solas
  const ok = tumbaOk(q); if (!ok || !owner || !(piso >= 1)) return l || []; const out = (l || []).filter((e) => now - e.at < TUMBAS.dias * DIA && !(e.owner === owner && e.piso === piso)); out.push({owner, name: String(name || '').slice(0, 24), piso, at: now, ...ok}); return out.slice(-TUMBAS.max);
}
export const tumbasPara = (l, owner, now) => (l || []).filter((e) => e.owner !== owner && now - e.at < TUMBAS.dias * DIA).slice(-TUMBAS.enviar).map(({owner: _, at, ...e}) => e);
export const importTumbas = (l) => (Array.isArray(l) ? l : []).filter((e) => e && typeof e.owner === 'string' && Number.isInteger(e.piso) && e.piso >= 1 && e.piso <= 24 && Number.isFinite(e.at) && tumbaOk(e)).slice(-TUMBAS.max).map((e) => ({owner: e.owner, name: String(e.name || '').slice(0, 24), piso: e.piso, at: e.at, ...tumbaOk(e)}));

// ---------- en el calabozo ----------
// Qué tumbas van en este piso: {idSala: tumba}. Una por sala y dos por piso, primero las más nuevas.
export function repartirTumbas(l, piso, salas) {
  const out = new Map(); for (const e of [...(l || [])].reverse()) { if (e.piso !== piso || out.size >= TUMBAS.porPiso) continue; const libre = (s) => s && !out.has(s.id) && !['tienda', 'secreta'].includes(s.tipo);
    let s = e.h && salas.find((q) => q.hecha === e.h && libre(q)); if (!s && !e.h) { const c = salas.filter((q) => q.tipo === e.t && !q.hecha && libre(q)); s = c[e.n % (c.length || 1)]; } if (!s) { const c = salas.filter((q) => q.tipo === e.t && libre(q)); s = c[e.n % (c.length || 1)]; } if (s) out.set(s.id, e); }
  return out;
}
// Lo que dice la piedra. No lo escribió quien murió.
const DICE = ['Iba ganando.', 'Dijo "esta y nos vamos".', 'Le quedaba medio corazón y mucha confianza.', 'Rodó hacia el lado equivocado.', 'Nadie le avisó. Mentira, todos le avisaron.', 'Volvió al otro día como si nada.', 'Aquí descansa. Por fin.', 'Llegó hasta aquí. No es poco.', 'Pidió una sala más.', 'Todavía le deben quince monedas.'];
export const epitafio = (e) => { let n = e.piso * 7 + e.x * 3 + e.y; for (const c of e.name || '') n = (n * 31 + c.charCodeAt(0)) >>> 0; return DICE[n % DICE.length]; };

// ---------- dibujo ----------
const TONO = { // [borde, sombra, medio, luz, brillo, lo que le crece]
  cripta: ['#161b1e', '#3c4a4c', '#5f7070', '#889a95', '#b8c7bd', '#5f9a55'], catedral: ['#1d1a30', '#5a5680', '#8b88b4', '#bcbadb', '#eceafc', '#d88ac0'], fortaleza: ['#181a26', '#434860', '#666d8a', '#8f97b2', '#c5cbdc', '#a8793e'],
  infierno: ['#150e12', '#38262b', '#573b3d', '#7c5650', '#a87a68', '#e8752f'], grieta: ['#130f22', '#352b57', '#54458a', '#7c6ab8', '#b3a3e6', '#6fd8e0'], guarida: ['#111827', '#2f3e58', '#4c6182', '#7389a8', '#b4c4d8', '#ffc65a'],
};
const PIEDRA = [ // . nada, k borde, s sombra, m medio, l luz, b brillo, v lo que crece
  ['....kkkkkk....', '..kkllllllkk..', '.kbbllllmmmsk.', '.kblmmmmmmmsk.', 'kbllmkkkkmmssk', 'kblmmmmmmmmssk', 'kblmkkkkkkmssk', 'kblmmmmmkmmssk', 'kblmmkkkmkmssk', 'kblmmmmmmmkssk', 'kvlmmmmmmmmssk', 'kvvmmmmmmmsssk', 'vvlvmmmmssvssk', 'kvvvvsssvvvskk', '.kkkkkkkkkkkk.'],
  ['.....kkkk.....', '.....kbsk.....', '.....klsk.....', '.kkkkklskkkkk.', '.kbllllmmmssk.', '.klmmmlmmsssk.', '.kkkkklskkkkk.', '.....klsk.....', '.....klsk.....', '.....klsk.....', '..v..klsk.....', '.vvk.klsk.kk..', 'kvbllllmmmmssk', 'klmvmmmmmssssk', '.kkkkkkkkkkkk.'],
  ['..kkkkkkk.....', '.kbllllmmkk...', 'kbllmmmmmmsk..', 'kblmmmmmkmsk..', 'kblkkkkmmkskk.', 'kblmmmmmmmkssk', 'kblmkkkkmmmssk', 'kblmmmmmmmkssk', 'kblmmkkkmkmssk', 'kblmmmmmmmmssk', 'kblmmmmmmmsssk', 'kllmmmmmsvsssk', 'kvlmmmsssvvssk', 'vvvmsssssvvvkk', '.kkkkkkkkkkkk.'],
];
export function dibujarTumbaAmigo(ctx, e, x, y, maz, tenue = 1) {
  const T = TONO[maz] || TONO.cripta, C = {k: T[0], s: T[1], m: T[2], l: T[3], b: T[4], v: T[5]}, F = PIEDRA[(e.x + e.y + (e.name || '').length) % 3], w = F[0].length, X = Math.round(x - w / 2), Y = Math.round(y - F.length + 2); ctx.save(); ctx.globalAlpha = tenue;
  ctx.fillStyle = 'rgba(8,6,14,.35)'; ctx.fillRect(X - 3, Y + F.length - 3, w + 6, 4); ctx.fillStyle = T[1]; for (let i = 0; i < 7; i++) ctx.fillRect(X - 3 + i * 3, Y + F.length - 1 + (i * 5) % 2, 2, 1); // tierra removida
  F.forEach((f, j) => [...f].forEach((c, i) => { if (C[c]) { ctx.fillStyle = C[c]; ctx.fillRect(X + i, Y + j, 1, 1); } })); ctx.restore();
}
