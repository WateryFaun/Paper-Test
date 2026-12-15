// Kapal Pesiar Santai · props dek: meja makan, bangku santai, payung, kolam, lampu.
// Material painted kit; bentuk dari angka layout.ts yang sama dengan checks/trace.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedMetal, flatPaint } from "../../kit/painted_wood";
import { worldMat } from "../../kit/light";
import { TABLE, plateAt, plate2At, LOUNGER, LOUNGER2, SIDE_TABLE, UMBRELLA, POOL, LAMP_L, LAMP_R, type V3m } from "./layout";

const WHITE = flatPaint("#f7f3ea", 0.55), TEAL = flatPaint("#1f7a8c", 0.6), CORAL = flatPaint("#e85d4a", 0.6);
const WOOD = paintedWood({ base: "#c49a62", metres: 0.8, box: false, width: 0.12, len: 0, nails: false, grain: 1.2, edge: 0.2 });
const METAL = paintedMetal("#8a94a4", { rough: 0.35, metal: 0.4 });
const GLASS = worldMat("#bfe6f2", { shine: 0.7 });

const group = (b: Builder) => b.done();

/** meja makan bundar + dua kursi + piring berisi makanan + gelas */
export function tableSet(): THREE.Group {
  const B = new Builder(), [x, , z] = TABLE.at;
  B.cyl(TABLE.r, 0.05, WHITE, x, TABLE.topY - 0.025, z, [0, 0, 0], 28);
  B.cyl(0.05, TABLE.topY, METAL, x, TABLE.topY / 2, z, [0, 0, 0], 12);
  B.cyl(0.3, 0.04, METAL, x, 0.02, z, [0, 0, 0], 20);
  for (const p of [plateAt(), plate2At()]) {
    B.cyl(0.16, 0.025, WHITE, p[0], p[1] - 0.012, p[2], [0, 0, 0], 20);
    B.ball(0.1, flatPaint("#e8a13a", 0.7), p[0], p[1] + 0.015, p[2], [1, 0.35, 1]);
    B.ball(0.055, flatPaint("#5da653", 0.7), p[0] + 0.07, p[1] + 0.03, p[2] + 0.04, [1, 0.5, 1]);
  }
  B.cyl(0.04, 0.14, GLASS, x + 0.05, TABLE.topY + 0.07, z + 0.3, [0, 0, 0], 12);
  B.cyl(0.035, 0.1, flatPaint("#f2762e", 0.4), x + 0.05, TABLE.topY + 0.05, z + 0.3, [0, 0, 0], 12);
  for (const c of [[-2.3, 1.62, 0.5], [-1.0, 0.88, -2.6]] as [number, number, number][]) {
    B.at([c[0], 0, c[1]], [0, c[2], 0], 1, () => {
      B.box(0.52, 0.06, 0.5, TEAL, 0, 0.46, 0, 0.02);
      B.box(0.52, 0.62, 0.06, TEAL, 0, 0.8, -0.24, 0.02);
      for (const sx of [-0.22, 0.22]) for (const sz of [-0.2, 0.2]) B.cyl(0.025, 0.46, METAL, sx, 0.23, sz, [0, 0, 0], 8);
    });
  }
  return group(B);
}

/** bangku santai miring: dudukan panjang, sandaran naik, bantal warna */
export function lounger(at: V3m, cushion: string): THREE.Group {
  const B = new Builder(), [x, , z] = at;
  const C = flatPaint(cushion, 0.75);
  B.box(0.66, 0.09, 1.25, C, x, 0.4, z + 0.42, 0.03, [0.1, 0, 0]);
  B.box(0.66, 0.09, 0.95, C, x, 0.72, z - 0.42, 0.03, [-0.72, 0, 0]);
  B.box(0.5, 0.14, 0.34, WHITE, x, 0.98, z - 0.62, 0.05, [-0.72, 0, 0]);
  for (const sx of [-0.28, 0.28]) {
    B.box(0.06, 0.06, 1.9, WOOD, x + sx, 0.32, z + 0.05, 0.02);
    B.cyl(0.03, 0.34, METAL, x + sx, 0.17, z + 0.85, [0, 0, 0], 8);
    B.cyl(0.03, 0.5, METAL, x + sx, 0.25, z - 0.7, [0.5, 0, 0], 8);
  }
  return group(B);
}

export function sideTable(): THREE.Group {
  const B = new Builder(), [x, , z] = SIDE_TABLE.at;
  B.cyl(0.3, 0.04, WHITE, x, SIDE_TABLE.topY - 0.02, z, [0, 0, 0], 20);
  B.cyl(0.04, SIDE_TABLE.topY, METAL, x, SIDE_TABLE.topY / 2, z, [0, 0, 0], 10);
  return group(B);
}

