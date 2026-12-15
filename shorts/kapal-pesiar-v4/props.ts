// Kapal Pesiar v4 · PROPS — perabot dek + barang di tangan, semua dari angka layout.ts.
// Barang tangan mengikuti target tangan acting.ts yang sama dengan checks/arms,
// jadi barang tidak pernah lepas dari tangan atau menembus badan.
import * as THREE from "three";
import { ramp } from "../../kit/character/motion";
import { MAT, box, cyl, sph } from "./ship";
import { TABLE, CAFE, SIDE_TABLE, LOUNGE_A, LOUNGE_B, UMBRELLA, POOL, FG_PLANTER, FG_LAMP,
  PLANTERS, DECK_LAMPS, BEATS, plateWAt, plateMAt, cupAt, glassAt, D_SCALE, type V3m } from "./layout";
import { eaterWPose, eaterMPose, loungerMPose, readerWPose, waiterPose, railWPose,
  balcKidPose, upperMPose } from "./acting";

const chair = (g: THREE.Group, at: V3m, ry: number, mat: THREE.Material) => {
  const c = new THREE.Group(); c.position.set(at[0], 0, at[2]); c.rotation.y = ry; g.add(c);
  box(c, mat, [0.52, 0.07, 0.5], [0, 0.46, 0]);
  box(c, mat, [0.52, 0.62, 0.07], [0, 0.82, -0.26]);
  for (const dx of [-0.22, 0.22]) for (const dz of [-0.2, 0.2])
    cyl(c, MAT.woodDark, 0.03, 0.03, 0.46, [dx, 0.23, dz]);
};
const roundTable = (g: THREE.Group, at: V3m, topY: number, r: number) => {
  cyl(g, MAT.white, r, r, 0.06, [at[0], topY - 0.03, at[2]], [0, 0, 0], 28);
  cyl(g, MAT.metal, 0.05, 0.05, topY - 0.06, [at[0], (topY - 0.06) / 2, at[2]]);
  cyl(g, MAT.metal, 0.3, 0.34, 0.05, [at[0], 0.025, at[2]], [0, 0, 0], 24);
};
const plate = (g: THREE.Group, at: V3m, food: string) => {
  cyl(g, MAT.white, 0.17, 0.12, 0.035, at, [0, 0, 0], 24);
  sph(g, new THREE.MeshStandardMaterial({ color: food, roughness: 0.7 }), 0.11,
    [at[0], at[1] + 0.045, at[2]], [1, 0.45, 1]);
};
const planter = (g: THREE.Group, at: V3m, s = 1) => {
  cyl(g, MAT.coral, 0.34 * s, 0.26 * s, 0.5 * s, [at[0], 0.25 * s, at[2]], [0, 0, 0], 18);
  cyl(g, MAT.woodDark, 0.045 * s, 0.06 * s, 0.7 * s, [at[0], 0.8 * s, at[2]]);
  sph(g, MAT.leaf, 0.52 * s, [at[0], 1.45 * s, at[2]], [1, 0.85, 1]);
  sph(g, MAT.leaf2, 0.38 * s, [at[0] + 0.3 * s, 1.25 * s, at[2] + 0.15 * s]);
  sph(g, MAT.leaf2, 0.34 * s, [at[0] - 0.32 * s, 1.3 * s, at[2] - 0.1 * s]);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05;
    sph(g, i % 2 ? MAT.pink : MAT.yellow, 0.07 * s,
      [at[0] + Math.cos(a) * 0.45 * s, 1.45 * s + Math.sin(i * 2.3) * 0.2 * s, at[2] + Math.sin(a) * 0.45 * s]);
  }
};
const lamp = (g: THREE.Group, at: V3m, h = 2.6) => {
  cyl(g, MAT.navy, 0.04, 0.06, h, [at[0], h / 2, at[2]]);
  sph(g, MAT.cream, 0.17, [at[0], h + 0.14, at[2]]); // bola lampu siang: tidak menyala, tanpa glow
  cyl(g, MAT.navy, 0.2, 0.24, 0.1, [at[0], h + 0.34, at[2]], [0, 0, 0], 18);
};
const lounger = (g: THREE.Group, at: V3m, mat: THREE.Material) => {
  const c = new THREE.Group(); c.position.set(at[0], 0, at[2]); g.add(c);
  box(c, MAT.woodDark, [0.78, 0.09, 1.55], [0, 0.36, 0.32]);                    // alas kaki
  const back = box(c, mat, [0.74, 0.09, 1.05], [0, 0.68, -0.62]); back.rotation.x = -0.62; // sandaran
  box(c, mat, [0.7, 0.07, 1.45], [0, 0.44, 0.32]);                              // bantalan
  for (const dx of [-0.34, 0.34]) for (const dz of [-0.25, 0.95])
    cyl(c, MAT.woodDark, 0.035, 0.035, 0.36, [dx, 0.18, dz]);
  box(c, MAT.white, [0.44, 0.12, 0.3], [0, 0.92, -0.88]);                       // bantal kepala
};

