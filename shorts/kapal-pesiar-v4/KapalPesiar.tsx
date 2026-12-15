// Kapal Pesiar v4 · SHOT — 10 detik, 300 frame, 540x960, satu kamera kontinu.
// Karakter sistem kit Wink utuh (buildCharacter + applySiteLight), caption paten Alex.
//   npx remotion studio shorts/kapal-pesiar-v4/index.ts   (preview localhost 540x960)
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { mountWorld } from "./world";
import { POSES } from "./acting";
import { camAt, WIDTH, HEIGHT, WORDS, BALCONY, m2D } from "./layout";
import { DAY } from "./lights";

/** lantai pijak tiap karakter (D) untuk bayangan kontak kit */
const GROUND: Record<string, number> = {
  "perempuan-balkon": m2D(BALCONY.floorY), "pria-balkon": m2D(BALCONY.floorY),
  "anak-balkon": m2D(BALCONY.floorY),
  "perempuan-atas": m2D(BALCONY.floor2Y), "pria-atas": m2D(BALCONY.floor2Y),
};

const Inner: React.FC = () => {
  const F = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  W.float(F);
  const s = camAt(F), M = W.deck.matrixWorld;
  const cp = new THREE.Vector3(...s.pos).applyMatrix4(M);
  const tp = new THREE.Vector3(...s.target).applyMatrix4(M);
  const fwd = tp.clone().sub(cp).normalize();
  cam.position.copy(cp);
  cam.up.copy(new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll)));
  cam.lookAt(tp); cam.fov = s.fov; cam.near = 0.05; cam.far = 2500;
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  W.update(F, cam);
  const camD = W.chars.worldToLocal(cam.position.clone());
  const qInv = W.chars.getWorldQuaternion(new THREE.Quaternion()).invert();
  const keyD = L2D(qInv);
  useLayoutEffect(() => {
    const gs = POSES.map((c) => {
      const env: Env = { cam: [camD.x, camD.y, camD.z], light: keyD,
        ground: GROUND[c.id] ?? 0, shadow: DAY.character.shadow,
        shadowStrength: DAY.character.shadowStrength, shadowLength: DAY.character.shadowLength };
      return buildCharacter(c.pose(F), c.style, env);
    });
    gs.forEach((g) => W.chars.add(g));
    W.siteLight(W.chars);
    invalidate();
    return () => gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); });
  });
  return null;
};
const L2D = (qInv: THREE.Quaternion): [number, number, number] => {
  const v = new THREE.Vector3(...DAY.sun).applyQuaternion(qInv);
  return [v.x, v.y, v.z];
};

/** caption paten Alex: 1 kata, Archivo Black, putih outline hitam tebal, tengah y=70,4%, hard swap */
const Caption: React.FC = () => {
  const F = useCurrentFrame();
  const w = WORDS.find((x) => F >= x.f0 && F < x.f1);
  const [handle] = useState(() => delayRender("font Archivo Black"));
  useEffect(() => {
    const font = new FontFace("Archivo Black", `url(${staticFile("ArchivoBlack-Regular.ttf")})`);
    font.load().then((f) => { document.fonts.add(f); continueRender(handle); })
      .catch(() => continueRender(handle));
  }, [handle]);
  if (!w) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: "70.4%", left: 0, right: 0, transform: "translateY(-50%)",
        textAlign: "center", fontFamily: "'Archivo Black', sans-serif", fontSize: 64, lineHeight: 1,
        color: "#ffffff", WebkitTextStroke: "9px #000000", paintOrder: "stroke" }}>
        {w.t}
      </div>
    </AbsoluteFill>
  );
};

export const KapalPesiar: React.FC<{ captions?: boolean }> = ({ captions = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#a6e6ea" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows
      gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: 50, near: 0.05, far: 2500 }}>
      <Inner />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 82% 72% at 50% 48%, rgba(0,0,0,0) 64%, rgba(30,40,70,0.20) 100%)",
      pointerEvents: "none" }} />
    {captions && <Caption />}
  </AbsoluteFill>
);
