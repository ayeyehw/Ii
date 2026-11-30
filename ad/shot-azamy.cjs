// Capturas de la vista previa de Sushi Azamy Rich
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const url = "file://" + __dirname + "/azamy/index.html";
  const page = async (vp, scale) => { const p = await b.newPage({ viewport: vp, deviceScaleFactor: scale }); const errs = []; p.on("pageerror", (e) => errs.push(e.message)); await p.addInitScript(() => { window.__demoAbierto = true; window.__sinIntro = true; }); await p.goto(url); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500); p.errs = errs; return p; };
  let p = await page({ width: 1440, height: 900 }, 1);
  await p.screenshot({ path: "azamy/shots/pc-full.png", fullPage: true }); console.log("pc", p.errs, await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  p = await page({ width: 1440, height: 900 }, 1.5); await p.screenshot({ path: "azamy/shots/pc.png" });
  p = await page({ width: 390, height: 844 }, 3);
  await p.screenshot({ path: "azamy/shots/movil.png" });
  await p.screenshot({ path: "azamy/shots/movil-full.png", fullPage: true }); console.log("movil", p.errs, await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  await p.evaluate(() => { agregar("m70"); agregar("gy"); });
  await p.evaluate(() => window.scrollTo(0, document.querySelector("#promos").offsetTop - 66)); await p.waitForTimeout(1800);
  await p.screenshot({ path: "azamy/shots/movil-promos.png" });
  await p.evaluate(() => abrir()); await p.waitForTimeout(700); await p.screenshot({ path: "azamy/shots/movil-pedido.png" });
  console.log(await p.evaluate(() => decodeURIComponent(document.querySelector("#enviar").href)));
  await b.close();
})();
