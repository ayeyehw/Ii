const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch();
  const url = "file://" + __dirname + "/azamy/index.html";
  const D = "/tmp/claude-0/-home-user-Ii/cccb5a45-6d3e-5390-8deb-b62dc9cd39ef/scratchpad/vf/";
  for (const [n, vp] of [["pc", { width: 1440, height: 900 }], ["mo", { width: 390, height: 844 }]]) {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 1 }); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
    await p.addInitScript(() => { window.__demoAbierto = true; });
    await p.goto(url); await p.waitForTimeout(2300); await p.screenshot({ path: D + n + "-intro.png" });
    await p.waitForTimeout(2600); await p.screenshot({ path: D + n + "-hero.png" });
    await p.evaluate(() => window.scrollTo(0, document.querySelector("#promos").offsetTop - 60)); await p.waitForTimeout(1800);
    await p.screenshot({ path: D + n + "-promos.png" });
    console.log(n, errs, await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.querySelectorAll(".revela.visto").length, document.querySelector("#cuenta").textContent]));
  }
  await b.close();
})();
