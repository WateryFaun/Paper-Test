// Kapal Pesiar Santai · world: THE WORLD: laut + cahaya golden Version Six + kapal pesiar + props dek.
//   const W = mountWorld(scene, gl); await W.load();
//   tiap frame: W.float(F); kamera di ruang dek; const e = W.update(F, cam); W.siteLight(W.chars, e);
// W.chars grup di lantai dek skala D_SCALE: karakter (D) pitch/roll bersama kapal.
import * as THREE from "three";
import { staticFile } from "remotion";
import { Sea } from "../../kit/sea";
import { inkOutline, INK } from "../../kit/ink";
import { texBase, texturesReady } from "../../kit/materials";
import { applySiteLight, type Lamp } from "../../kit/character/paint";
import { ramp, mix3, stepWalk } from "../../kit/character/motion";
import { mountLights, skyUrls, type Lights } from "./lights";
import { buildCruiseShip } from "./ship";
import { tableSet, lounger, sideTable, drinkGlass, spoon, tray, book, umbrella, pool, deckLamp } from "./props";
import { BEATS, D_SCALE, LOUNGER, LOUNGER2, LAMP_L, LAMP_R, glassAt, plateAt, bookAt } from "./layout";
import { WAITER_WALK } from "./acting";

export type World = ReturnType<typeof mountWorld>;

export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/"));
  gl.toneMapping = THREE.NeutralToneMapping;
  gl.toneMappingExposure = 1.0; gl.localClippingEnabled = true;
  const root = new THREE.Group(), L: Lights = mountLights(scene, gl), sea = new Sea(root);
  const ship = new THREE.Group(); root.add(ship);
  ship.add(buildCruiseShip());
  // props dek dari angka layout yang sama
  ship.add(tableSet());
  const table2 = tableSet(); table2.position.set(7.05, 0, -5.35); ship.add(table2);
  ship.add(lounger(LOUNGER.at, "#2fb9d8"));
  ship.add(lounger(LOUNGER2.at, "#e85d4a"));
  ship.add(sideTable(), umbrella(), pool(), deckLamp(LAMP_L), deckLamp(LAMP_R));
  const bk = book(); const bp = bookAt(); bk.position.set(bp[0], bp[1], bp[2]); ship.add(bk);
  // prop bergerak mengikuti tangan (titik dari layout, gerak sama dengan acting)
  const glass = drinkGlass(), sp = spoon(), tr = tray();
  ship.add(glass, sp, tr);
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = true; });
  inkOutline(ship, { width: 0.018, min: 3.2, max: 9 });
  scene.add(root);
  const chars = new THREE.Group(); chars.scale.setScalar(D_SCALE); ship.add(chars);

  return { root, L, sea, ship, chars,
    load: async () => { await L.load(skyUrls(staticFile)); await texturesReady(); },
    /** kapal mengapung halus di ombak; kamera dipasang di ruang dek sesudah ini */
    float: (F: number) => {
      const t = 3 + F / 30;
      ship.position.y = 0.42 + 0.05 * Math.sin(t * 0.9);
      ship.rotation.set(0.006 * Math.sin(t * 0.7 + 1), 0, 0.008 * Math.sin(t * 0.55), "YXZ");
      root.updateMatrixWorld(true);
    },
    update: (F: number, cam: THREE.PerspectiveCamera) => {
      const t = 3 + F / 30, e = L.blend("afternoon", "afternoon", 0);
      L.light.fit(cam, 30, 16); scene.userData.camera = cam;
      sea.foam = [{ a: [-8, -14], b: [8, -14], r: 3 }, { a: [-9, 6], b: [-9, -12], r: 2 }, { a: [9, 6], b: [9, -12], r: 2 }];
      sea.update(t, cam, { ...e.sea, sun: e.sun, sunCol: e.sunCol });
      INK.color.set("#24120a");
      // gelas: meja kecil -> mulut pria santai -> meja lagi
      const lift = ramp(F, BEATS.glassLift[0], BEATS.glassLift[1]) * (1 - ramp(F, BEATS.glassDown[0], BEATS.glassDown[1]));
      const gp = mix3(glassAt(), [-3.98, 1.22, -1.62], lift);
      glass.position.set(gp[0], gp[1], gp[2]); glass.rotation.z = -0.5 * lift;
      // sendok: piring -> mulut perempuan makan
      const spk = ramp(F, BEATS.eatSpoon[0], BEATS.eatSpoon[1]) * (1 - ramp(F, 66, 88));
      const spp = mix3(plateAt(), [-4.72, 1.24, 2.16], spk);
      sp.position.set(spp[0], spp[1] + 0.05, spp[2]);
      // nampan mengikuti tangan kiri pelayan
      const w = stepWalk(WAITER_WALK, F);
      tr.position.set(w.hips[0] * D_SCALE - 0.38, w.hips[1] * D_SCALE + 0.52, w.hips[2] * D_SCALE + 0.34);
      return { ...e, night: 0 };
    },
    siteLight: (group: THREE.Object3D, e: { character: { color: string; ambient: string }; night: number }) => {
      const lamps: Lamp[] = [];
      applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, lamps });
    },
  };
};
