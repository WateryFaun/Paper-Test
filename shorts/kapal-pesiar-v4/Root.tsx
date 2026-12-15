import React from "react";
import { Composition } from "remotion";
import { KapalPesiar } from "./KapalPesiar";
import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="KapalPesiarV4" component={KapalPesiar} durationInFrames={FRAMES}
      fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true }} />
    <Composition id="KapalPesiarV4NoCaptions" component={KapalPesiar} durationInFrames={FRAMES}
      fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false }} />
  </>
);
