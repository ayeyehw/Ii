# Sonidos de las armas (public/jornada/calabozo/armas/)
Grabaciones reales, recortadas, filtradas y juntadas por capas con `armas/construir.py`. Nada generado con IA.
Reemplazan en las armas a los de ElevenLabs (corte, carne, g-desvio, g-explosion, aflecha) y a los pitidos del banco de la plaza (disparo, hechizo, flecha, cuerda).
No se escucharon al armarlos: se eligieron por descripción, forma de onda, espectro y volumen medido.

## De dónde salen (todo de opengameart.org, revisado el 24 de diciembre de 2026)
| Paquete | Autor | Licencia | Para qué |
| --- | --- | --- | --- |
| Medieval sound effects, Weapon Impacts y Weapon Textures | Still North Media | Uso libre sin pago ni crédito, según la página de Weapon Impacts, que habla de todos sus sonidos. La de Weapon Textures no se pudo abrir | hachas, katana, dagas, arcos, ballesta, mazas, astas |
| The Free Firearm Sound Library | Ben Jaszczak, Brian Nelson, Kevin Heras y Matthew Nanney | CC0 | disparos y explosiones |
| 20 Sword Sound Effects (Attacks and Clashes) | StarNinjas | CC0; pide crédito con enlace a su perfil si se puede | filo de las espadas y choques |
| Swish, bamboo stick weapon swhoshes | qubodup (Iwan Gabovitch) | Libre para cualquier uso, dicho en el archivo del paquete | silbidos |
| 40 wet towel club/pound/hit/attack sounds | qubodup (Iwan Gabovitch) | CC0 en la página; el archivo del paquete dice MIT, zlib o BSD | golpe en el cuerpo |
| Thwack Sounds | Jordan Irwin (AntumDeluge) | CC0 | peso de los golpes |
| Deep Bone Crack/Break SFX | Zane Little Music | CC0 | hacha, espadón, martillo y crítico |
| 33 metal clang sounds from cast iron pans | bart | CC0 | piedra y armadura, campanilla del bastón |
| Ice breaking/shattering | IgnasD | CC0 | armas de cristal |
| Flare ignition (un fósforo) | qubodup | CC0 | bastón y brasa |

Los archivos se bajaron de la copia que mantiene github.com/zuujis-cc0 (opengameart-sound-effect-*).

## Cambiar uno
Cada arma tiene una segunda opción ya lista en `calabozo/armas/b/`. Se cambia escribiendo su nombre en `SEGUNDA`, al comienzo de
`public/jornada/armas-sonido.mjs`: por ejemplo `['espada', 'g-martillo']`. Sin `g-` es el arma al salir; con `g-`, al dar.
