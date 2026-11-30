import React from "react";
import { Composition } from "remotion";
import { Reel, REEL_FRAMES } from "./Reel";
import { TikTok, timeline } from "./TikTok";
import { AzamyIntro, INTRO_FRAMES, FuegoLoop, FUEGO_FRAMES } from "./azamy/Intro";

export const Root: React.FC = () => (
  <>
    {/* Presentación del portafolio */}
    <Composition id="Reel" component={Reel} durationInFrames={REEL_FRAMES} fps={30} width={1080} height={1920} defaultProps={{ lang: "es" as const }} />
    {/* Versión TikTok: gancho, cortes rápidos, sin precios */}
    <Composition
      id="TikTok"
      component={TikTok}
      durationInFrames={500}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ lang: "es" as const, voice: true }}
      calculateMetadata={({ props }) => ({ durationInFrames: timeline(props.lang, props.voice ?? true).total })}
    />
    {/* Sushi Azamy Rich: presentación de la web (celular y PC) y fuego en loop */}
    <Composition id="AzamyIntroMovil" component={AzamyIntro} durationInFrames={INTRO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="AzamyIntroPC" component={AzamyIntro} durationInFrames={INTRO_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="AzamyFuego" component={FuegoLoop} durationInFrames={FUEGO_FRAMES} fps={30} width={1280} height={420} />
  </>
);
