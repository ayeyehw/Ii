// Graba un recorrido de la web en celular (para mostrársela al dueño por WhatsApp)
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 405, height: 720 }, deviceScaleFactor: 1, recordVideo: { dir: "azamy/video", size: { width: 405, height: 720 } } });
  await ctx.addInitScript(() => { window.__demoAbierto = true; window.__sinIntro = true; });
  const p = await ctx.newPage();
  await p.goto("file://" + __dirname + "/azamy/index.html"); await p.evaluate(() => document.fonts.ready);
  const scroll = async (y, ms = 1400) => { await p.evaluate(([y, ms]) => new Promise((r) => { const s = scrollY, t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; scrollTo(0, s + (y - s) * e); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }), [y, ms]); };
  const top = (sel) => p.evaluate((s) => document.querySelector(s).getBoundingClientRect().top + scrollY - 70, sel);
  await p.waitForTimeout(1800);
  await scroll(await top("#promos")); await p.waitForTimeout(900);
  await p.click('button[aria-label="Agregar Sushi 70 mixta"]'); await p.waitForTimeout(1200);
  await scroll(await top("#carta")); await p.waitForTimeout(700);
  await p.click('.tabs button[data-f="entrada"]'); await p.waitForTimeout(1100);
  await p.click('button[aria-label="Agregar Gyosas x 6"]'); await p.waitForTimeout(1200);
  await p.click('.tabs button[data-f="todo"]'); await p.waitForTimeout(500);
  await scroll(await top("#tablas"), 1800); await p.waitForTimeout(1600);
  await scroll(await top("#ubicacion"), 1800); await p.waitForTimeout(1500);
  await p.click("#barra"); await p.waitForTimeout(2600);
  await ctx.close(); await b.close();
})();
