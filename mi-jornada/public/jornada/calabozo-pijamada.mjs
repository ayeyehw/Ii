// La pijamada de la Cripta (segunda vuelta). El Rey invitó a dormir: todos andan con gorro, hay visitas de otras etapas y la primera oleada te
// espera dormida. El ruido los despierta: un golpe despierta a quien esté al lado, un martillazo o un trabucazo a media sala y la campana del
// monaguillo a todos. Al que cae dormido casi no se le oye. Cómo se ve y se oye: public/jornada/calabozo-sueno.mjs.
export const GORROS = { // calabozo/gorros.png (art/enemigos/gorros.py): desde qué fila va cada uno, su fila durmiendo y de dónde le sale la burbuja
  z: {f0: 0, duerme: 5, nariz: [2, -4]}, r: {f0: 6, duerme: 11, nariz: [9, 0]}, k: {f0: 12, duerme: 16, nariz: [2, -6]}, c: {f0: 17, duerme: 20, nariz: [3, 0]},
  m: {f0: 21, duerme: 24, nariz: [4, 1]}, M: {f0: 25, duerme: 30, nariz: [2, -5]}, D: {f0: 31, duerme: 36, nariz: [4, -9]}, j: {f0: 37, duerme: 44, nariz: [2, -6]},
};
export const PIJAMA = {
  maz: 'cripta', visitas: ['M', 'D', 'j'], cambia: 'zrcm', dos: 0.45, vela: 0.35, // vela: cuántas salas tienen a alguien despierto haciendo guardia
  golpe: 3, callado: 0.4, casi: 1.6, // al dormido se le pega triple; quien cae dormido se oye menos; a los que casi despiertan les tiembla la burbuja
  boom: 170, pisa: 4, corre: 15, // hasta dónde se oye una explosión, y a cuánto de su cuerpo los despiertas al pasar caminando o rodando
  salto: 420, espera: 700, ola: 2.6, // ms que dura el susto, lo que tarda en atacar después, y ms por píxel que tarda en llegarles el ruido
  minimo: 3, monedas: 6, lejos: 44, // el premio por no despertar a nadie; nadie duerme a menos de esto de la puerta por la que entras
};
export const RUIDO = {'puño': 38, arco: 34, tirador: 34, lanza: 48, espada: 54, baston: 58, pistola: 62, fusil: 74, hacha: 92, martillo: 112, escopeta: 118, trabuco: 150};
export const ruidoDe = (fam, cae) => Math.round((RUIDO[fam] ?? 56) * (cae ? PIJAMA.callado : 1));

const primera = (sa, i) => !!sa.lugares?.[i] && (sa.lugares[i].ola || 1) === 1; // los que no tienen lugar llegan al final, por la puerta
// Cambia a uno o dos de cada sala por visitas y elige quién hace guardia. No mueve a nadie ni cambia cuántos son; la misma semilla da lo mismo.
export function invitar(mapa, azar) {
  for (const sa of mapa.salas) {
    if (!sa.monstruos?.length || !sa.lugares || !['pelea', 'portal', 'elite'].includes(sa.tipo)) continue;
    const ms = sa.monstruos = [...sa.monstruos], quedan = [...PIJAMA.visitas], saca = (l) => l.splice(Math.floor(azar() * l.length), 1)[0], pueden = (una) => ms.flatMap((k, i) => (PIJAMA.cambia.includes(k) && primera(sa, i) === una ? [i] : []));
    for (let v = 1 + (azar() < PIJAMA.dos); v > 0; v--) { const a = pueden(true), b = pueden(false), l = b.length && (v === 2 || a.length < 2) ? b : a; if (l.length) ms[saca(l)] = saca(quedan); }
    sa.camas = sa.tipo !== 'elite' && sa.hecha !== 'duermen'; // al ritual llegan despiertos, y en Los que duermen ya están en sus sarcófagos
    if (sa.camas && azar() < PIJAMA.vela) { const l = ms.flatMap((k, i) => (GORROS[k] && primera(sa, i) ? [i] : [])); if (l.length > 2) sa.vela = l.find((i) => ms[i] === 'M') ?? saca(l); }
  }
}
// quiénes duermen al entrar: la primera oleada, menos quien hace guardia y los que no usan gorro
export const camas = (sa) => (sa?.camas ? sa.monstruos.flatMap((k, i) => (GORROS[k] && primera(sa, i) && i !== sa.vela ? [i] : [])) : []);
// quiénes oyen un ruido y cuánto tarda en llegarles; `casi`: los que se remueven sin despertar
export function oyen(l, x, y, r) {
  const todos = l.map((m) => ({m, d: Math.hypot(m.x - x, m.y - y)})).sort((a, b) => a.d - b.d);
  return {despiertan: todos.filter((o) => o.d <= r).map((o) => ({m: o.m, ms: Math.round(o.d * PIJAMA.ola)})), casi: todos.filter((o) => o.d > r && o.d <= r * PIJAMA.casi).map((o) => o.m)};
}
export const pisa = (m, q) => Math.hypot(m.x - q.x, m.y - q.y) < (m.r || 6) + (q.rodar || q.r === 1 ? PIJAMA.corre : PIJAMA.pisa); // q.r: rodando, cuando viene por la red
