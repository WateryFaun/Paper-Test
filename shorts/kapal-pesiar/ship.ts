// Kapal Pesiar Santai · HERO kapal: bangunan kabin balkon skin parametrik + corong lathe.
// Bukan tumpukan balok: muka bangunan melengkung dari fungsi profil, balkon mengikuti lengkungnya.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedMetal, flatPaint } from "../../kit/painted_wood";
import { worldMat } from "../../kit/light";
import { BALCONY, FUNNEL, RAIL_X, RAIL_Y } from "./layout";

const WHITE = flatPaint("#f7f3ea", 0.5), CREAM = flatPaint("#efe4d0", 0.6);
const TEAL = flatPaint("#1f7a8c", 0.55), CORAL = flatPaint("#e85d4a", 0.55), NAVY = flatPaint("#27409a", 0.55);
const METAL = paintedMetal("#8a94a4", { rough: 0.35, metal: 0.4 });
const GLASS = worldMat("#a9d9ec", { shine: 0.85 });
const DECKWOOD = paintedWood({ base: "#cfa06a", metres: 1.4, box: false, width: 0.14, len: 0, nails: false, grain: 1.1, edge: 0.25 });

/** lengkung muka bangunan: z muka sebagai fungsi x (menonjol di tengah) */
const frontZ = (x: number) => BALCONY.frontZ - 0.9 + 0.55 * Math.cos((x / 8.5) * Math.PI / 2) ** 2;

/** skin parametrik muka bangunan kabin dari y0 ke y1, mengikuti frontZ */
function cabinSkin(y0: number, y1: number, mat: THREE.Material): THREE.Mesh {
  const NX = 40, NY = 6, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
    const x = -8.5 + (i / NX) * 17, y = y0 + (j / NY) * (y1 - y0);
    pos.push(x, y, frontZ(x) - 0.25 * ((y - y0) / (y1 - y0)) ** 2);
    uv.push(i / NX * 8, j / NY);
  }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true;
  (mat as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  return m;
}

/** corong kapal lathe profil parametrik, garis teal */
function funnel(): THREE.Group {
  const prof: THREE.Vector2[] = [];
  const pts: [number, number][] = [[1.5, 0], [1.55, 0.5], [1.42, 1.6], [1.3, 2.6], [1.34, 3.1], [1.42, 3.4]];
  for (const p of pts) prof.push(new THREE.Vector2(p[0], p[1]));
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 36), CORAL);
  body.castShadow = true; body.receiveShadow = true; g.add(body);
  const B = new Builder();
  B.cyl(1.44, 0.5, TEAL, 0, 2.85, 0, [0, 0, 0], 36);
  B.cyl(1.36, 0.16, flatPaint("#2b2f3a", 0.7), 0, 3.42, 0, [0, 0, 0], 36);
  g.add(B.done());
  g.position.set(FUNNEL.at[0], FUNNEL.at[1] - FUNNEL.h / 2, FUNNEL.at[2]);
  g.rotation.x = -0.06;
  return g;
}

export function buildCruiseShip(): THREE.Group {
  const root = new THREE.Group(), B = new Builder();
  // lantai dek kayu + tepi dek putih melengkung ke lambung
  B.box(14.6, 0.18, 17.5, DECKWOOD, 0, -0.09, -1.2, 0.04);
  B.box(15.4, 0.5, 18.4, WHITE, 0, -0.42, -1.2, 0.12);
  B.box(15.8, 1.6, 18.8, NAVY, 0, -1.45, -1.2, 0.2);
  // pagar dek kedua sisi: rel atas + tiang + kaca bawah
  for (const sx of [-RAIL_X, RAIL_X]) {
    B.cyl(0.045, 15.5, WOODRAIL(), sx, RAIL_Y, -1.4, [Math.PI / 2, 0, 0], 10);
    B.box(0.04, 0.62, 15.5, GLASS, sx, 0.62, -1.4, 0.01);
    for (let i = 0; i <= 10; i++) B.cyl(0.03, RAIL_Y, METAL, sx, RAIL_Y / 2, -8.6 + i * 1.45, [0, 0, 0], 8);
  }
  // tingkat balkon: lantai menjorok, rel kaca + rel atas kayu, pembatas antar balkon, pintu kaca
  for (const fy of [BALCONY.floorY, BALCONY.floor2Y]) {
    B.box(15.6, 0.22, 2.1, WHITE, 0, fy - 0.11, BALCONY.frontZ - 0.55, 0.05);
    B.box(15.6, 0.42, 0.05, GLASS, 0, fy + 0.34, BALCONY.frontZ + 0.42, 0.01);
    B.cyl(0.05, 15.6, WOODRAIL(), 0, fy + 1.02, BALCONY.frontZ + 0.42, [0, 0, Math.PI / 2], 10);
    for (let i = 0; i <= 8; i++) {
      const x = -7.2 + i * 1.8;
      B.box(0.07, 1.05, 1.5, CREAM, x, fy + 0.52, BALCONY.frontZ - 0.35, 0.02);
      if (i < 8) {
        const cx = x + 0.9;
        B.box(1.15, 2.15, 0.08, GLASS, cx, fy + 1.12, frontZ(cx) + 0.62, 0.02);
        B.box(1.3, 0.1, 0.12, TEAL, cx, fy + 2.26, frontZ(cx) + 0.62, 0.02);
      }
    }
  }
  // atap bangunan + tiang radar
  B.box(15.2, 0.3, 4.6, TEAL, 0, BALCONY.floor2Y + 2.75, BALCONY.frontZ - 1.5, 0.08);
  B.cyl(0.09, 2.6, METAL, -4.6, BALCONY.floor2Y + 4.1, BALCONY.frontZ - 1.8, [0, 0, 0], 10);
  B.box(1.5, 0.12, 0.3, WHITE, -4.6, BALCONY.floor2Y + 5.2, BALCONY.frontZ - 1.8, 0.04);
  B.ball(0.42, WHITE, 4.8, BALCONY.floor2Y + 3.5, BALCONY.frontZ - 1.8);
  // sekoci oranye di sisi bangunan tingkat balkon bawah
  for (const sx of [-6.9, 6.9]) {
    B.ball(0.62, flatPaint("#f2762e", 0.55), sx, BALCONY.floorY + 0.75, BALCONY.frontZ + 0.9, [0.85, 0.72, 2.6]);
    B.box(0.9, 0.22, 2.6, WHITE, sx, BALCONY.floorY + 1.12, BALCONY.frontZ + 0.9, 0.06);
  }
  // jendela bulat tingkat dek bawah di muka bangunan
  for (let i = 0; i < 9; i++) {
    const x = -6.4 + i * 1.6;
    B.cyl(0.3, 0.08, GLASS, x, 1.85, frontZ(x) + 0.68, [Math.PI / 2, 0, 0], 20);
    B.put(new THREE.TorusGeometry(0.3, 0.035, 8, 24), TEAL, [x, 1.85, frontZ(x) + 0.72]);
  }
  root.add(B.done());
  root.add(cabinSkin(0, BALCONY.floorY, CREAM));
  root.add(cabinSkin(BALCONY.floorY, BALCONY.floor2Y, WHITE));
  root.add(cabinSkin(BALCONY.floor2Y, BALCONY.floor2Y + 2.6, CREAM));
  root.add(funnel());
  return root;
}
const WOODRAIL = () => paintedWood({ base: "#9a6a3e", metres: 0.7, box: false, width: 0.1, len: 0, nails: false, grain: 1.3, edge: 0.2 });
