// Las casas (desde la pieza): una tarjeta crema con la cinta "Casas" y la lista de las casas abiertas (la tuya primero),
// cada una con cuánta gente hay y sus corazones; tocar una te lleva. En tu casa, además: abrirla o cerrarla, mudarse a otro plano y, por cada
// visita, "Pedir que salga". El servidor decide: 'casas' trae la lista, 'casa' te lleva, 'abrir' y 'echar' son de la dueña.

// montarCasas(caja, {pedir, ir, abrir, echar}) → {abrir(si), abierta(), alCasas(list), estado({id, mia, abierta, visitas})}
export function montarCasas(caja, {pedir, ir, abrir: abrirCasa, echar, mudar = () => {}, alCerrar = () => {}}) {
  const PX = window.PX, $q = (s) => caja.querySelector(s);
  const cinta = $q('.cinta'), lista = $q('.lista'), mia = $q('.mia'), bAbrir = $q('.abrirCasa'), bMudar = $q('.mudarse'), visitas = $q('.visitas');
  PX.fondo(caja, {r: 9, relleno: PX.C.crema, patron: PX.C.crema2, borde: PX.C.tinta, luz: PX.C.luz, labio: PX.C.labio, alzado: 2});
  PX.fondo(cinta, {r: 5, relleno: PX.C.cielo[1], rellenoL: PX.C.cielo[0], labio: PX.C.cielo[2], labioAlto: 1, borde: PX.C.tinta, alzado: 1, corte: 0.5});
  PX.fondo(lista, {r: 6, relleno: PX.C.hueco, hueco: true, borde: PX.C.huecoB, alzado: 0});
  let est = {id: null, mia: false, abierta: true, visitas: []}, casas = [];
  PX.fondo(bAbrir, () => (est.abierta
    ? {r: 5, relleno: PX.C.menta[1], rellenoL: PX.C.menta[0], labio: PX.C.menta[2], labioAlto: 1, borde: PX.C.tinta, alzado: 2, corte: 0.5}
    : {r: 5, relleno: PX.C.durazno[1], rellenoL: PX.C.durazno[0], labio: PX.C.durazno[2], labioAlto: 1, borde: PX.C.tinta, alzado: 2, corte: 0.5}));
  PX.fondo(bMudar, {r: 5, relleno: PX.C.oro[1], rellenoL: PX.C.oro[0], labio: PX.C.oro[2], labioAlto: 1, borde: PX.C.tinta, alzado: 2, corte: 0.5});
  bMudar.addEventListener('click', () => { window.SONIDO?.toque?.(); abrir(false); mudar(); });
  const icono = (nombre, tono = null) => {
    const f = PX.ICONOS[nombre], cv = document.createElement('canvas'); cv.className = 'ico'; cv.width = f[0].length; cv.height = f.length; cv.style.width = `calc(var(--u)*${cv.width})`; cv.style.height = `calc(var(--u)*${cv.height})`;
    PX.icono(cv.getContext('2d'), nombre, 0, 0, tono ? {...PX.P, ...tono} : PX.P); return cv;
  };
  const cifra = (nombre, n) => { const s = document.createElement('span'); s.className = 'cifra'; s.append(icono(nombre), String(n)); return s; };
  const TARJETA = (aqui) => ({r: 5, relleno: aqui ? '#fff3c9' : PX.C.crema, rellenoL: aqui ? '#fff9e2' : '#fffdf3', labio: aqui ? PX.C.oro[1] : PX.C.labio, labioAlto: 1, borde: aqui ? PX.C.oro[2] : PX.C.tinta, alzado: 1, corte: 0.5});
  function dibujar() {
    lista.querySelectorAll(':scope > li').forEach((li) => li.remove());
    for (const c of casas) {
      const li = document.createElement('li'), b = document.createElement('button'), n = document.createElement('b'), aqui = c.id === est.id;
      b.type = 'button'; b.className = 'tarjeta'; b.disabled = aqui; if (aqui) b.setAttribute('aria-current', 'true');
      n.textContent = c.mia ? 'Tu casa' : `Casa de ${c.nombre}`;
      b.append(icono('casa'), n, cifra('gente', c.n), cifra('corazon', c.corazones));
      if (!c.abierta) b.append(icono('candado'));
      li.append(b); lista.append(li); PX.fondo(b, TARJETA(aqui));
      b.addEventListener('click', () => { window.SONIDO?.elegir?.(); ir(c.id); abrir(false); });
    }
    mia.hidden = !est.mia;
    if (est.mia) {
      bAbrir.querySelector('span').textContent = est.abierta ? 'Casa abierta' : 'Casa cerrada'; bAbrir.setAttribute('aria-pressed', String(est.abierta)); bAbrir.__pintar?.(); bMudar.__pintar?.();
      visitas.textContent = '';
      for (const v of est.visitas) {
        const li = document.createElement('li'), n = document.createElement('span'), b = document.createElement('button');
        n.textContent = v.name; b.type = 'button'; b.className = 'echar'; b.innerHTML = '<span>Pedir que salga</span>';
        li.append(n, b); visitas.append(li);
        PX.fondo(b, {r: 4, relleno: PX.C.durazno[1], rellenoL: PX.C.durazno[0], labio: PX.C.durazno[2], labioAlto: 1, borde: PX.C.tinta, alzado: 1, corte: 0.5});
        b.addEventListener('click', () => { echar(v.id); li.remove(); window.SONIDO?.toque?.(); });
      }
    }
    for (const el of [caja, cinta, lista]) el.__pintar?.();
  }
  bAbrir.addEventListener('click', () => { abrirCasa(!est.abierta); est = {...est, abierta: !est.abierta}; dibujar(); window.SONIDO?.toque?.(); });
  function abrir(si) {
    if (si === !caja.hidden) return;
    caja.hidden = !si;
    if (si) { pedir(); dibujar(); caja.classList.remove('abre'); void caja.offsetWidth; caja.classList.add('abre'); window.SONIDO?.abre?.(); }
    else { window.SONIDO?.cierra?.(); alCerrar(); }
  }
  return {
    abrir, abierta: () => !caja.hidden,
    alCasas(list) { casas = list || []; if (!caja.hidden) dibujar(); },
    estado(e) { est = {...est, ...e}; if (!caja.hidden) dibujar(); },
  };
}