export function buildProps(): THREE.Group {
  const g = new THREE.Group();
  // meja makan utama + kursi + hidangan
  roundTable(g, TABLE.at, TABLE.topY, TABLE.r);
  chair(g, [2.45, 0, 2.62], 0.65 + Math.PI, MAT.teal);
  chair(g, [3.95, 0, 1.72], -0.55 + Math.PI, MAT.coral);
  plate(g, plateWAt(), "#f2b92e"); plate(g, plateMAt(), "#e85d4a");
  cyl(g, MAT.white, 0.07, 0.055, 0.11, cupAt(), [0, 0, 0], 16);
  sph(g, MAT.green, 0.16, [3.28, TABLE.topY + 0.1, 1.85], [1, 0.7, 1]); // salad tengah
  cyl(g, MAT.glass, 0.045, 0.06, 0.3, [3.05, TABLE.topY + 0.15, 2.32], [0, 0, 0], 14); // botol
  // bangku santai + meja kecil + payung
  lounger(g, LOUNGE_A.at, MAT.yellow); lounger(g, LOUNGE_B.at, MAT.pink);
  roundTable(g, SIDE_TABLE.at, SIDE_TABLE.topY, SIDE_TABLE.r);
  cyl(g, MAT.woodDark, 0.04, 0.05, UMBRELLA.topY, [UMBRELLA.at[0], UMBRELLA.topY / 2, UMBRELLA.at[2]]);
  const umb = cyl(g, MAT.coral, 0.06, UMBRELLA.r, 0.42, [UMBRELLA.at[0], UMBRELLA.topY, UMBRELLA.at[2]], [0, 0, 0], 12);
  umb.rotation.z = 0.1;
  cyl(g, MAT.white, 0.05, UMBRELLA.r * 0.55, 0.3, [UMBRELLA.at[0] + 0.05, UMBRELLA.topY + 0.16, UMBRELLA.at[2]], [0, 0, 0], 12);
  // kolam foreground + tangga + bola pantai
  box(g, MAT.white, [POOL.w, POOL.rimY, POOL.d], [POOL.at[0], POOL.rimY / 2, POOL.at[2]]);
  const water = box(g, new THREE.MeshStandardMaterial({ color: "#35c4dc", roughness: 0.15 }),
    [POOL.w - 0.35, 0.06, POOL.d - 0.35], [POOL.at[0], POOL.rimY - 0.02, POOL.at[2]]);
  water.castShadow = false;
  sph(g, MAT.coral, 0.24, [POOL.at[0] + 0.7, POOL.rimY + 0.12, POOL.at[2] - 0.3]);
  sph(g, MAT.white, 0.24, [POOL.at[0] + 0.7, POOL.rimY + 0.12, POOL.at[2] - 0.3], [1.02, 0.45, 1.02]);
  for (let i = 0; i < 3; i++) cyl(g, MAT.metal, 0.025, 0.025, 0.55, [POOL.at[0] - POOL.w / 2 + 0.25, POOL.rimY + 0.28, POOL.at[2] - 0.3 + i * 0.3], [0, 0, Math.PI / 2]);
  // kafe belakang
  roundTable(g, CAFE.at, CAFE.topY, CAFE.r);
  chair(g, [4.05, 0, -2.98], -0.45 + Math.PI, MAT.green);
  chair(g, [5.35, 0, -3.68], 0.5 + Math.PI, MAT.yellow);
  plate(g, [4.5, CAFE.topY + 0.03, -3.15], "#7a4a9e");
  // tanaman, lampu, foreground terpotong
  for (const p of PLANTERS) planter(g, p);
  planter(g, FG_PLANTER, 1.5);
  for (const p of DECK_LAMPS) lamp(g, p);
  lamp(g, FG_LAMP, 3.1);
  // tumpukan handuk + peti di dekat kolam
  box(g, MAT.teal, [0.62, 0.16, 0.45], [-2.5, 0.08, 4.6]);
  box(g, MAT.white, [0.58, 0.15, 0.42], [-2.5, 0.24, 4.6]);
  box(g, MAT.pink, [0.54, 0.15, 0.4], [-2.5, 0.39, 4.6]);
  return g;
}

