// Activa el Tema Consola (solo incluido en la versión de prueba hasta su aprobación).
// ?tema=consola lo activa y lo recuerda; ?tema=normal vuelve al tema de siempre.
(function () {
  var q = new URLSearchParams(location.search).get('tema'), on = /^preview\./.test(location.hostname);
  try { if (q === 'consola') localStorage.setItem('mj-tema', 'consola'); if (q === 'normal') localStorage.setItem('mj-tema', 'normal'); var saved = localStorage.getItem('mj-tema'); if (saved) on = saved === 'consola'; } catch (e) {}
  if (q === 'consola') on = true; if (q === 'normal') on = false;
  if (!on) return;
  document.documentElement.classList.add('tema-consola');
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = './theme-consola.css?v=1'; document.head.appendChild(css);
  var js = document.createElement('script'); js.type = 'module'; js.src = './theme-consola.js?v=1'; document.head.appendChild(js);
})();
