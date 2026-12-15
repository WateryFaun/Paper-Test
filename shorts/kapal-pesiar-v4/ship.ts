// Kapal Pesiar v4 · SHIP — badan kapal dari angka layout.ts, material painted kit.
// Dek kayu, pagar, bangunan kabin 2 tingkat balkon kaca, cerobong, tiang+bunting,
// awning kafe, pelampung. Semua castShadow/receiveShadow: bayangan kontak terbaca.
import * as THREE from "three";
import { paintedWood, paintedMetal, flatPaint } from "../../kit/painted_wood";
import { DECK, BALCONY, FUNNEL, MAST, AWNING, LIFE_RINGS, SEA_Y, type V3m } from "./layout";

export const MAT = {
  deck: paintedWood({ base: "#dfb47c", metres: 1.4, box: false, width: 0.14, len: 0, nails: false, grain: 1.1, edge: 0.25 }),
  woodDark: paintedWood({ base: "#9a6a3e", metres: 0.7, box: false, width: 0.1, len: 0, nails: false, grain: 1.3, edge: 0.2 }),
  white: flatPaint("#fffaf0", 0.55), cream: flatPaint("#f2e4c8", 0.6),
  teal: flatPaint("#1f7a8c", 0.5), navy: flatPaint("#27409a", 0.5),
  coral: flatPaint("#e85d4a", 0.55), yellow: flatPaint("#f2b92e", 0.55),
  pink: flatPaint("#e83e8c", 0.55), green: flatPaint("#2e9e5b", 0.6),
  leaf: flatPaint("#2f8f4e", 0.75), leaf2: flatPaint("#57b368", 0.75),
  metal: paintedMetal("#8a94a4", { rough: 0.35, metal: 0.4 }),
  glass: new THREE.MeshStandardMaterial({ color: "#bfe6f2", roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.16 }),
  window: new THREE.MeshStandardMaterial({ color: "#2c5f7c", roughness: 0.2, metalness: 0.15 }),
  hull: flatPaint("#f4f1e8", 0.5), hullStripe: flatPaint("#d92b20", 0.5),
};
export const box = (g: THREE.Group, mat: THREE.Material, s: V3m, p: V3m, ry = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(s[0], s[1], s[2]), mat);
  m.position.set(p[0], p[1], p[2]); m.rotation.y = ry;
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
};
export const cyl = (g: THREE.Group, mat: THREE.Material, r0: number, r1: number, h: number, p: V3m,
  rot: V3m = [0, 0, 0], seg = 20) => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat);
  m.position.set(p[0], p[1], p[2]); m.rotation.set(rot[0], rot[1], rot[2]);
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
};
export const sph = (g: THREE.Group, mat: THREE.Material, r: number, p: V3m, s: V3m = [1, 1, 1]) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat);
  m.position.set(p[0], p[1], p[2]); m.scale.set(s[0], s[1], s[2]);
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
};

function railRun(g: THREE.Group, x: number, z0: number, z1: number, y = 0) {
  const len = Math.abs(z1 - z0), zc = (z0 + z1) / 2;
  cyl(g, MAT.woodDark, 0.045, 0.045, len, [x, y + DECK.railY, zc], [Math.PI / 2, 0, 0]);
  cyl(g, MAT.metal, 0.025, 0.025, len, [x, y + 0.55, zc], [Math.PI / 2, 0, 0]);
  for (let z = z0; z <= z1 + 0.01; z += 1.15) cyl(g, MAT.metal, 0.03, 0.03, DECK.railY, [x, y + DECK.railY / 2, z]);
}

