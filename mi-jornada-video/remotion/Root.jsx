import React from 'react';
import {Composition} from 'remotion';
import {MiJornada} from './MiJornada.jsx';
import {W, H, FPS, DURATION} from '../shared/video.js';

export const Root = () => (
  <Composition id="MiJornada" component={MiJornada} durationInFrames={Math.ceil(DURATION * FPS)} fps={FPS} width={W} height={H} />
);
