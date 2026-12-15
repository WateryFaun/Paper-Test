import React from "react";
import { Composition } from "remotion";
import { MenaraJam } from "./MenaraJam";
import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";
export const Root: React.FC = () => (
  <>
    <Composition id="MenaraJam540" component={MenaraJam} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="MenaraJam540NoCaptions" component={MenaraJam} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false }} />
  </>
);
