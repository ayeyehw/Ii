// Renderiza el aviso: PNG final + PSD con una capa por elemento.

import { createRequire } from "module";
import fs from "fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const { writePsdBuffer } = require("ag-psd");
const { PNG } = require("pngjs");

const SCALE = 2, SIZE = 1080 * SCALE, OUT = "out";
const SRC = process.argv[2] || "marketplace.html", NAME = process.argv[3] || "aviso-marketplace";
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: SCALE });
await p.goto("file://" + process.cwd() + "/" + SRC);
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(400);

fs.writeFileSync(`${OUT}/${NAME}.png`, await p.screenshot());
const p1 = await b.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 });
await p1.goto("file://" + process.cwd() + "/" + SRC);
await p1.evaluate(() => document.fonts.ready);
await p1.waitForTimeout(400);
await p1.screenshot({ path: `${OUT}/${NAME}-1080.jpg`, type: "jpeg", quality: 92 });

const names = await p.$$eval("[data-layer]", (els) => els.map((e) => e.dataset.layer));
const toImg = (buf) => { const png = PNG.sync.read(buf); return { width: png.width, height: png.height, data: new Uint8ClampedArray(png.data) }; };
const composite = toImg(fs.readFileSync(`${OUT}/${NAME}.png`));
const layers = [];
await p.evaluate(() => document.body.classList.add("transparent"));
for (const name of names) {
  const box = await p.evaluate((n) => {
    document.querySelectorAll("[data-layer]").forEach((e) => (e.style.visibility = e.dataset.layer === n ? "visible" : "hidden"));
    const r = [...document.querySelectorAll("[data-layer]")].find((e) => e.dataset.layer === n).getBoundingClientRect();
    const m = 90; // margen para sombras
    const x = Math.max(0, Math.floor(r.left - m)), y = Math.max(0, Math.floor(r.top - m));
    return { x, y, width: Math.min(1080, Math.ceil(r.right + m)) - x, height: Math.min(1080, Math.ceil(r.bottom + m)) - y };
  }, name);
  const img = toImg(await p.screenshot({ omitBackground: true, clip: box }));
  layers.push({ name, left: box.x * SCALE, top: box.y * SCALE, imageData: img });
}
const psd = { width: SIZE, height: SIZE, imageData: composite, children: layers };
fs.writeFileSync(`${OUT}/${NAME}.psd`, Buffer.from(writePsdBuffer(psd, { generateThumbnail: false })));
await b.close();
console.log("capas:", names.join(" | "));