/** gelas minuman (bergerak mengikuti tangan pria santai, diatur world.update) */
export function drinkGlass(): THREE.Group {
  const B = new Builder();
  B.cyl(0.045, 0.16, GLASS, 0, 0, 0, [0, 0, 0], 14);
  B.cyl(0.04, 0.11, flatPaint("#f2762e", 0.35), 0, -0.015, 0, [0, 0, 0], 14);
  B.cyl(0.008, 0.22, CORAL, 0.03, 0.08, 0, [0, 0, -0.35], 6);
  B.ball(0.035, flatPaint("#ffd23e", 0.6), -0.045, 0.07, 0, [1, 0.4, 1]);
  return group(B);
}

/** sendok di tangan perempuan makan (bergerak, diatur world.update) */
export function spoon(): THREE.Group {
  const B = new Builder();
  B.cyl(0.012, 0.2, METAL, 0, 0, 0, [Math.PI / 2.4, 0, 0], 8);
  B.ball(0.035, METAL, 0, 0.07, 0.09, [1, 0.4, 1.4]);
  return group(B);
}

/** nampan pelayan dengan gelas (bergerak mengikuti pelayan) */
export function tray(): THREE.Group {
  const B = new Builder();
  B.cyl(0.3, 0.025, METAL, 0, 0, 0, [0, 0, 0], 22);
  B.cyl(0.04, 0.14, GLASS, -0.12, 0.08, 0.05, [0, 0, 0], 12);
  B.cyl(0.04, 0.14, GLASS, 0.1, 0.08, -0.08, [0, 0, 0], 12);
  B.ball(0.07, flatPaint("#e85d4a", 0.6), 0.12, 0.05, 0.12, [1, 0.7, 1]);
  return group(B);
}

/** buku di tangan perempuan membaca */
export function book(): THREE.Group {
  const B = new Builder();
  B.box(0.34, 0.035, 0.26, flatPaint("#27409a", 0.6), 0, 0, 0, 0.01, [-0.5, 0.15, 0]);
  B.box(0.31, 0.02, 0.23, WHITE, 0, 0.022, 0, 0.008, [-0.5, 0.15, 0]);
  return group(B);
}

/** payung dek bergaris koral-putih */
export function umbrella(): THREE.Group {
  const B = new Builder(), [x, , z] = UMBRELLA.at;
  B.cyl(0.035, UMBRELLA.topY, WOOD, x, UMBRELLA.topY / 2, z, [0, 0, 0], 10);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    B.put(new THREE.ConeGeometry(UMBRELLA.r, 0.42, 4, 1, true), i % 2 ? WHITE : CORAL,
      [x, UMBRELLA.topY, z], [0, a + Math.PI / 8, 0]);
  }
  B.ball(0.06, CORAL, x, UMBRELLA.topY + 0.26, z);
  return group(B);
}

/** kolam kecil dek dengan air biru dan tangga */
export function pool(): THREE.Group {
  const B = new Builder(), [x, , z] = POOL.at;
  B.box(POOL.w + 0.3, POOL.rimY, POOL.d + 0.3, WHITE, x, POOL.rimY / 2, z, 0.06);
  B.box(POOL.w, 0.06, POOL.d, worldMat("#2fb9d8", { shine: 0.85 }), x, POOL.rimY + 0.01, z, 0.03);
  for (let i = 0; i < 3; i++) B.cyl(0.02, 0.5, METAL, x - POOL.w / 2 + 0.15, POOL.rimY + 0.2, z - 0.3 + i * 0.3, [0, 0, 0.5], 8);
  B.ball(0.16, CORAL, x + 0.5, POOL.rimY + 0.1, z + 0.25);
  B.ball(0.13, flatPaint("#ffd23e", 0.6), x - 0.45, POOL.rimY + 0.08, z - 0.3);
  return group(B);
}

/** lampu dek foreground: tiang + bola lampu menyala (sumber cahaya, boleh mengkilap) */
export function deckLamp(at: V3m): THREE.Group {
  const B = new Builder();
  B.cyl(0.045, 2.5, METAL, at[0], 1.25, at[2], [0, 0, 0], 10);
  B.cyl(0.16, 0.08, METAL, at[0], 0.04, at[2], [0, 0, 0], 14);
  const g = group(B);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 14),
    new THREE.MeshStandardMaterial({ color: "#ffe2b0", emissive: new THREE.Color("#ffab4a"), emissiveIntensity: 1.6, roughness: 0.4 }));
  bulb.position.set(at[0], 2.62, at[2]); g.add(bulb);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.18, 16), TEAL);
  cap.position.set(at[0], 2.84, at[2]); cap.castShadow = true; g.add(cap);
  return g;
}
export { LOUNGER, LOUNGER2, LAMP_L, LAMP_R };
