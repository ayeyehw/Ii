const { chromium } = require("playwright");
const D = "/tmp/claude-0/-home-user-Ii/cccb5a45-6d3e-5390-8deb-b62dc9cd39ef/scratchpad/vf/";
(async () => {
  const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  for (const [n, vp] of [["pc", { width: 1440, height: 900 }], ["mo", { width: 390, height: 844 }]]) {
    const p = await b.newPage({ viewport: vp }); const errs = []; p.on("pageerror", (e) => errs.push(e.message));
    await p.goto("file://" + __dirname + "/azamy/index.html"); await p.waitForTimeout(1500);
    await p.screenshot({ path: D + n + "-puerta.png" });
    await p.click("#entrar"); await p.waitForTimeout(3500);
    const st = await p.evaluate(() => { const v = document.querySelector("#introVideo"); return [v.currentSrc.split("/").pop(), +v.currentTime.toFixed(1), v.paused, v.muted]; });
    await p.screenshot({ path: D + n + "-introvid.png" });
    await p.waitForTimeout(3500);
    const fin = await p.evaluate(() => !document.querySelector("#intro"));
    await p.evaluate(() => window.scrollTo(0, document.querySelector("#promos").offsetTop - 60)); await p.waitForTimeout(1500);
    await p.click('button[aria-label="Agregar Sushi 70 mixta"]'); await p.waitForTimeout(300);
    await p.screenshot({ path: D + n + "-promos.png" });
    console.log(n, errs, st, "intro cerrada:", fin, await p.evaluate(() => [...document.querySelectorAll("video.llamas")].map((v) => v.currentSrc.split("/").pop() + ":" + !v.paused)));
  }
  await b.close();
})();