/** barang di tangan pada frame F (mengikuti target tangan yang sama dengan checks) */
export function buildHandProps(F: number): THREE.Group {
  const g = new THREE.Group();
  const m = (d: [number, number, number]): V3m => [d[0] * D_SCALE, d[1] * D_SCALE, d[2] * D_SCALE];
  // sendok di tangan kiri perempuan makan
  const spoonHand = m(eaterWPose(F).handL);
  cyl(g, MAT.metal, 0.012, 0.012, 0.2, [spoonHand[0], spoonHand[1] + 0.05, spoonHand[2] + 0.05], [0.9, 0, 0.3], 8);
  sph(g, MAT.metal, 0.045, [spoonHand[0], spoonHand[1] + 0.13, spoonHand[2] + 0.12], [1, 0.4, 1.4]);
  // cangkir toast pria makan
  const cupHand = m(eaterMPose(F).handR);
  cyl(g, MAT.white, 0.07, 0.055, 0.11, [cupHand[0], cupHand[1] + 0.05, cupHand[2]], [0, 0, 0], 16);
  // gelas pria santai: di meja sebelum diraih, lalu ikut tangan
  const reach = ramp(F, BEATS.glassReach[0], BEATS.glassReach[1]) * (1 - ramp(F, 182, 202));
  const glassHand = m(loungerMPose(F).handR), glassHome = glassAt();
  const gp: V3m = reach > 0.02 ? [glassHand[0], glassHand[1] + 0.02, glassHand[2]] : glassHome;
  cyl(g, MAT.glass, 0.055, 0.045, 0.17, gp, [0, 0, 0], 16);
  cyl(g, new THREE.MeshStandardMaterial({ color: "#f2762e", roughness: 0.3 }), 0.05, 0.042, 0.12,
    [gp[0], gp[1] - 0.015, gp[2]], [0, 0, 0], 16);
  cyl(g, MAT.coral, 0.012, 0.012, 0.22, [gp[0] + 0.03, gp[1] + 0.12, gp[2]], [0, 0, -0.35], 8); // sedotan
  // buku perempuan baca di antara dua tangan
  const rp = readerWPose(F), bh = m([(rp.handL[0] + rp.handR[0]) / 2, (rp.handL[1] + rp.handR[1]) / 2, (rp.handL[2] + rp.handR[2]) / 2]);
  const book = box(g, MAT.navy, [0.42, 0.05, 0.3], [bh[0], bh[1] + 0.03, bh[2]]);
  book.rotation.x = -0.5;
  const pages = box(g, MAT.white, [0.38, 0.055, 0.26], [bh[0], bh[1] + 0.045, bh[2]]);
  pages.rotation.x = -0.5;
  // nampan pelayan di tangan kiri + dua gelas
  const trayHand = m(waiterPose(F).handL);
  cyl(g, MAT.metal, 0.3, 0.3, 0.03, [trayHand[0], trayHand[1] + 0.06, trayHand[2]], [0, 0, 0], 24);
  cyl(g, MAT.glass, 0.05, 0.04, 0.15, [trayHand[0] - 0.12, trayHand[1] + 0.15, trayHand[2]], [0, 0, 0], 14);
  cyl(g, MAT.glass, 0.05, 0.04, 0.15, [trayHand[0] + 0.13, trayHand[1] + 0.15, trayHand[2] + 0.06], [0, 0, 0], 14);
  // minuman perempuan pagar
  const railHand = m(railWPose(F).handR);
  cyl(g, MAT.glass, 0.055, 0.045, 0.17, [railHand[0], railHand[1] + 0.03, railHand[2]], [0, 0, 0], 16);
  cyl(g, new THREE.MeshStandardMaterial({ color: "#e83e8c", roughness: 0.3 }), 0.05, 0.042, 0.12,
    [railHand[0], railHand[1] + 0.015, railHand[2]], [0, 0, 0], 16);
  // es krim anak balkon
  const iceHand = m(balcKidPose(F).handR);
  cyl(g, new THREE.MeshStandardMaterial({ color: "#c98a4b", roughness: 0.8 }), 0.015, 0.055, 0.16,
    [iceHand[0], iceHand[1] + 0.08, iceHand[2]], [Math.PI, 0, 0], 14);
  sph(g, MAT.pink, 0.085, [iceHand[0], iceHand[1] + 0.2, iceHand[2]]);
  sph(g, MAT.white, 0.06, [iceHand[0], iceHand[1] + 0.29, iceHand[2]]);
  // kopi pria balkon atas
  const coffeeHand = m(upperMPose(F).handR);
  cyl(g, MAT.white, 0.065, 0.05, 0.1, [coffeeHand[0], coffeeHand[1] + 0.04, coffeeHand[2]], [0, 0, 0], 16);
  return g;
}
