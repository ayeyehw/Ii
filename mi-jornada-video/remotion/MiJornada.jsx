import React, {useMemo, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {createVideo, CUES, musicVolume} from '../shared/video.js';

// Las escenas son las mismas de la versión JavaScript: aquí h = React.createElement.
const horizontal = createVideo(React.createElement), vertical = createVideo(React.createElement, {portrait: true});

// Carga DM Sans desde /public antes de dibujar el primer fotograma.
function useFont() {
  const [handle] = useState(() => delayRender('Cargando DM Sans'));
  useMemo(() => {
    const faces = [
      new FontFace('DM Sans Variable', `url(${staticFile('fonts/dm-sans-latin-wght-normal.woff2')}) format('woff2')`, {weight: '100 1000'}),
      new FontFace('DM Sans Variable', `url(${staticFile('fonts/dm-sans-latin-ext-wght-normal.woff2')}) format('woff2')`, {weight: '100 1000', unicodeRange: 'U+0100-02BA, U+1E00-1E9F, U+2020, U+20A0-20C0'}),
    ];
    Promise.all(faces.map((f) => f.load().then((loaded) => document.fonts.add(loaded)))).then(() => continueRender(handle), () => continueRender(handle));
  }, [handle]);
}

export const MiJornada = ({portrait = false}) => {
  useFont();
  const video = portrait ? vertical : horizontal;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#f4f1e8'}}>
      {video.frame(frame / fps)}
      <Audio src={staticFile('audio/musica.mp3')} loop volume={(f) => musicVolume(f / fps)} />
      {CUES.map((cue, i) => (
        <Sequence key={i} from={Math.round(cue.at * fps)} layout="none">
          <Audio src={staticFile(cue.src)} volume={cue.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
