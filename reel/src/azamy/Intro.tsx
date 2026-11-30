import React from "react";
import { AbsoluteFill, Audio, Sequence, Easing, Img, interpolate, random, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender } from "remotion";
import { Fuego } from "./Fuego";

const ORO = "#D9AC52", ROJO = "#E0262F", FONDO = "#0E0C0C";
export const INTRO_FRAMES = 156;

// Fuentes locales (las mismas de la web)
const h = delayRender("fuentes");
Promise.all([
  new FontFace("Dela", `url(${staticFile("azamy/dela.woff2")})`).load(),
  new FontFace("Zen", `url(${staticFile("azamy/zen.woff2")})`, { weight: "700" }).load(),
]).then((fs) => { fs.forEach((f) => (document as any).fonts.add(f)); continueRender(h); }).catch(() => continueRender(h));

const ease = Easing.bezier(0.22, 1, 0.36, 1);
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

const Chispas: React.FC<{ f: number; w: number; h: number; on: number }> = ({ f, w, h, on }) => (
  <>
    {Array.from({ length: 46 }, (_, i) => {
      const nace = random("n" + i) * 120, vida = 50 + random("v" + i) * 70, edad = f - nace;
      if (edad < 0 || edad > vida) return null;
      const p = edad / vida, x = random("x" + i) * w + Math.sin((edad + i * 13) / 14) * 18 * (1 + p);
      const y = h * (0.92 - random("y" + i) * 0.12) - p * h * (0.45 + random("s" + i) * 0.4);
      const r = 2 + random("r" + i) * 3.5, a = Math.sin(p * Math.PI) * on;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: "50%", background: "#FFD58A", opacity: a, boxShadow: `0 0 ${r * 4}px ${r * 1.5}px rgba(255,140,40,.65)` }} />;
    })}
  </>
);

export const AzamyIntro: React.FC = () => {
  const f = useCurrentFrame();
  const { width: w, height: h, fps } = useVideoConfig();
  const vertical = h > w, m = Math.min(w, h);
  const fuego = k(f, 4, 34) * (1 - 0.55 * k(f, 120, 156));
  const salida = k(f, 132, 156);
  const logo = k(f, 26, 52), aro = k(f, 18, 64);
  const golpe = interpolate(f, [26, 30, 70], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const palabras = ["SUSHI", "AZAMY", "RICH"];
  const L = m * (vertical ? 0.42 : 0.3), C = Math.PI * 2 * (L / 2 + 14);
  return (
    <AbsoluteFill style={{ background: "#050404", overflow: "hidden" }}>
      <Audio src={staticFile("azamy/ignicion.mp3")} volume={0.9} />
      <Audio src={staticFile("azamy/brasas.mp3")} volume={(fr) => interpolate(fr, [0, 20, 130, 156], [0, 0.45, 0.45, 0], { extrapolateRight: "clamp" })} />
      <Sequence from={24}><Audio src={staticFile("azamy/taiko.mp3")} volume={1} /></Sequence>
      <Sequence from={64}><Audio src={staticFile("azamy/shimmer.mp3")} volume={0.45} /></Sequence>
      {/* Fuego que sube desde abajo */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: h * (vertical ? 0.4 : 0.42), mixBlendMode: "screen", WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 40%)", maskImage: "linear-gradient(180deg, transparent 0%, #000 40%)" }}>
        <Fuego t={f / fps + 0.6} loop={6} intensidad={fuego} altura={0.35 + 0.4 * k(f, 4, 40)} width={w} height={Math.round(h * (vertical ? 0.4 : 0.42))} />
      </div>
      {/* Resplandor del golpe */}
      <div style={{ position: "absolute", left: "50%", top: vertical ? "36%" : "34%", width: m * 1.3, height: m * 1.3, transform: "translate(-50%,-50%)", background: `radial-gradient(circle, rgba(224,38,47,${0.28 + golpe * 0.35}), transparent 62%)` }} />
      <Chispas f={f} w={w} h={h} on={k(f, 8, 30) * (1 - salida)} />
      {/* Logo y aro dorado */}
      <div style={{ position: "absolute", left: "50%", top: vertical ? "33%" : "31%", transform: "translate(-50%,-50%)", width: L, height: L }}>
        <svg width={L + 28} height={L + 28} style={{ position: "absolute", left: -14, top: -14, transform: "rotate(-90deg)" }}>
          <circle cx={(L + 28) / 2} cy={(L + 28) / 2} r={L / 2 + 12} fill="none" stroke={ORO} strokeWidth={m * 0.004} strokeDasharray={C} strokeDashoffset={C * (1 - aro)} strokeLinecap="round" />
        </svg>
        <Img src={staticFile("azamy/logo.png")} style={{ width: L, height: L, borderRadius: "50%", opacity: logo, transform: `scale(${1.12 - 0.12 * logo})`, filter: `blur(${(1 - logo) * 10}px)`, boxShadow: `0 0 ${m * 0.08}px rgba(217,172,82,${0.25 * logo})` }} />
      </div>
      {/* Nombre */}
      <div style={{ position: "absolute", left: 0, right: 0, top: vertical ? "47%" : "53%", textAlign: "center", fontFamily: "Dela", fontSize: m * (vertical ? 0.088 : 0.075), lineHeight: 1.08, color: "#F6EEE4", letterSpacing: "0.03em", whiteSpace: "nowrap" }}>
        {palabras.map((p, i) => { const a = k(f, 50 + i * 7, 74 + i * 7); return <span key={p} style={{ display: vertical && p === "RICH" ? "block" : "inline-block", margin: "0 0.16em", opacity: a, transform: `translateY(${(1 - a) * m * 0.03}px)`, color: p === "RICH" ? ROJO : undefined }}>{p}</span>; })}
      </div>
      <div style={{ position: "absolute", left: "50%", top: vertical ? "59.5%" : "64%", height: 2, width: m * 0.5 * k(f, 66, 96), transform: "translateX(-50%)", background: `linear-gradient(90deg, transparent, ${ORO}, transparent)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: vertical ? "61.5%" : "66.5%", textAlign: "center", fontFamily: "Zen", fontWeight: 700, fontSize: m * (vertical ? 0.03 : 0.024), letterSpacing: "0.34em", color: ORO, opacity: k(f, 80, 104) }}>SUSHI FUSIÓN · ESTACIÓN CENTRAL</div>
      <AbsoluteFill style={{ background: FONDO, opacity: salida }} />
    </AbsoluteFill>
  );
};

export const FUEGO_FRAMES = 120;
export const FuegoLoop: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  return <AbsoluteFill style={{ background: "#000" }}><Fuego t={f / fps} loop={FUEGO_FRAMES / fps} width={width} height={height} altura={0.9} /></AbsoluteFill>;
};