export function buildShip(): { g: THREE.Group; flags: THREE.Mesh[] } {
  const g = new THREE.Group(), flags: THREE.Mesh[] = [];
  const W = DECK.x * 2, D = DECK.zFront - DECK.zBack, zc = (DECK.zFront + DECK.zBack) / 2;
  // dek kayu + tepi + lambung turun ke laut
  box(g, MAT.deck, [W, 0.18, D], [0, -0.09, zc]);
  box(g, MAT.teal, [W + 0.3, 0.22, D + 0.3], [0, -0.28, zc]);
  for (const sx of [-1, 1]) {
    const hull = box(g, MAT.hull, [0.5, 3.2, D + 6], [sx * (DECK.x + 0.1), SEA_Y + 1.4, zc - 1]);
    hull.rotation.z = sx * 0.1;
    box(g, MAT.hullStripe, [0.54, 0.5, D + 6], [sx * (DECK.x + 0.16), -0.75, zc - 1]);
    for (let i = 0; i < 9; i++) // jendela bulat lambung
      cyl(g, MAT.window, 0.17, 0.17, 0.06, [sx * (DECK.x + 0.38), -1.5, -5 + i * 1.5], [0, 0, Math.PI / 2]);
    railRun(g, sx * DECK.railX, DECK.zBack + 0.2, DECK.zFront - 0.2);
  }
  // pagar depan (foreground bawah frame)
  cyl(g, MAT.woodDark, 0.045, 0.045, W, [0, DECK.railY, DECK.zFront - 0.2], [0, 0, Math.PI / 2]);
  for (let x = -DECK.x; x <= DECK.x; x += 1.15) cyl(g, MAT.metal, 0.03, 0.03, DECK.railY, [x, DECK.railY / 2, DECK.zFront - 0.2]);

  // ---- bangunan kabin: badan + 2 tingkat balkon kaca + atap ----
  const cabD = 3.1, cabZ = BALCONY.backZ + 0.25 - cabD / 2; // muka dinding z=-5,65
  box(g, MAT.white, [13.4, 8.9, cabD], [0, 4.45, cabZ]);                 // badan utama
  box(g, MAT.cream, [13.8, 0.35, cabD + 0.5], [0, 9.05, cabZ]);          // atap
  box(g, MAT.teal, [13.8, 0.28, cabD + 0.5], [0, 8.82, cabZ]);
  for (const floorY of [BALCONY.floorY, BALCONY.floor2Y]) {
    box(g, MAT.deck, [13.2, 0.16, 1.7], [0, floorY - 0.08, BALCONY.frontZ - 0.8]); // lantai balkon
    box(g, MAT.white, [13.2, 0.22, 0.18], [0, floorY - 0.2, BALCONY.frontZ + 0.02]);
    // rel kaca balkon: panel kaca + rel atas kayu (titik genggam layout di rel ini)
    const glass = box(g, MAT.glass, [13.2, 0.68, 0.05], [0, floorY + 0.48, BALCONY.frontZ]);
    glass.castShadow = false;
    cyl(g, MAT.woodDark, 0.05, 0.05, 13.2, [0, floorY + BALCONY.railTop, BALCONY.frontZ], [0, 0, Math.PI / 2]);
    for (let x = -6.4; x <= 6.41; x += 1.6) cyl(g, MAT.metal, 0.028, 0.028, 1.0, [x, floorY + 0.5, BALCONY.frontZ]);
    // pintu kaca + jendela tiap kabin, pembatas antar balkon
    for (let i = 0; i < 6; i++) {
      const x = -5.5 + i * 2.2;
      box(g, MAT.window, [1.15, 2.15, 0.08], [x, floorY + 1.12, BALCONY.backZ + 0.31]);
      box(g, MAT.teal, [1.3, 0.1, 0.1], [x, floorY + 2.24, BALCONY.backZ + 0.31]);
      if (i < 5) box(g, MAT.cream, [0.09, 1.5, 1.55], [x + 1.1, floorY + 0.75, BALCONY.frontZ - 0.78]);
    }
  }
  // jendela lantai dasar kabin (di belakang dek terbuka)
  for (let i = 0; i < 7; i++) box(g, MAT.window, [1.3, 1.5, 0.08], [-5.7 + i * 1.9, 1.7, BALCONY.backZ + 0.31]);
  box(g, MAT.teal, [1.1, 2.3, 0.1], [0.1, 1.15, BALCONY.backZ + 0.31]); // pintu tengah

  // ---- cerobong besar di belakang atap ----
  cyl(g, MAT.white, FUNNEL.r, FUNNEL.r * 1.08, FUNNEL.h, [FUNNEL.at[0], FUNNEL.baseY + FUNNEL.h / 2, FUNNEL.at[2]], [0, 0, 0], 28);
  cyl(g, MAT.coral, FUNNEL.r * 1.01, FUNNEL.r * 1.01, 0.85, [FUNNEL.at[0], FUNNEL.baseY + FUNNEL.h - 0.45, FUNNEL.at[2]], [0, 0, 0], 28);
  cyl(g, flatPaint("#333a45", 0.6), FUNNEL.r * 0.92, FUNNEL.r * 0.92, 0.12, [FUNNEL.at[0], FUNNEL.baseY + FUNNEL.h + 0.02, FUNNEL.at[2]], [0, 0, 0], 28);
  cyl(g, MAT.white, 0.75, 0.85, 2.4, [3.4, 9.6, -9.6], [0, 0, 0], 22); // cerobong kecil
  cyl(g, MAT.navy, 0.76, 0.76, 0.5, [3.4, 10.55, -9.6], [0, 0, 0], 22);

  // ---- tiang + bunting warna-warni ke kabin ----
  cyl(g, MAT.woodDark, 0.06, 0.09, 6.4, [MAST[0], 3.2, MAST[2]]);
  sph(g, MAT.yellow, 0.14, [MAST[0], 6.5, MAST[2]]);
  const flagCols = [MAT.coral, MAT.yellow, MAT.teal, MAT.pink, MAT.green, MAT.navy];
  const bunt = (a: V3m, b: V3m, sag: number, n: number) => {
    for (let i = 0; i <= n; i++) {
      const t = i / n, p: V3m = [a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t - sag * Math.sin(t * Math.PI), a[2] + (b[2] - a[2]) * t];
      if (i < n) {
        const f = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 4), flagCols[i % flagCols.length]);
        f.position.set(p[0], p[1] - 0.12, p[2]); f.rotation.x = Math.PI; f.castShadow = true;
        g.add(f); flags.push(f);
      }
    }
  };
  bunt([MAST[0], 6.3, MAST[2]], [6.4, 8.9, BALCONY.frontZ], 0.4, 10);
  bunt([MAST[0], 6.3, MAST[2]], [DECK.railX, 1.2, 4.6], 0.5, 12);
  bunt([-6.2, 3.4, -4.2], [-6.4, 8.9, BALCONY.frontZ], 0.4, 12);
  cyl(g, MAT.woodDark, 0.05, 0.08, 3.4, [-6.2, 1.7, -4.2]);

  // ---- awning kafe bergaris ----
  for (let i = 0; i < 7; i++)
    box(g, i % 2 ? MAT.white : MAT.coral, [AWNING.w / 7, 0.07, AWNING.d],
      [AWNING.at[0] - AWNING.w / 2 + (i + 0.5) * (AWNING.w / 7), AWNING.at[1], AWNING.at[2]]);
  for (const dx of [-1.55, 1.55]) cyl(g, MAT.metal, 0.035, 0.035, AWNING.at[1], [AWNING.at[0] + dx, AWNING.at[1] / 2, AWNING.at[2] + 0.85]);

  // ---- pelampung di pagar ----
  for (const p of LIFE_RINGS) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.11, 12, 28), MAT.white);
    ring.position.set(p[0], p[1], p[2]); ring.rotation.y = Math.PI / 2;
    ring.castShadow = true; g.add(ring);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      box(g, MAT.coral, [0.1, 0.24, 0.24], [p[0], p[1] + Math.sin(a) * 0.34, p[2] + Math.cos(a) * 0.34]);
    }
  }
  // tangga samping ke balkon (kiri)
  for (let i = 0; i < 10; i++)
    box(g, MAT.woodDark, [0.95, 0.09, 0.34], [-6.15, 0.3 + i * 0.3, -1.2 - i * 0.33]);
  return { g, flags };
}
