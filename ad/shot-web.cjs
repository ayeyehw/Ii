// Capturas de la web de ejemplo para usar dentro del aviso
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const url = "file://" + __dirname + "/web-mimi/index.html";
  const go = async (vp, scale, out, full) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: scale });
    await p.goto(url); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot({ path: out, fullPage: !!full });
  };
  await go({ width: 1440, height: 900 }, 1.5, "assets/web-pc.png");
  await go({ width: 390, height: 844 }, 3, "assets/web-movil.png");
  await go({ width: 390, height: 844 }, 3, "assets/web-movil-full.png", true);
  await go({ width: 1440, height: 900 }, 1, "assets/web-pc-full.png", true);
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  await p.goto(url); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => window.scrollTo(0, document.querySelector("#carta").offsetTop - 70)); await p.waitForTimeout(300);
  await p.screenshot({ path: "assets/web-movil-carta.png" });
  await b.close();
})();
