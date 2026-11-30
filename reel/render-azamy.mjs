// Renderiza la intro (celular y PC) y el fuego en loop para la web de Sushi Azamy Rich.
// Uso: REMOTION_BROWSER=... node render-azamy.mjs [ids separados por coma]
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const browserExecutable = process.env.REMOTION_BROWSER || undefined;
const ids = (process.argv[2] || "AzamyFuego,AzamyIntroMovil,AzamyIntroPC").split(",");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
for (const id of ids) {
  const composition = await selectComposition({ serveUrl, id, browserExecutable });
  const out = `out/${id.toLowerCase()}.mp4`;
  await renderMedia({ composition, serveUrl, codec: "h264", crf: id === "AzamyFuego" ? 22 : 20, pixelFormat: "yuv420p", outputLocation: out, browserExecutable, muted: id === "AzamyFuego",
    chromiumOptions: { gl: "swangle" }, concurrency: 4, onProgress: ({ progress }) => process.stdout.write(`\r${id}: ${Math.round(progress * 100)}%   `) });
  if (id !== "AzamyFuego") await renderStill({ composition, serveUrl, output: `out/${id.toLowerCase()}-poster.jpg`, frame: 0, imageFormat: "jpeg", browserExecutable, chromiumOptions: { gl: "swangle" } });
  console.log(`\n✔ ${out}`);
}
