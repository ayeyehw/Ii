# Mazmorras adictivas: bendiciones, bajar más hondo y récords

## Por qué

Hoy cada partida de mazmorra es igual: 5 oleadas, el jefe y listo. Queremos que cada partida salga distinta y que den ganas de "una más".
Tres piezas: bendiciones entre oleadas, bajar a pisos más hondos arriesgando el premio, y un cartel de récords en la plaza.
Además, el daño de los monstruos tiene que ir subiendo poco a poco y sin saltos bruscos.

## Metas

- Cada partida arma un personaje distinto (bendiciones).
- Al ganar, una decisión con riesgo: irse con lo ganado o bajar por más.
- Competencia sana: quién bajó más hondo esta semana.
- Que la dificultad suba pareja: ni saltos de golpe ni pisos imposibles al tiro.

**No metas:** multijugador; mazmorras nuevas; cambiar las armas o los sets que ya existen.

**Anti-metas** (sería un fracaso aunque funcione):
- Que las bendiciones rompan el juego y el piso 1 se vuelva trivial.
- Que el piso 2 mate de un golpe.
- Que se pueda inventar un récord.
- Que haya texto de instrucciones en pantalla. Las cartas muestran nombre, ícono y una línea corta de lo que hacen, nada más.

## Enfoque

La partida sigue corriendo en el teléfono, como hoy. El servidor solo:
- abre la partida;
- la paga validando tiempos mínimos;
- guarda los récords.

Las bendiciones viven solo en el teléfono, porque solo cambian cómo se juega. Los pisos y el récord pasan por el servidor, porque mueven monedas, objetos y el cartel.

No hay otro camino razonable: mover la simulación al servidor sería reescribir el calabozo entero.

## 1. Bendiciones

- Al limpiar cada oleada (también en los pisos hondos), la pausa entre oleadas muestra 3 cartas al azar y se elige una.
- Con teclado: flechas y Enter. En el teléfono: tocar la carta.
- Mientras se elige, el juego está quieto.
- Duran solo esa partida.
- Si sale repetida, sube de nivel, hasta el 3. Cada nivel es más fuerte.
- **12 bendiciones de inicio** (valores en nivel 1; el builder fija los niveles 2 y 3 siguiendo la misma línea):

| Bendición | Efecto en nivel 1 |
|---|---|
| Brasas | Al rodar dejas un rastro de fuego que daña 0,5 por segundo. |
| Tormenta | Cada 10 golpes cae un rayo sobre el enemigo más cercano (daño ×3). |
| Sed | Cada élite que matas te cura ½ corazón. |
| Rebote | Las flechas y las balas rebotan una vez. |
| Cristal | +1 corazón de cristal ahora (el máximo sigue siendo 2). |
| Filo | +15 % de daño. |
| Pies ligeros | Rodar recarga un 20 % más rápido. |
| Espinas | Quien te golpea recibe 1 de daño. |
| Imán | Los corazones y las monedas del suelo vienen solos hacia ti. |
| Golpe de suerte | +8 % de probabilidad de crítico. |
| Escudo de hueso | Cada oleada empieza con un bloqueo, como el set especial. |
| Eco | El 3.er golpe de cada combo se repite a la mitad de daño. |

- **3 combinaciones** que se desbloquean al tener las dos bendiciones de cada par:
  - Brasas + Tormenta = **Tempestad de fuego**: el rayo deja fuego.
  - Rebote + Eco = **Lluvia de filos**: el eco también rebota.
  - Sed + Espinas = **Sangre fría**: las espinas curan ¼ de corazón.
  - Al juntarse sale un aviso grande y brillante.
- Arte: un ícono por bendición en el estilo de la plaza y un marco de carta por rareza visual (las combinaciones en dorado).

## 2. Bajar más hondo

- Al matar al jefe del piso 1 se abren dos salidas: **"Salir"** (cobra como hoy) y una escalera **"Bajar"**.
- Cada piso hondo tiene 3 oleadas con los monstruos de esa mazmorra y otra vez el jefe, más fuerte. Después vuelve a preguntar salir o bajar. Máximo **piso 10**.
- **Si mueres en el piso N**, pierdes lo de ese piso y guardas lo de los pisos anteriores.
- **Pago por cada piso hondo pasado:** monedas del piso 1 × (0,5 × piso). Por ejemplo, el piso 2 paga la mitad extra y el piso 3 una vez más.
- **Objetos de los pisos hondos:** al pasar los pisos 3, 6 y 9 sale un objeto extra, elegido entre los de calidad más alta del botín.
- La partida sigue contando como **una** de las 5 cobradas del día, aunque bajes 10 pisos.
- **Servidor:** `calabozoFin` recibe `pisos` (cuántos pisos hondos pasó).
  - Tiempo mínimo por piso hondo: 3 × 3 s más 6 s el jefe = 15 s.
  - Si no cuadra con el tiempo, se paga lo que sí cuadra.
- Las bendiciones se mantienen al bajar; las de los pisos hondos se suman.

## 3. Balance del daño (que suba parejo)

Hoy los monstruos pegan +1 entero al nivel 25 y +2 al 40. Con 1 de daño base, eso es el doble o el triple de golpe. Se cambia a **pasos de un cuarto de corazón**, que ya existen:
- **Por nivel del jugador**, dentro del rango de la mazmorra: +¼ cada 8 niveles por encima del mínimo del rango.
  - Cripta: hasta +¼.
  - Fortaleza: hasta +½.
  - Infierno: hasta +½.
- **Por piso hondo**: +¼ de daño por cada piso, y vida de los monstruos ×(1 + 0,3 × (piso − 1)).
  - El jefe: vida ×(1 + 0,4 × (piso − 1)) y sus ataques un 5 % más rápidos por piso, con un tope de 30 %.
- **Tope de daño por golpe:** 3 corazones, para que nunca te maten de un golpe con vida llena.
- Las pruebas fijan la tabla de daño y vida del piso 1 al 10 en las tres mazmorras, para ver que suba sin saltos.

## 4. Cartel de récords

- Récord semanal por mazmorra: el piso más hondo y, si empatan, el menor tiempo. Se reinicia el lunes a las 00:00, hora de Chile.
- Guardado por el servidor en el almacenamiento de la sala, solo con lo validado al pagar: nombre que se muestra, personaje, piso y tiempo.
- No guarda ni manda dueños ni correos al teléfono; solo el nombre que ya se ve en la plaza.
- **En la plaza:** un cartel nuevo cerca de la entrada del calabozo. Al tocarlo se abre una hoja con el top 5 de cada mazmorra.
- **En la pantalla de elegir mazmorra:** debajo de cada una, el mejor de la semana.
- Al batir el récord: anuncio a toda la plaza ("¡Ana bajó al piso 7 del Infierno!").

## Lo que queda para el builder

- Los valores de los niveles 2 y 3 de cada bendición.
- El dibujo de los íconos y de la escalera.
- Cómo se ven exactamente las cartas.
- Qué monstruos salen en cada oleada de los pisos hondos, usando los de esa mazmorra.
- El sonido de elegir carta y de bajar.

## Decisiones mías, para revisar

1. Tres oleadas por piso hondo, no cinco, para que bajar no canse.
2. Pisos hasta el 10.
3. Morir en un piso hondo te deja lo de los pisos anteriores.
4. Toda la partida cuenta como una de las 5 cobradas del día.
5. Objeto extra en los pisos 3, 6 y 9.
6. Tope de 3 corazones de daño por golpe.
7. El récord se reinicia los lunes, hora de Chile.
