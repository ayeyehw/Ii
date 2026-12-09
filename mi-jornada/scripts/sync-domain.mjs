import {mkdirSync,copyFileSync} from 'node:fs';
const files=['core.mjs','geo-core.mjs','attendance.mjs','monthly.mjs','overtime-auto.mjs','excedentes.mjs'];
mkdirSync('lib/domain',{recursive:true});
for(const file of files)copyFileSync('public/jornada/'+file,'lib/domain/'+file);
// La Plaza nace en el servidor: sus reglas se copian al navegador (opciones del personaje, límites del mundo).
copyFileSync('lib/plaza-core.mjs','public/jornada/plaza-core.mjs');
copyFileSync('lib/plaza-maps.mjs','public/jornada/plaza-maps.mjs');
copyFileSync('lib/plaza-catalog.mjs','public/jornada/plaza-catalog.mjs');
copyFileSync('lib/plaza-items.mjs','public/jornada/plaza-items.mjs');
copyFileSync('lib/plaza-armas.mjs','public/jornada/plaza-armas.mjs');
for (const f of ['plaza-armas-lista.mjs', 'plaza-botin.mjs', 'plaza-forja.mjs', 'plaza-legendarias.mjs']) copyFileSync('lib/' + f, 'public/jornada/' + f);
copyFileSync('lib/plaza-calabozo.mjs','public/jornada/plaza-calabozo.mjs');
copyFileSync('lib/plaza-salas.mjs','public/jornada/plaza-salas.mjs');
copyFileSync('lib/plaza-stats.mjs','public/jornada/plaza-stats.mjs');
copyFileSync('lib/plaza-nivel.mjs','public/jornada/plaza-nivel.mjs');
copyFileSync('lib/plaza-mundo.mjs','public/jornada/plaza-mundo.mjs');
copyFileSync('lib/plaza-jefe.mjs','public/jornada/plaza-jefe.mjs');
copyFileSync('lib/casa-core.mjs','public/jornada/casa-core.mjs');
copyFileSync('lib/plaza-casas.mjs', 'public/jornada/plaza-casas.mjs');
