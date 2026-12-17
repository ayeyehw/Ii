import test from 'node:test'; import assert from 'node:assert/strict';
import {createRoom, join, handle, cleanProfile} from '../lib/plaza-core.mjs';
import {minPiso, armasPosibles, ARMA_INICIAL} from '../lib/plaza-descenso.mjs';
import {pagoTramo} from '../lib/plaza-calabozo.mjs';
import {BENDICIONES} from '../lib/plaza-bendiciones.mjs';
const DIA = Date.UTC(2026, 11, 9, 15, 30);
function sala() {
  const r = createRoom(); join(r, 'c1', {owner: 'ana', name: 'Ana', look: null, admin: false}, DIA);
  if (r.jefe) { r.jefe.muerto = 1; r.jefe.hp = 0; }
  let t = DIA;
  const T = (ms = 0) => (t += ms), f = () => r.profiles.get('ana'), gu = () => f().calGu, des = () => f().calRun;
  const env = (m, k, ms) => handle(r, 'c1', m, T(ms)).find((o) => o.msg?.t === k)?.msg;
  const abrir = (extra = {}) => env({t: 'calabozo', ...extra}, 'calabozo', 2000);
  const guardada = (extra = {}) => env({t: 'calabozo', ...extra}, 'calabozoGuardada', 2000);
  const cruzar = (m, extra = {}) => { const p = gu().piso; env({t: 'calabozoPiso', id: m.id, piso: p, gu: 1, ...extra}, 'calabozoPiso', minPiso(m.seed, p) + 100); if (gu().piso === p) throw new Error('no avanzó del ' + p); };
  const caer = (m, n) => env({t: 'calabozoCaida', id: m.id, n, gu: 1}, 'calabozoCaida', 1500);
  const etapa = (m, extra) => env({t: 'calabozoEtapa', id: m.id, gu: 1, ...extra}, 'calabozoPremio', minPiso(m.seed, gu().piso) + 100);
  const fin = (m) => env({t: 'calabozoFin', id: m.id, gu: 1}, 'calabozoPremio', 1000);
  return {f, gu, des, abrir, guardada, cruzar, caer, etapa, fin};
}

test('guarida: tiene su propio lugar en el perfil y no toca el descenso guardado', () => {
  const s = sala(), d = s.abrir(), g = s.abrir({maz: 'guarida'});
  assert.equal(g.gu, 1); assert.equal(g.piso, 21); assert.equal(g.caidas, 0);
  assert.equal(s.des().id, d.id); assert.equal(s.gu().id, g.id); assert.equal(s.gu().etapa, 5);
  s.abrir({nuevo: true}); assert.equal(s.gu().id, g.id, 'un descenso nuevo no borra la Guarida');
  assert.equal(cleanProfile(JSON.parse(JSON.stringify(s.f()))).calGu.id, g.id);
  assert.equal(cleanProfile({...JSON.parse(JSON.stringify(s.f())), calGu: {...s.gu(), etapa: 2}}).calGu, null);
});
test('guarida: Seguir vuelve a la última fogata con las armas y bendiciones de esa fogata', () => {
  const s = sala(), g = s.abrir({maz: 'guarida'});
  const otra = [...armasPosibles(g.seed, 21)].find((id) => id !== ARMA_INICIAL), b = Object.keys(BENDICIONES)[0];
  s.cruzar(g, {armas: [ARMA_INICIAL, otra, 'inventada'], bend: {[b]: 1, nada: 3}});
  assert.equal(s.gu().piso, 22); assert.equal(s.guardada({maz: 'guarida'}).gu, 1);
  const m = s.abrir({maz: 'guarida', seguir: true});
  assert.equal(m.piso, 22); assert.deepEqual(m.armas, [ARMA_INICIAL, otra]); assert.deepEqual(m.bend, {[b]: 1});
});
test('guarida: cada caída se cuenta una vez, sigue al volver y no pasa de 3', () => {
  const s = sala(), g = s.abrir({maz: 'guarida'});
  assert.equal(s.caer(g, 1).caidas, 1); assert.equal(s.caer(g, 1).caidas, 1, 'repetida');
  assert.equal(s.caer(g, 2).caidas, 2);
  s.guardada({maz: 'guarida'}); assert.equal(s.abrir({maz: 'guarida', seguir: true}).caidas, 2);
  assert.equal(s.caer(g, 3).caidas, 3); assert.equal(s.caer(g, 4).caidas, 3, 'la cuarta cierra la vuelta, no es caída');
});
test('guarida: la cuarta caída paga los tramos alcanzados y borra la vuelta', () => {
  const s = sala(), g = s.abrir({maz: 'guarida'}); s.cruzar(g);
  const pr = s.fin(g);
  assert.equal(pr.muerto, true); assert.equal(pr.xp, pagoTramo('guarida', 1, false).xp); assert.equal(s.gu(), null);
});
test('guarida: botar al jefe del piso 24 cierra la vuelta como victoria desde su propio lugar', () => {
  const s = sala(), g = s.abrir({maz: 'guarida'});
  while (s.gu().piso < 24) s.cruzar(g);
  const pr = s.etapa(g, {}); assert.ok(pr.coins > 0 || pr.xp > 0);
  const fin = s.etapa(g, {seguir: true}); assert.equal(fin.gano, true); assert.equal(s.gu(), null); assert.equal(s.des(), null);
});

test('guarida: al botar al Coloso da nota, materiales, cofre grande una vez al día, primera vez y récord', () => {
  const s = sala(), g = s.abrir({maz: 'guarida'});
  s.cruzar(g); s.cruzar(g); s.cruzar(g); s.caer(g, 1);
  const c0 = s.f().cristales || 0;
  s.etapa(g); const p = s.etapa(g, {arma: null, seguir: false});
  assert.ok(p.gano && p.gu, 'no trajo los premios de la Guarida: ' + JSON.stringify(p));
  assert.ok(['A', 'B', 'C'].includes(p.gu.nota), 'con una caída no puede ser S');
  assert.equal(p.gu.caidas, 1); assert.equal(p.gu.trofeo, true); assert.equal(p.gu.titulo, true);
  assert.ok(p.gu.cofre && p.gu.cofre.tiradas.length >= 1);
  const gu = s.f().gu; assert.equal(gu.vencedor, true); assert.ok(gu.mat.petalo >= 1 && gu.mat.nucleo >= 1);
  assert.ok((s.f().cristales || 0) >= c0 + p.gu.cofre.cristales);
  // segunda vuelta el mismo día: sin cofre grande ni trofeo, pero sí materiales
  const g2 = s.abrir({maz: 'guarida', nuevo: true}); s.cruzar(g2); s.cruzar(g2); s.cruzar(g2);
  s.etapa(g2); const q = s.etapa(g2, {arma: null, seguir: false});
  assert.equal(q.gu.cofre, null); assert.equal(q.gu.trofeo, false); assert.ok(s.f().gu.mat.petalo >= 2);
});
