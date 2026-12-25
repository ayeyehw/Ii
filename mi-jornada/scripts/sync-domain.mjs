import {mkdirSync,copyFileSync,readdirSync} from 'node:fs';
const files=['core.mjs','geo-core.mjs','attendance.mjs','monthly.mjs','overtime-auto.mjs','excedentes.mjs'];
mkdirSync('lib/domain',{recursive:true});
for(const file of files)copyFileSync('public/jornada/'+file,'lib/domain/'+file);
for(const f of readdirSync('lib').filter((f)=>/^calabozo-b(ichos|-.*)\.mjs$/.test(f)))copyFileSync('lib/'+f,'public/jornada/'+f); // los enemigos nuevos del calabozo, uno por archivo
// La Plaza nace en el servidor: sus reglas se copian al navegador (opciones del personaje, límites del mundo).
copyFileSync('lib/plaza-core.mjs','public/jornada/plaza-core.mjs');
copyFileSync('lib/plaza-maps.mjs','public/jornada/plaza-maps.mjs');
copyFileSync('lib/plaza-plano.mjs','public/jornada/plaza-plano.mjs');
copyFileSync('lib/plaza-nido.mjs','public/jornada/plaza-nido.mjs');
copyFileSync('lib/plaza-mercadillo.mjs','public/jornada/plaza-mercadillo.mjs');
copyFileSync('lib/plaza-huerto.mjs','public/jornada/plaza-huerto.mjs');
copyFileSync('lib/plaza-bosque.mjs','public/jornada/plaza-bosque.mjs');
copyFileSync('lib/plaza-catalog.mjs','public/jornada/plaza-catalog.mjs');
copyFileSync('lib/plaza-items.mjs','public/jornada/plaza-items.mjs');
copyFileSync('lib/plaza-armas.mjs','public/jornada/plaza-armas.mjs');
for (const f of ['plaza-armas-lista.mjs', 'plaza-botin.mjs', 'plaza-forja.mjs', 'plaza-armaduras.mjs', 'plaza-legendarias.mjs', 'plaza-descenso.mjs', 'plaza-roguelike.mjs', 'plaza-vecinos.mjs', 'plaza-patio.mjs', 'plaza-parcela.mjs', 'plaza-feria.mjs', 'plaza-rastros.mjs', 'plaza-robo.mjs', 'plaza-cocina.mjs', 'plaza-usos.mjs', 'plaza-salas-cripta.mjs', 'plaza-salas-fortaleza.mjs', 'plaza-salas-catedral.mjs', 'plaza-salas-infierno.mjs', 'plaza-salas-especiales.mjs', 'plaza-muebles.mjs', 'plaza-grupos.mjs', 'plaza-monturas.mjs', 'calabozo-enemigos.mjs', 'calabozo-jefes.mjs', 'calabozo-ayudas.mjs', 'calabozo-vueltas.mjs', 'calabozo-otros.mjs', 'calabozo-gusano.mjs', 'calabozo-angel.mjs', 'calabozo-hambre.mjs', 'calabozo-capitan.mjs', 'calabozo-pijamada.mjs', 'calabozo-bata.mjs', 'calabozo-rey.mjs', 'calabozo-memoria.mjs', 'calabozo-estados.mjs', 'calabozo-cosas.mjs', 'calabozo-dureza.mjs', 'plaza-tumbas.mjs', 'calabozo-torre.mjs', 'calabozo-hacha.mjs', 'calabozo-maniobras.mjs', 'calabozo-combate.mjs', 'plaza-pelea.mjs']) copyFileSync('lib/' + f, 'public/jornada/' + f);
copyFileSync('lib/plaza-fogon.mjs','public/jornada/plaza-fogon.mjs');
copyFileSync('lib/plaza-calabozo.mjs','public/jornada/plaza-calabozo.mjs');
copyFileSync('lib/plaza-salas.mjs','public/jornada/plaza-salas.mjs');
copyFileSync('lib/plaza-guarida.mjs','public/jornada/plaza-guarida.mjs');
copyFileSync('lib/plaza-stats.mjs','public/jornada/plaza-stats.mjs');
copyFileSync('lib/plaza-nivel.mjs','public/jornada/plaza-nivel.mjs');
copyFileSync('lib/plaza-mundo.mjs','public/jornada/plaza-mundo.mjs');
copyFileSync('lib/plaza-tierras.mjs','public/jornada/plaza-tierras.mjs');
copyFileSync('lib/tierras-geo.mjs','public/jornada/tierras-geo.mjs');
copyFileSync('lib/plaza-jefe.mjs','public/jornada/plaza-jefe.mjs');
copyFileSync('lib/plaza-especial.mjs','public/jornada/plaza-especial.mjs');
copyFileSync('lib/plaza-pueblo.mjs','public/jornada/plaza-pueblo.mjs');
copyFileSync('lib/plaza-records.mjs','public/jornada/plaza-records.mjs');
copyFileSync('lib/plaza-bendiciones.mjs','public/jornada/plaza-bendiciones.mjs');
copyFileSync('lib/plaza-poderes.mjs','public/jornada/plaza-poderes.mjs');
copyFileSync('lib/casa-core.mjs','public/jornada/casa-core.mjs');
copyFileSync('lib/plaza-casas.mjs', 'public/jornada/plaza-casas.mjs');
copyFileSync('lib/plaza-mascotas.mjs','public/jornada/plaza-mascotas.mjs');
copyFileSync('lib/plaza-cliente.mjs','public/jornada/plaza-cliente.mjs');
copyFileSync('lib/tierras-bichos.mjs','public/jornada/tierras-bichos.mjs'); // los enemigos del calabozo sueltos en las Tierras
for (const f of ['plaza-fragua.mjs', 'plaza-pesca.mjs', 'plaza-herramientas.mjs', 'plaza-armas-propias.mjs', 'plaza-remache.mjs', 'plaza-trofeos.mjs', 'plaza-criaturas.mjs', 'plaza-rutas.mjs']) copyFileSync('lib/' + f, 'public/jornada/' + f); // la Fragua del Portón y su estanque
