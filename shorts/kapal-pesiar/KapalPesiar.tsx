// Kapal Pesiar Santai · contoh uji skill 10 detik: dek terbuka kapal pesiar sore golden,
// banyak orang menikmati momen (makan, bersantai di bangku, melambai dari balkon).
// Urutan tiap frame: kapal mengapung -> kamera ruang dek -> cahaya/laut -> karakter sistem Wink.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildCharacter, disposeCharacter, type Env } from "../../kit/character/build";
import { mountWorld } from "./world";
import { POSES } from "./acting";
import { camAt, WIDTH, HEIGHT, WORDS } from "./layout";

const Inner: React.FC = () => {
  const F = useCurrentFrame();
  const { camera, scene, gl, advance, invalidate } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => mountWorld(scene, gl), [scene, gl]);
  const [handle] = useState(() => delayRender("skies and textures"));
  useEffect(() => { (async () => { try { await W.load(); } catch (e) { console.error(e); }
    advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); })(); }, [W, handle, advance]);

  W.float(F);
  const s = camAt(F), M = W.ship.matrixWorld;
  const cp = new THREE.Vector3(...s.pos).applyMatrix4(M), tp = new THREE.Vector3(...s.target).applyMatrix4(M);
  const fwd = tp.clone().sub(cp).normalize(), up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll));
  cam.position.copy(cp); cam.up.copy(up); cam.lookAt(tp); cam.fov = s.fov; cam.near = 0.05; cam.far = 2500;
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const e = W.update(F, cam);

  const camD = W.chars.worldToLocal(cam.position.clone()), qInv = W.chars.getWorldQuaternion(new THREE.Quaternion()).invert();
  const keyD = new THREE.Vector3(...e.character.key.dir).applyQuaternion(qInv);
  const env: Env = { cam: [camD.x, camD.y, camD.z], light: [keyD.x, keyD.y, keyD.z],
    shadow: e.character.shadow, shadowStrength: e.character.shadowStrength, shadowLength: e.character.shadowLength };
  useLayoutEffect(() => {
    const gs = POSES.map((c) => buildCharacter(c.pose(F), c.style, env));
    gs.forEach((g) => W.chars.add(g));
    W.siteLight(W.chars, e);
    invalidate();
    return () => gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); });
  });
  return null;
};

/** Caption paten alex-shorts: 1 kata, Archivo Black, putih outline hitam tebal, tengah y 70,4%, hard swap, tanpa pill. */
const Captions: React.FC = () => {
  const F = useCurrentFrame();
  const [handle] = useState(() => delayRender("Archivo Black"));
  useEffect(() => {
    const face = new FontFace("Archivo Black", `url(${staticFile("ArchivoBlack-Regular.ttf")})`);
    face.load().then((f) => { document.fonts.add(f); continueRender(handle); }).catch(() => continueRender(handle));
  }, [handle]);
  const w = WORDS.find((x) => F >= x.f0 && F < x.f1);
  if (!w) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: "70.4%", left: 0, width: "100%", transform: "translateY(-50%)", textAlign: "center",
        fontFamily: "'Archivo Black', sans-serif", fontSize: 56, lineHeight: 1.1, color: "#ffffff",
        WebkitTextStroke: "10px #000000", paintOrder: "stroke", textTransform: "uppercase" }}>{w.t}</div>
    </AbsoluteFill>
  );
};

export const KapalPesiar: React.FC<{ captions?: boolean }> = ({ captions = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#cfe3f2" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 54, near: 0.05, far: 2500 }}>
      <Inner />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(40,20,10,0.26) 100%)", pointerEvents: "none" }} />
    {captions && <Captions />}
    <Audio src={staticFile("kapal-pesiar-bed.wav")} />
  </AbsoluteFill>
);
