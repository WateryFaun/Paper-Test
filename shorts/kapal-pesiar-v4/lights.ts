// Kapal Pesiar v4 · LIGHTS — siang Version Six: matahari hangat kuat dari kanan-atas-depan,
// fill langit biru rendah (bayangan biru terbaca), langit painted kit, laut turquoise.
// Glow HANYA di sumber cahaya (halo matahari di paintedSky); benda lain tidak mengkilap sendiri.
import * as THREE from "three";
import { palette, mountLight, paintedSky, fog, type Light } from "../../kit/light";
import type { SeaColors } from "../../kit/sea";

export const DAY = {
  sun: [0.68, 0.78, 0.14] as [number, number, number],
  strength: 3.55, fill: 0.72, warm: "#ffe3b8", soft: 1.6,
  skyCol: "#cfe6ff", groundCol: "#ffe2ba",
  skyTop: "#276fd2", horizon: "#e2f2f2", halo: 0.45,
  fog: [90, 900] as [number, number],
  sea: { near: "#045e86", far: "#0a8fb0", crest: "#86ece2", sky: "#2f96dc", horizon: "#a6e6ea",
    foam: "#ffffff", stroke: 1, sunGlint: 0.7, fog: "#c4e6ee", fogD: [220, 1600], warm: 0.1 } as SeaColors,
  character: { shadow: "#33427e", shadowStrength: 0.58, shadowLength: 1.7,
    color: "#ffe4c2", ambient: "#dbe7f5" },
};

export type Lights = { light: Light; sunDir: THREE.Vector3 };
export const mountLights = (scene: THREE.Scene, gl: THREE.WebGLRenderer): Lights => {
  const P = palette("#f7f3ea", "#2e6f8e", "#e85d4a");
  P.skyTop = new THREE.Color(DAY.skyTop); P.horizon = new THREE.Color(DAY.horizon);
  const light = mountLight(scene, gl, P, { sun: DAY.sun, strength: DAY.strength, fill: DAY.fill,
    warm: DAY.warm, soft: DAY.soft, map: 4096, skyCol: DAY.skyCol, groundCol: DAY.groundCol });
  paintedSky(scene, P, light.sunDir, { halo: DAY.halo });
  fog(scene, P, DAY.fog[0], DAY.fog[1]);
  return { light, sunDir: light.sunDir };
};
