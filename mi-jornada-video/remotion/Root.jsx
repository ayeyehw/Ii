import React from 'react';
import {Composition} from 'remotion';
import {MiJornada} from './MiJornada.jsx';
import {W, H, W_MOVIL, H_MOVIL, FPS, DURATION} from '../shared/video.js';

const frames = Math.ceil(DURATION * FPS);
export const Root = () => (
  <>
    <Composition id="MiJornada" component={MiJornada} durationInFrames={frames} fps={FPS} width={W} height={H} defaultProps={{portrait: false}} />
    <Composition id="MiJornadaMovil" component={MiJornada} durationInFrames={frames} fps={FPS} width={W_MOVIL} height={H_MOVIL} defaultProps={{portrait: true}} />
  </>
);
