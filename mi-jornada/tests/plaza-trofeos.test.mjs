// Lo que sueltan los jefes: el primero seguro, después con suerte, sin repetir, y cada cosa queda en su lugar.
import test from 'node:test'; import assert from 'node:assert/strict';
import {TROFEOS, PROB_TROFEO, sueltaJefe, limpiarTrofeos} from '../lib/plaza-trofeos.mjs';
import {createRoom, join, handle, cleanProfile} from '../lib/plaza-core.mjs';
import {minPiso, ARMA_INICIAL, armasPosibles} from '../lib/plaza-descenso.mjs';
import {limpiarMascs, siguienteMasc, esMascota} from '../lib/plaza-mascotas.mjs';
import {esMontura, limpiarMonts, siguienteMont} from '../lib/plaza-monturas.mjs';
import {TEMPLATES} from '../lib/plaza-catalog.mjs';
import {readFileSync} from 'node:fs';

test('la primera vez suelta sí o sí; después con suerte y nunca repite', () => {
  for (let i = 0; i < 30; i++) assert.ok(sueltaJefe('cripta', [], () => true));
  assert.equal(sueltaJefe('cripta', [], () => false, () => 0).tipo, 'mascota', 'con la mochila llena sale el perrito');
  assert.equal(sueltaJefe('cripta', ['huesito'], () => true, () => PROB_TROFEO), null); assert.notEqual(sueltaJefe('cripta', ['huesito'], () => true, () => 0).id, 'huesito');
  assert.equal(sueltaJefe('cripta', TROFEOS.cripta.map((t) => t.id), () => true, () => 0), null); assert.equal(sueltaJefe('nada', [], () => true), null);
  assert.deepEqual(limpiarTrofeos(['huesito', 'huesito', 'x', 3]), ['huesito']); assert.deepEqual(limpiarTrofeos(null), []);
});
test('cada trofeo existe, tiene dibujo y no se consigue por otro lado', () => {
  const obj = JSON.parse(readFileSync(new URL('../public/jornada/plaza/objetos.json', import.meta.url)));
  for (const t of Object.values(TROFEOS).flat()) if (t.tipo === 'mascota') assert.ok(esMascota(t.id)); else if (t.tipo === 'montura') assert.ok(esMontura(t.id)); else { assert.ok(TEMPLATES[t.id], t.id); if (t.tipo === 'arma') assert.ok(obj[TEMPLATES[t.id].icon], t.id); else assert.equal(TEMPLATES[t.id].costo, 0); }
  for (let s = 1; s < 60; s++) assert.ok(!armasPosibles(s, 16, true).has('corona_huesardo') && !armasPosibles(s, 16, true).has('canon_torreon'));
});
function mata(r, owner, c, t0) { // baja la primera etapa y bota al Rey (que no toque el otro jefe de la zona)
  let t = t0; const T = (ms) => (t += ms), f = () => r.profiles.get(owner), m = handle(r, c, {t: 'calabozo'}, T(5000)).find((o) => o.msg?.t === 'calabozo').msg; f().calRun.jz = {};
  while (f().calRun.piso < 4) handle(r, c, {t: 'calabozoPiso', id: m.id, piso: f().calRun.piso}, T(minPiso(m.seed, f().calRun.piso) + 100));
  const jefe = {t: 'calabozoEtapa', id: m.id, armas: [ARMA_INICIAL], bend: {}, hp: 5}, a = handle(r, c, jefe, T(minPiso(m.seed, 4) + 100)).find((o) => o.msg?.t === 'calabozoPremio').msg, b = handle(r, c, jefe, T(100)).find((o) => o.msg?.t === 'calabozoPremio').msg;
  return {a, b, f, T};
}
test('al botar al Rey queda guardado una sola vez, y sobrevive a guardar y cargar', () => {
  const r = createRoom(), t0 = Date.UTC(2026, 11, 9, 15, 30); join(r, 'c1', {owner: 'ana', name: 'Ana', look: null, admin: false}, t0); if (r.jefe) { r.jefe.muerto = 1; r.jefe.hp = 0; }
  const {a, b, f} = mata(r, 'ana', 'c1', t0); assert.ok(a.suelta); assert.equal(b.suelta, undefined, 'repetido no suelta de nuevo'); assert.deepEqual(f().trof, [a.suelta.id]);
  if (a.suelta.tipo === 'mascota') assert.equal(f().mascs[0].id, 'huesito'); else assert.ok([...r.ledger.get('ana').values()].some((i) => i.tpl === a.suelta.id));
  const q = cleanProfile(JSON.parse(JSON.stringify(f()))); assert.deepEqual(q.trof, f().trof); assert.deepEqual(q.mascs, f().mascs || []);
});
test('el perrito no se adopta por la ventana, y las mascotas se turnan', () => {
  const r = createRoom(), t = Date.UTC(2026, 11, 9, 15, 30); join(r, 'c1', {owner: 'ana', name: 'Ana', look: null, admin: false}, t); const f = r.profiles.get('ana');
  handle(r, 'c1', {t: 'mascota', id: 'huesito', nombre: 'X'}, t + 1000); assert.equal(f.masc, null);
  handle(r, 'c1', {t: 'mascota', id: 'lobo', nombre: 'Sombra'}, t + 2000); handle(r, 'c1', {t: 'mascCambia', id: 'huesito'}, t + 3000); assert.equal(f.masc.id, 'lobo', 'no la tiene');
  f.mascs = limpiarMascs([{id: 'huesito'}, {id: 'huesito'}, {id: 'lobo'}, {id: 'nada'}], f.masc); assert.equal(f.mascs.length, 1);
  const da = () => siguienteMasc(f.masc, f.mascs, f.mascCasa); assert.equal(da().id, 'huesito');
  handle(r, 'c1', {t: 'mascCambia', id: 'huesito'}, t + 5000); assert.equal(f.masc.id, 'huesito'); assert.deepEqual(f.mascs, [{id: 'lobo', nombre: 'Sombra'}]);
  assert.equal(da(), null); handle(r, 'c1', {t: 'mascCasa', on: true}, t + 7000); assert.equal(da().id, 'lobo');
  handle(r, 'c1', {t: 'mascCambia', id: 'lobo'}, t + 9000); assert.equal(f.masc.nombre, 'Sombra'); assert.equal(f.mascCasa, false);
});
test('la montura: solo la tuya, se ve en el mapa y te bajas al pegar', () => {
  const r = createRoom(), t = Date.UTC(2026, 11, 9, 15, 30); join(r, 'c1', {owner: 'ana', name: 'Ana', look: null, admin: false}, t); const p = r.players.get('c1'), f = r.profiles.get('ana');
  handle(r, 'c1', {t: 'montar', id: 'caballito'}, t + 1000); assert.equal(p.mont, null, 'no la tiene');
  f.monts = ['caballito']; const o = handle(r, 'c1', {t: 'montar', id: 'caballito'}, t + 2000); assert.equal(p.mont, 'caballito'); assert.ok(o.some((x) => x.to === 'map' && x.msg.t === 'mont' && x.msg.mont === 'caballito'));
  handle(r, 'c1', {t: 'move', x: p.x + 1, y: p.y}, t + 2500); assert.equal(p.mont, 'caballito');
  const b = handle(r, 'c1', {t: 'hit', a: 0}, t + 3000); assert.equal(p.mont, null); assert.ok(b.some((x) => x.msg.t === 'mont' && x.msg.mont === null));
  handle(r, 'c1', {t: 'montar', id: 'caballito'}, t + 4000); handle(r, 'c1', {t: 'montar', id: null}, t + 5000); assert.equal(p.mont, null);
  assert.deepEqual(cleanProfile(JSON.parse(JSON.stringify(f))).monts, ['caballito']); assert.deepEqual(limpiarMonts(['caballito', 'x', 'caballito', '__proto__']), ['caballito']);
  assert.equal(siguienteMont(['caballito'], null), 'caballito'); assert.equal(siguienteMont(['caballito'], 'caballito'), null);
});
test('la segunda vuelta queda en el perfil: el Rey vuelve distinto, suelta a Fémur y todo sobrevive a guardar', () => {
  const r = createRoom(), t0 = Date.UTC(2026, 11, 9, 15, 30); join(r, 'c1', {owner: 'ana', name: 'Ana', look: null, admin: false}, t0); if (r.jefe) { r.jefe.muerto = 1; r.jefe.hp = 0; }
  const parte = (T) => handle(r, 'c1', {t: 'calabozo', nuevo: true}, T(5000)).find((o) => o.msg?.t === 'calabozo').msg, f = () => r.profiles.get('ana');
  const uno = mata(r, 'ana', 'c1', t0); assert.deepEqual(f().jef, {cripta: [1, 0]}); assert.ok(uno.a.suelta && uno.a.suelta.id !== 'femur', 'el de siempre no trae al perro');
  let m = parte(uno.T); assert.deepEqual(m.vj, {}, 'con el Rey vencido no basta'); f().jef.infierno = [1, 0]; m = parte(uno.T); assert.deepEqual(m.vj, {}, 'con un final tampoco');
  f().jef.infierno = [2, 0]; m = parte(uno.T); assert.deepEqual(m.vj, {}, 'con dos finales sale el demonio, pero todavía no se abre'); f().jef.infierno = [2, 0, 1]; m = parte(uno.T); assert.deepEqual(m.vj, {cripta: 2}, 'vencido el demonio vuelve distinto'); r.profiles.set('ana', cleanProfile(JSON.parse(JSON.stringify(f())), 1)); assert.deepEqual(f().calRun.vj, {cripta: 2}); assert.deepEqual(f().jef, {cripta: [1, 0], infierno: [2, 0, 1]});
  handle(r, 'c1', {t: 'calabozoFin', id: m.id}, uno.T(2000)); assert.deepEqual(f().jef, {cripta: [1, 0], infierno: [2, 0, 1]}, 'caer no cuenta como vencerlo');
  const dos = mata(r, 'ana', 'c1', uno.T(9000)); assert.equal(dos.a.suelta.id, 'femur', 'cae seguro la primera vez'); assert.ok(f().monts.includes('femur') && f().trof.includes('femur')); assert.deepEqual(f().jef, {cripta: [1, 1], infierno: [2, 0, 1]});
  m = parte(dos.T); assert.ok([1, 2].includes(m.vj.cripta), 'ya vencidos los dos, puede tocar cualquiera');
  const vieja = cleanProfile({trof: ['huesito']}, 1); assert.deepEqual(vieja.jef, {cripta: [1, 0]}, 'quien ya tenía un premio ya lo había vencido');
});
test('pasarse el juego de verdad, piso por piso: a la segunda sale el demonio y vencerlo abre la segunda vuelta; en grupo manda la cuenta de quien abrió', () => {
  const r = createRoom(); let t = Date.UTC(2026, 11, 9, 15, 30); for (const [c, o] of [['c1', 'ana'], ['c2', 'beto']]) join(r, c, {owner: o, name: o, look: null, admin: false}, t); if (r.jefe) { r.jefe.muerto = 1; r.jefe.hp = 0; }
  const f = () => r.profiles.get('ana'), T = (ms) => (t += ms), de = (o, k) => o.find((x) => x.msg?.t === k)?.msg;
  const entera = () => { const m = de(handle(r, 'c1', {t: 'calabozo', nuevo: true}, T(5000)), 'calabozo'), run = () => f().calRun; for (const z of ['cripta', 'catedral', 'fortaleza']) delete run().jz[z];
    for (let e = 0; e < 4; e++) { while (run().piso % 4) handle(r, 'c1', {t: 'calabozoPiso', id: m.id, piso: run().piso}, T(minPiso(m.seed, run().piso) + 100)); const p = de(handle(r, 'c1', {t: 'calabozoEtapa', id: m.id, armas: [ARMA_INICIAL], bend: {}, hp: 5}, T(minPiso(m.seed, run().piso) + 100)), 'calabozoPremio'); assert.ok(p, `etapa ${e}`); if (e < 3) handle(r, 'c1', {t: 'calabozoEtapa', id: m.id, seguir: true, armas: [ARMA_INICIAL], bend: {}, hp: 5}, T(1500)); }
    if (run().dem) handle(r, 'c1', {t: 'calabozoDemonio', id: m.id}, T(60000)); handle(r, 'c1', {t: 'calabozoEtapa', id: m.id, arma: ARMA_INICIAL, seguir: false}, T(1500)); return m.vj; };
  const grupo = (abre) => { const [a, b] = abre === 'ana' ? ['c1', 'c2'] : ['c2', 'c1'], g = de(handle(r, a, {t: 'grupo', a: 'crear'}, T(5000)), 'grupo').g; handle(r, b, {t: 'grupo', a: 'unir', id: g.id}, T(5000)); const l = handle(r, a, {t: 'grupo', a: 'bajar'}, T(5000)).filter((x) => x.msg?.t === 'calabozo').map((x) => x.msg.vj); for (const c of [a, b]) handle(r, c, {t: 'grupo', a: 'salir'}, T(5000)); return l; };
  assert.deepEqual(entera(), {}, 'la primera'); assert.deepEqual(f().jef.infierno, [1, 0]); assert.deepEqual(grupo('ana'), [{}, {}]);
  assert.deepEqual(entera(), {}, 'con un final todavía no'); assert.deepEqual(f().jef.infierno, [2, 0, 1]);
  assert.deepEqual(grupo('ana'), [{cripta: 2}, {cripta: 2}], 'abre quien ya venció al demonio: los dos lo ven'); assert.deepEqual(grupo('beto'), [{}, {}], 'abre quien no: a ninguno');
  assert.deepEqual(entera(), {cripta: 2}, 'la tercera ya es distinta');
});
test('en la segunda vuelta los premios que faltan salen más seguido, y lo del jefe distinto no sale del de siempre', () => {
  const cabe = () => true; assert.equal(sueltaJefe('cripta', ['huesito'], cabe, () => 0.4, 0), null); assert.ok(sueltaJefe('cripta', ['huesito'], cabe, () => 0.4, 1)); assert.equal(sueltaJefe('cripta', ['huesito', 'corona_huesardo', 'trono_huesos'], cabe, () => 0, 1), null);
  assert.equal(sueltaJefe('cripta', ['huesito'], cabe, () => 0.99, 2).id, 'femur'); for (let i = 0; i < 40; i++) assert.notEqual(sueltaJefe('cripta', [], cabe).id, 'femur');
});
