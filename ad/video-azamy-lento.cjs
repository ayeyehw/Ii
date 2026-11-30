// Recorrido lento de la web (celular y PC) para mostrársela al local
const { chromium } = require("playwright");
const [modo] = process.argv.slice(2);
const pc = modo === "pc";
(async () => {
  const b = await chromium.launch();
  const vp = pc ? { width: 1280, height: 720 } : { width: 405, height: 720 };
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1, recordVideo: { dir: "azamy/video-" + modo, size: vp } });
  await ctx.addInitScript(() => { window.__demoAbierto = true; });
  const p = await ctx.newPage();
  await p.goto("file://" + __dirname + "/azamy/index.html"); await p.evaluate(() => document.fonts.ready);
  const scroll = (y, ms) => p.evaluate(([y, ms]) => new Promise((r) => { const s = scrollY, t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; scrollTo(0, s + (y - s) * e); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }), [y, ms]);
  const top = (sel, off = 70) => p.evaluate(([s, o]) => document.querySelector(s).getBoundingClientRect().top + scrollY - o, [sel, off]);
  const bajar = async (sel, ms = 3200, pausa = 2200, off) => { await scroll(await top(sel, off), ms); await p.waitForTimeout(pausa); };
  const pasoA = async (px, ms = 3000, pausa = 1800) => { await scroll(await p.evaluate(() => scrollY) + px, ms); await p.waitForTimeout(pausa); };
  await p.waitForTimeout(3500);                      // portada completa
  await bajar("#promos", 3200, 2000);
  if (!pc) await pasoA(420, 2600, 1500);             // ver la primera promo entera
  await p.click('button[aria-label="Agregar Sushi 70 mixta"]'); await p.waitForTimeout(1800);
  if (!pc) await pasoA(560, 2800, 2000);             // segunda promo
  await bajar("#carta", 3200, 2200);
  await pasoA(pc ? 380 : 520, 3400, 2200);           // recorrer la carta
  await pasoA(pc ? 300 : 620, 3400, 2200);
  if (!pc) await pasoA(620, 3400, 2000);
  await bajar("#carta", 2400, 1200);
  await p.click('.tabs button[data-f="entrada"]'); await p.waitForTimeout(1800);
  await p.click('button[aria-label="Agregar Gyosas x 6"]'); await p.waitForTimeout(1800);
  await p.click('.tabs button[data-f="todo"]'); await p.waitForTimeout(1000);
  await bajar("#tablas", 3600, 2400);
  await pasoA(pc ? 420 : 560, 3400, 2400);
  await bajar("#pollo", 3200, 2600);
  await bajar("#donde", 3200, 3000);
  if (pc) await p.click(".bolsa"); else await p.click("#barra");
  await p.waitForTimeout(4000);                      // pedido con el total
  await ctx.close(); await b.close();
})();
