// Capturas de la web de ejemplo Hanami para el aviso
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const url = "file://" + __dirname + "/hanami/index.html";
  const page = async (vp, scale, opts = {}) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: scale });
    await p.addInitScript(() => { window.__demoAbierto = true; });
    await p.goto(url); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
    return p;
  };
  let p = await page({ width: 1440, height: 900 }, 1);
  await p.screenshot({ path: "hanami/shots/pc-full.png", fullPage: true });
  p = await page({ width: 1440, height: 900 }, 1.5);
  await p.screenshot({ path: "hanami/shots/pc.png" });
  p = await page({ width: 390, height: 844 }, 3);
  await p.screenshot({ path: "hanami/shots/movil.png" });
  await p.screenshot({ path: "hanami/shots/movil-full.png", fullPage: true });
  // Carta con pedido armado
  await p.evaluate(() => { agregar("matcha"); agregar("macarons"); agregar("macarons"); });
  await p.evaluate(() => window.scrollTo(0, document.querySelector("#carta").offsetTop - 66)); await p.waitForTimeout(1800);
  await p.screenshot({ path: "hanami/shots/movil-carta.png" });
  await p.evaluate(() => abrir()); await p.waitForTimeout(700);
  await p.screenshot({ path: "hanami/shots/movil-pedido.png" });
  await b.close();
})();
