// Kapal Pesiar v4 · PROPS — perabot dek + barang di tangan, semua dari angka layout.ts.
// Barang tangan mengikuti target tangan acting.ts yang sama dengan checks/arms,
// jadi barang tidak pernah lepas dari tangan atau menembus badan.
import * as THREE from "three";
import { ramp } from "../../kit/character/motion";
import { MAT, box, cyl, sph } from "./ship";
import { flatPaint } from "../../kit/painted_wood";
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
  cyl(g, MAT.white, 0.2, 0.14, 0.04, at, [0, 0, 0], 24);
  const fm = new THREE.MeshStandardMaterial({ color: food, roughness: 0.7 });
  sph(g, fm, 0.13, [at[0], at[1] + 0.05, at[2]], [1, 0.5, 1]);            // gundukan pasta/nasi
  sph(g, fm, 0.09, [at[0] + 0.06, at[1] + 0.1, at[2] - 0.04], [1, 0.6, 1]);
  for (let i = 0; i < 5; i++) sph(g, MAT.coral, 0.032,                     // tomat ceri
    [at[0] + Math.cos(i * 1.7) * 0.09, at[1] + 0.11, at[2] + Math.sin(i * 1.7) * 0.09]);
  sph(g, MAT.leaf2, 0.05, [at[0] - 0.07, at[1] + 0.12, at[2] + 0.05], [1, 0.5, 1]);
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
  box(c, MAT.woodDark, [0.82, 0.09, 1.7], [0, 0.34, 0.38]);                     // alas kaki
  const back = box(c, mat, [0.78, 1.2, 0.1], [0, 0.82, -0.66]); back.rotation.x = -0.44; // sandaran rebah menyentuh punggung
  box(c, mat, [0.74, 0.08, 1.6], [0, 0.42, 0.38]);                              // bantalan
  box(c, MAT.white, [0.5, 0.07, 0.9], [0, 0.47, 0.75]);                         // handuk di bagian kaki
  for (let i = 0; i < 3; i++) box(c, MAT.teal, [0.5, 0.075, 0.13], [0, 0.472, 0.45 + i * 0.3]); // garis handuk
  for (let i = 0; i < 4; i++) box(c, MAT.white, [0.76, 0.085, 0.1], [0, 0.425, -0.1 + i * 0.42]); // garis bantalan bangku
  for (const dx of [-0.44, 0.44]) box(c, MAT.woodDark, [0.08, 0.07, 0.85], [dx, 0.62, 0.05]); // sandaran tangan
  for (const dx of [-0.36, 0.36]) for (const dz of [-0.3, 1.05])
    cyl(c, MAT.woodDark, 0.035, 0.035, 0.34, [dx, 0.17, dz]);
  const pil = box(c, MAT.white, [0.46, 0.32, 0.13], [0, 1.18, -0.88]); pil.rotation.x = -0.44; // bantal kepala
};

