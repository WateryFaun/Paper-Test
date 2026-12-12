// Pirate ship example · the compositions Remotion can see. Same shot in four versions: afternoon, night, afternoon without captions, and afternoon with the skeleton drawn on top.
import React from "react";
import { Composition } from "remotion";
import { PaperTest } from "./Sample";
import { FRAMES, FPS, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="PaperTest" component={PaperTest} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hour: "afternoon" as const, skeleton: false }} />
    <Composition id="PaperTestNight" component={PaperTest} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hour: "night" as const, skeleton: false }} />
    {/* the same shot without captions, to scan the render with checkers/flaw_scan.py */}
    <Composition id="PaperTestNoCaptions" component={PaperTest} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hour: "afternoon" as const, skeleton: false, captions: false }} />
    {/* debug: the solved skeleton (joints and bones) over the characters, to check feet, knees and hands */}
    <Composition id="PaperTestSkeleton" component={PaperTest} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ hour: "afternoon" as const, skeleton: true }} />
  </>
);
