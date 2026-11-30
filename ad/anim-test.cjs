const { chromium } = require("playwright");
const D = "/tmp/claude-0/-home-user-Ii/cccb5a45-6d3e-5390-8deb-b62dc9cd39ef/scratchpad/vf/";
(async () => {
  const b = await chromium.launch();
  for (const [n, vp] of [["pc", { width: 1440, height: 900 }], ["mo", { width: 390, height: 844 }]]) {
    const p = await b.newPage({ viewport: vp }); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
    await p.goto("file://" + __dirname + "/azamy/index.html"); await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(250); await p.screenshot({ path: D + n + "-t0.png" });
    await p.waitForTimeout(1300); await p.screenshot({ path: D + n + "-t1.png" });
    await p.evaluate(() => window.scrollTo(0, document.querySelector("#carta").offsetTop - 300)); await p.waitForTimeout(150); await p.screenshot({ path: D + n + "-t2.png" });
    await p.waitForTimeout(1000); await p.screenshot({ path: D + n + "-t3.png" });
    console.log(n, errs, await p.evaluate(() => [document.body.className, document.querySelectorAll(".titulo.visto").length, document.documentElement.scrollWidth - innerWidth]));
  }
  await b.close();
})();
