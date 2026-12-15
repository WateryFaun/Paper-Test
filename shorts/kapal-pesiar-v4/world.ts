// Kapal Pesiar v4 · WORLD — laut kit + kapal + latar jauh, 5 lapis kedalaman:
// foreground terpotong (planter/lampu/kolam) -> dek+orang -> kabin balkon ->
// cerobong/tiang -> laut, pulau, perahu layar, camar, horizon.
//   const W = mountWorld(scene, gl); W.float(F); kamera di ruang dek; W.update(F, cam)
import * as THREE from "three";
import { Sea } from "../../kit/sea";
import { inkOutline, INK } from "../../kit/ink";
import { applySiteLight } from "../../kit/character/paint";
import { mountLights, DAY } from "./lights";
import { buildShip, MAT, box, cyl, sph } from "./ship";
import { buildProps, buildHandProps } from "./props";
import { D_SCALE, SEA_Y, ISLAND, SAILBOAT, type V3m } from "./layout";

export type World = ReturnType<typeof mountWorld>;

function island(): THREE.Group {
  const g = new THREE.Group(); g.position.set(ISLAND[0], SEA_Y, ISLAND[2]);
  sph(g, new THREE.MeshStandardMaterial({ color: "#3d8f5f", roughness: 0.9 }), 11, [0, -1.5, 0], [1.5, 0.42, 1]);
  sph(g, new THREE.MeshStandardMaterial({ color: "#57b368", roughness: 0.9 }), 7, [6, -0.5, 2], [1.3, 0.5, 1]);
  sph(g, new THREE.MeshStandardMaterial({ color: "#e8d9a8", roughness: 0.9 }), 11.5, [0, -2.6, 0], [1.55, 0.3, 1.05]);
  for (let i = 0; i < 7; i++) { // palem
    const x = -8 + i * 2.6, z = (i % 3) - 1;
    cyl(g, MAT.woodDark, 0.12, 0.18, 3.4, [x, 2.2, z], [0, 0, 0.18]);
    sph(g, MAT.leaf, 1.5, [x + 0.6, 4.1, z], [1.3, 0.4, 1.3]);
  }
  return g;
}
function sailboat(): THREE.Group {
  const g = new THREE.Group(); g.position.set(SAILBOAT[0], SEA_Y, SAILBOAT[2]); g.rotation.y = -0.7;
  box(g, MAT.coral, [4.6, 0.9, 1.3], [0, 0.45, 0]);
  cyl(g, MAT.woodDark, 0.07, 0.09, 5.6, [0, 3.4, 0]);
  const sail = (pts: [number, number][], mat: THREE.Material) => {
    const shape = new THREE.Shape(); shape.moveTo(pts[0][0], pts[0][1]);
    pts.slice(1).forEach((p) => shape.lineTo(p[0], p[1]));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shape),
      new THREE.MeshStandardMaterial({ color: (mat as THREE.MeshStandardMaterial).color, side: THREE.DoubleSide, roughness: 0.8 }));
    m.castShadow = true; g.add(m); return m;
  };
  sail([[0.15, 1.2], [0.15, 6.0], [2.5, 1.3]], MAT.white);
  sail([[-0.15, 1.2], [-0.15, 5.4], [-2.0, 1.3]], MAT.yellow);
  return g;
}
function gull(): THREE.Group {
  const g = new THREE.Group();
  const body = sph(g, MAT.white, 0.16, [0, 0, 0], [1.6, 0.8, 0.8]); body.castShadow = false;
  const wing = (s: number) => {
    const w = box(g, MAT.white, [0.85, 0.03, 0.3], [0, 0.05, s * 0.5]);
    w.castShadow = false; return w;
  };
  g.userData.wings = [wing(1), wing(-1)];
  return g;
}

export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  gl.toneMapping = THREE.NeutralToneMapping;
  gl.toneMappingExposure = 1.0; gl.localClippingEnabled = true;
  const L = mountLights(scene, gl);
  const root = new THREE.Group(); scene.add(root);
  const sea = new Sea(root); sea.roll = 0.35; sea.mesh.position.y = SEA_Y;
  const ship = buildShip();
  const deck = new THREE.Group(); deck.add(ship.g); deck.add(buildProps());
  root.add(deck);
  const boat = sailboat(); root.add(boat, island());
  const gulls = Array.from({ length: 7 }, (_, i) => {
    const gu = gull(); gu.userData.seed = i * 1.37; root.add(gu); return gu;
  });
  inkOutline(deck, { width: 0.016, min: 3, max: 6.5, filter: (mm) => !(mm.material as THREE.Material).transparent });
  INK.color.set("#2e1a10");
  const chars = new THREE.Group(); chars.scale.setScalar(D_SCALE); deck.add(chars);
  let handProps: THREE.Group | null = null;

  return {
    root, deck, chars, L,
    /** kapal mengapung pelan; panggil sebelum menempatkan kamera ruang dek */
    float: (F: number) => {
      const t = 3 + F / 30, f = sea.floatHull(0, 0, 0, 26, 14, t);
      deck.position.set(0, f.y * 0.35, 0);
      deck.rotation.set(f.rx * 0.5, 0, f.rz * 0.5, "YXZ");
      root.updateMatrixWorld(true);
    },
    update: (F: number, cam: THREE.PerspectiveCamera) => {
      const t = 3 + F / 30;
      L.light.fit(cam, 40, 14); scene.userData.camera = cam;
      sea.foam = [{ a: [-7.4, -8], b: [-7.4, 8], r: 1.6 }, { a: [7.4, -8], b: [7.4, 8], r: 1.6 }];
      sea.wakes = [{ c: [0, -6], dir: [0, 1], L: 15, B: 7.2, vel: 2.2 }];
      sea.update(t, cam, { ...DAY.sea, sun: L.sunDir, sunCol: DAY.warm });
      // bunting berkibar, perahu & camar hidup
      ship.flags.forEach((fl, i) => { fl.rotation.y = 0.5 * Math.sin(t * 3.1 + i * 0.9); });
      boat.position.y = SEA_Y + sea.height(SAILBOAT[0], SAILBOAT[2], t) * 0.8;
      boat.rotation.z = 0.05 * Math.sin(t * 0.9);
      boat.position.x = SAILBOAT[0] - (F / 30) * 0.55;
      gulls.forEach((gu, i) => {
        const s = gu.userData.seed as number, a = t * 0.16 + s;
        gu.position.set(Math.cos(a) * (13 + i * 1.6), 7.5 + Math.sin(t * 0.7 + s) * 1.1 + i * 0.35,
          -9 + Math.sin(a) * 9);
        gu.rotation.y = -a;
        const flap = 0.65 * Math.sin(t * 6.5 + s * 3);
        (gu.userData.wings as THREE.Mesh[]).forEach((w, k) => { w.rotation.x = (k ? -1 : 1) * flap; });
      });
      // barang tangan dibangun ulang per frame dari target tangan yang sama
      if (handProps) { deck.remove(handProps); handProps.traverse((o) => {
        const me = o as THREE.Mesh; if (me.isMesh) me.geometry.dispose(); }); }
      handProps = buildHandProps(F); deck.add(handProps);
      return DAY.character;
    },
    siteLight: (group: THREE.Object3D) => {
      applySiteLight(group, { color: DAY.character.color, ambient: DAY.character.ambient, lamps: [] });
    },
  };
};
export type { V3m };