const contactShadow = (g: THREE.Group, at: V3m, r: number, sy = 1) => {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24),
    new THREE.MeshBasicMaterial({ color: "#3a2c4a", transparent: true, opacity: 0.28, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(at[0] - 0.22, 0.012, at[2] + 0.1); m.scale.set(1.25, sy, 1);
  m.receiveShadow = true; g.add(m);
};
export function buildProps(): THREE.Group {
  const g = new THREE.Group();
  // runner lorong tengah + bayangan kontak perabot (matahari kanan: bayangan ke kiri)
  box(g, flatPaint("#2e7f86", 0.8), [0.95, 0.02, 9.5], [0.55, 0.011, 0.6]); // runner lorong sempit
  for (const dx of [-0.42, 0.42]) box(g, MAT.cream, [0.09, 0.021, 9.5], [0.55 + dx, 0.012, 0.6]);
  contactShadow(g, TABLE.at, 0.95); contactShadow(g, LOUNGE_A.at, 0.85, 1.9);
  contactShadow(g, LOUNGE_B.at, 0.85, 1.9); contactShadow(g, CAFE.at, 0.85);
  contactShadow(g, [UMBRELLA.at[0] - 1.2, 0, UMBRELLA.at[2] + 0.4], 1.25); // bayangan kanopi payung
  // meja makan utama + kursi + hidangan
  roundTable(g, TABLE.at, TABLE.topY, TABLE.r);
  chair(g, [2.45, 0, 2.62], 0.65, MAT.teal);
  chair(g, [3.95, 0, 1.72], -0.55, MAT.coral);
  plate(g, plateWAt(), "#f2b92e"); plate(g, plateMAt(), "#e88a3a");
  cyl(g, MAT.teal, 0.17, 0.11, 0.1, [3.3, TABLE.topY + 0.05, 1.82], [0, 0, 0], 20); // mangkuk salad
  sph(g, MAT.leaf2, 0.13, [3.3, TABLE.topY + 0.12, 1.82], [1, 0.55, 1]);
  sph(g, MAT.coral, 0.045, [3.22, TABLE.topY + 0.17, 1.78]); sph(g, MAT.coral, 0.045, [3.39, TABLE.topY + 0.16, 1.88]);
  cyl(g, MAT.glass, 0.05, 0.065, 0.34, [3.02, TABLE.topY + 0.17, 2.38], [0, 0, 0], 14); // botol
  cyl(g, MAT.coral, 0.052, 0.052, 0.09, [3.02, TABLE.topY + 0.36, 2.38], [0, 0, 0], 14);
  // bangku santai + meja kecil + payung
  lounger(g, LOUNGE_A.at, MAT.yellow); lounger(g, LOUNGE_B.at, MAT.pink);
  roundTable(g, SIDE_TABLE.at, SIDE_TABLE.topY, SIDE_TABLE.r);
  cyl(g, MAT.woodDark, 0.045, 0.055, UMBRELLA.topY, [UMBRELLA.at[0], UMBRELLA.topY / 2, UMBRELLA.at[2]]);
  const arm = cyl(g, MAT.woodDark, 0.035, 0.035, 1.5, [UMBRELLA.at[0] - 0.62, UMBRELLA.topY + 0.08, UMBRELLA.at[2] + 0.12], [0, 0, Math.PI / 2 - 0.18]);
  const UC: V3m = [-3.15, UMBRELLA.topY + 0.28, -3.05]; // kanopi di atas dua bangku, tiang timur di luar frame balkon
  const umb = cyl(g, MAT.coral, 0.07, UMBRELLA.r, 0.46, UC, [0, 0, 0], 12);
  umb.rotation.z = 0.14;
  const umb2 = cyl(g, MAT.white, 0.06, UMBRELLA.r * 0.58, 0.34, [UC[0] + 0.1, UC[1] + 0.2, UC[2]], [0, 0, 0], 12);
  umb2.rotation.z = 0.14;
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
  chair(g, [4.05, 0, -2.98], -0.45, MAT.green);
  chair(g, [5.35, 0, -3.68], 0.5, MAT.yellow);
  plate(g, [4.5, CAFE.topY + 0.03, -3.15], "#7a4a9e");
  // tanaman, lampu, foreground terpotong
  for (const p of PLANTERS) planter(g, p);
  planter(g, FG_PLANTER, 1.1);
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
  // sendok BESAR di tangan kanan perempuan makan, ada makanan di ujungnya
  const spoonHand = m(eaterWPose(F).handR);
  const spoonUp = ramp(spoonHand[1], 0.95, 1.3); // ujung sendok: ke makanan saat rendah, tegak di depan mulut saat suapan
  const tip: V3m = [spoonHand[0] + 0.3 - 0.18 * spoonUp, spoonHand[1] + 0.02 + 0.18 * spoonUp, spoonHand[2] - 0.42 + 0.36 * spoonUp];
  cyl(g, MAT.metal, 0.03, 0.03, 0.46, [(spoonHand[0] + tip[0]) / 2, (spoonHand[1] + tip[1]) / 2, (spoonHand[2] + tip[2]) / 2], [0.7 - 0.5 * spoonUp, 0, -0.8 + 0.45 * spoonUp], 10);
  sph(g, MAT.metal, 0.09, tip, [1, 0.42, 1.45]);
  sph(g, new THREE.MeshStandardMaterial({ color: "#f2b92e", roughness: 0.7 }), 0.065,
    [tip[0], tip[1] + 0.035, tip[2]], [1, 0.55, 1.3]);
  // cangkir toast BESAR koral di tangan pria makan + gagang
  const cupHand = m(eaterMPose(F).handR);
  cyl(g, MAT.coral, 0.105, 0.08, 0.17, [cupHand[0] - 0.13, cupHand[1] + 0.03, cupHand[2] + 0.06], [0, 0, 0], 18); // cangkir di samping tangan, wajah bebas
  cyl(g, MAT.white, 0.09, 0.09, 0.025, [cupHand[0] - 0.13, cupHand[1] + 0.12, cupHand[2] + 0.06], [0, 0, 0], 18);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 8, 18), MAT.coral);
  hd.position.set(cupHand[0] - 0.02, cupHand[1] + 0.03, cupHand[2] + 0.06); hd.castShadow = true; g.add(hd);
  // gelas pria santai: di meja sebelum diraih, lalu ikut tangan
  const reach = ramp(F, BEATS.glassReach[0], BEATS.glassReach[1]) * (1 - ramp(F, 182, 202));
  const glassHand = m(loungerMPose(F).handR), glassHome = glassAt();
  const gp: V3m = reach > 0.02 ? [glassHand[0] + 0.3, glassHand[1] + 0.02, glassHand[2] + 0.16] : glassHome; // gelas di sisi wajah, tidak menutup mata // gelas di sisi genggaman
  cyl(g, MAT.glass, 0.08, 0.065, 0.26, gp, [0, 0, 0], 18);
  cyl(g, new THREE.MeshStandardMaterial({ color: "#f2762e", roughness: 0.3 }), 0.073, 0.06, 0.2,
    [gp[0], gp[1] - 0.02, gp[2]], [0, 0, 0], 18);
  sph(g, MAT.coral, 0.055, [gp[0] - 0.09, gp[1] + 0.1, gp[2] + 0.03]); // jeruk di bibir gelas sisi luar
  cyl(g, MAT.teal, 0.016, 0.016, 0.3, [gp[0] - 0.04, gp[1] + 0.18, gp[2]], [0, 0, 0.3], 8); // sedotan menjauhi wajah
  // buku TERBUKA besar di dua tangan + halaman yang benar-benar berbalik
  const rp = readerWPose(F);
  const bc: V3m = [(m(rp.handL)[0] + m([rp.handR[0], 0, 0])[0]) / 2 - 0.0, 0.82, LOUNGE_B.at[2] + 0.45];
  const bk = new THREE.Group(); bk.position.set(LOUNGE_B.at[0], 0.64, LOUNGE_B.at[2] + 0.16);
  bk.rotation.x = -0.62; g.add(bk);
  const coverL = box(bk, MAT.navy, [0.26, 0.38, 0.035], [-0.13, 0, -0.02]); coverL.rotation.y = 0.32;
  const coverR = box(bk, MAT.navy, [0.26, 0.38, 0.035], [0.13, 0, -0.02]); coverR.rotation.y = -0.32;
  const pageL = box(bk, MAT.white, [0.23, 0.35, 0.02], [-0.12, 0, 0.005]); pageL.rotation.y = 0.32;
  const pageR = box(bk, MAT.white, [0.23, 0.35, 0.02], [0.12, 0, 0.005]); pageR.rotation.y = -0.32;
  for (let i = 0; i < 4; i++) { // garis teks terbaca HP
    const t1 = box(bk, MAT.teal, [0.16, 0.025, 0.012], [-0.13, 0.11 - i * 0.07, 0.03]); t1.rotation.y = 0.32;
    const t2 = box(bk, MAT.teal, [0.16, 0.025, 0.012], [0.13, 0.11 - i * 0.07, 0.03]); t2.rotation.y = -0.32;
  }
  const cyc = ((F + 30) % 78) / 78;
  const flip = Math.min(1, Math.max(0, (cyc - 0.55) / 0.33));
  const hinge = new THREE.Group(); hinge.position.set(0, 0, 0.02); bk.add(hinge);
  hinge.rotation.y = -0.32 - flip * (Math.PI - 0.64) * (cyc > 0.55 ? 1 : 0);
  if (cyc > 0.55) { const fp = box(hinge, MAT.cream, [0.23, 0.35, 0.015], [0.115, 0, 0]); }
  // nampan pelayan di tangan kiri + dua gelas
  const trayHand = m(waiterPose(F).handL);
  cyl(g, MAT.metal, 0.25, 0.25, 0.03, [trayHand[0] - 0.18, trayHand[1] + 0.06, trayHand[2] + 0.14], [0, 0, 0], 24); // nampan kecil di atas genggaman sisi bahu
  cyl(g, MAT.glass, 0.05, 0.04, 0.15, [trayHand[0] - 0.26, trayHand[1] + 0.1, trayHand[2] + 0.1], [0, 0, 0], 14);
  cyl(g, MAT.glass, 0.05, 0.04, 0.15, [trayHand[0] - 0.1, trayHand[1] + 0.1, trayHand[2] + 0.2], [0, 0, 0], 14);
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
  // asap corong: kepulan putih naik + hanyut, fungsi frame (hidup di frame akhir)
  for (let i = 0; i < 4; i++) {
    const ph = ((F / 30) * 0.55 + i * 0.25) % 1;
    const puff = sph(g, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, transparent: true, opacity: 0.75 - ph * 0.45 }),
      0.32 + ph * 0.75, [-5.85 - ph * 1.8, 7.75 + ph * 2.0, -5.55 - ph * 0.5], [1.25, 0.75, 1]);
    puff.castShadow = false;
  }
  // kopi pria balkon atas
  const coffeeHand = m(upperMPose(F).handR);
  cyl(g, MAT.white, 0.065, 0.05, 0.1, [coffeeHand[0], coffeeHand[1] + 0.04, coffeeHand[2]], [0, 0, 0], 16);
  return g;
}
