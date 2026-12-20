// Las 30 armas propias de La Plaza (arte en art/armas/propias.py): seis familias en los cinco minerales de las vetas.
// Las forja Bruni en su taller con lo que se pica; el mineral manda la calidad (cobre 1 … lunar 5).
export const MINERALES_ARMA = ['cobre', 'hierro', 'plata', 'obsidiana', 'lunar'];
const FAMILIAS = {espada: 'espada', lanza: 'lanza', martillo: 'martillo', arco: 'arco', ballesta: 'tirador', baston: 'baston'};
const NOMBRE = {espada: 'Espada', lanza: 'Lanza', martillo: 'Martillo', arco: 'Arco', ballesta: 'Ballesta', baston: 'Bastón'};
const DE = {cobre: 'de cobre', hierro: 'de hierro', plata: 'de plata', obsidiana: 'de obsidiana', lunar: 'lunar'};
const TXT = {
  espada: ['Tiene runas que Bruni jura no haber grabado.', 'Pesa lo justo. Ni un gramo de valentía de más.', 'Corta limpio. Después se limpia sola, o eso parece.', 'Por dentro le corre una brasa. No la mires mucho rato.', 'Brilla más cuando nadie la está usando.'],
  lanza: ['Para mantener las cosas a una distancia sana.', 'La cinta es del primer dueño. Nadie sabe quién fue.', 'Silba al entrar. Al salir, no.', 'Las púas no son decorativas. Pregúntale al último que dudó.', 'Las alas de luna se abren solas cuando hay peligro.'],
  martillo: ['Hace "tonc". Es un buen sonido.', 'Los remaches tienen más años que tú.', 'Bruni lo usa para probar yunques. Los yunques pierden.', 'Cada golpe deja una grieta encendida. En el suelo y en el ánimo.', 'La luna grabada se llena de a poco. Nadie sabe qué pasa al final.'],
  arco: ['Madera de las Tierras con remates de cobre. Huele a bosque.', 'Tenso como la conversación del almuerzo.', 'Las flechas vuelven con ganas de irse otra vez.', 'La cuerda está caliente. Siempre.', 'Dispara aunque no tengas flechas. No preguntes con qué.'],
  ballesta: ['Hecha en el taller, con más paciencia que planos.', 'El virote sale derecho. La culpa, también.', 'Bruni le puso un zafiro "para que apunte mejor". Funciona.', 'Huele a azufre después de cada disparo.', 'De noche, el virote deja una estela que tarda en irse.'],
  baston: ['Un cristal de verdín amarrado con alambre. Zumba bajito.', 'La brasa de la jaula no se apaga, pero tampoco calienta.', 'El zafiro mira hacia donde vas. Antes que tú.', 'Vidrio negro alrededor de un corazón encendido. Late.', 'La luna lo abraza para que el orbe no se escape.'],
};
// lo que pide Bruni (claves = objetos de la mochila); las monedas completan el precio del objeto
export const MAT_VALOR = {madera: 1, mineral: 2, hierba: 1, cobre: 2, plata: 3, obsidiana: 3, piedra_lunar: 5};
const PIDE = [{cobre: 6, madera: 3}, {mineral: 8, madera: 3}, {plata: 8, mineral: 3, madera: 2}, {obsidiana: 10, plata: 3, madera: 2}, {piedra_lunar: 8, obsidiana: 4, plata: 2}];
const precioDe = (q) => 4 + q * q * 6; // el mismo de plaza-catalog (gear)
function stats(fam, q) {
  const st = fam === 'espada' ? {fue: [q, q + 2]} : fam === 'lanza' ? {fue: [q, q + 1], agi: [1, q]} : fam === 'martillo' ? {fue: [q + 1, q + 3], agu: [1, q]}
    : fam === 'arco' ? {agi: [q, q + 2]} : fam === 'ballesta' ? {agi: [q, q + 1], cri: [1, q]} : {int: [q, q + 2]};
  if (q >= 3 && !st.cri) st.cri = [1, q - 1];
  if (q >= 4 && fam === 'baston') st.agu = [1, q - 2];
  if (q >= 5) st.dcr = [10, 20];
  return st;
}
export const ARMAS_PROPIAS = [];
for (const [i, mine] of MINERALES_ARMA.entries()) for (const fam of Object.keys(FAMILIAS)) {
  const q = i + 1, pide = PIDE[i], valor = Object.entries(pide).reduce((a, [k, n]) => a + n * MAT_VALOR[k], 0);
  ARMAS_PROPIAS.push({id: `bruni_${fam}_${mine}`, nombre: `${NOMBRE[fam]} ${DE[mine]}`, fam: FAMILIAS[fam], q, icon: `ap_${fam}_${mine}`, st: stats(fam, q), txt: TXT[fam][i], pide, monedas: Math.max(1, precioDe(q) - valor)});
}
