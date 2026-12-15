// Kapal Pesiar v4 · SHIP — badan kapal dari angka layout.ts, material painted kit.
// Dek kayu, pagar, bangunan kabin 2 tingkat balkon kaca, cerobong, tiang+bunting,
// awning kafe, pelampung. Semua castShadow/receiveShadow: bayangan kontak terbaca.
import * as THREE from "three";
import { paintedWood, paintedMetal, flatPaint } from "../../kit/painted_wood";
import { DECK, BALCONY, FUNNEL, MAST, AWNING, LIFE_RINGS, SEA_Y, type V3m } from "./layout";

export const MAT = {
  deck: paintedWood({ base: "#dfb47c", metres: 1.4, box: false, width: 0.14, len: 0, nails: false, grain: 1.1, edge: 0.25 }),
  woodDark: paintedWood({ base: "#9a6a3e", metres: 0.7, box: false, width: 0.1, len: 0, nails: false, grain: 1.3, edge: 0.2 }),
  white: flatPaint("#fff6e6", 0.55), cream: flatPaint("#f2e4c8", 0.6),
  teal: flatPaint("#1f7a8c", 0.5), navy: flatPaint("#27409a", 0.5),
  coral: flatPaint("#e85d4a", 0.55), yellow: flatPaint("#f2b92e", 0.55),
  pink: flatPaint("#e83e8c", 0.55), green: flatPaint("#2e9e5b", 0.6),
  leaf: flatPaint("#2f8f4e", 0.75), leaf2: flatPaint("#57b368", 0.75),
  metal: paintedMetal("#8a94a4", { rough: 0.35, metal: 0.4 }),
  glass: new THREE.MeshStandardMaterial({ color: "#cfeef7", roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.1 }),
  window: new THREE.MeshStandardMaterial({ color: "#1d6f8e", roughness: 0.18, metalness: 0.15 }),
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
  box(g, flatPaint("#f7e3c2", 0.55), [11.0, 8.9, cabD], [0, 4.45, cabZ]); // badan utama krem hangat (lebih sempit: laut terlihat di sisi)
  box(g, MAT.coral, [11.05, 0.5, 0.12], [0, 2.62, BALCONY.backZ + 0.32]); // pita koral lantai dasar
  box(g, MAT.cream, [11.4, 0.35, cabD + 0.5], [0, 9.05, cabZ]);          // atap
  box(g, MAT.teal, [11.4, 0.28, cabD + 0.5], [0, 8.82, cabZ]);
  for (const by of [2.95, 5.85]) box(g, MAT.teal, [11.05, 0.22, 0.1], [0, by, BALCONY.backZ + 0.32]); // pita warna antar tingkat
  box(g, flatPaint("#fff3d9", 0.5), [3.4, 8.9, 0.06], [3.8, 4.45, BALCONY.backZ + 0.29]); // lapis terang sisi matahari (kanan)
  for (const fy of [BALCONY.floorY, BALCONY.floor2Y])
    box(g, flatPaint("#b99a72", 0.7), [10.9, 0.34, 0.08], [0, fy - 0.42, BALCONY.frontZ + 0.04]); // shade bawah lantai balkon: bayangan kontak tingkat
  for (let i = 0; i <= 10; i++) box(g, MAT.cream, [0.07, 8.6, 0.06], [-5.5 + i * 1.1, 4.4, BALCONY.backZ + 0.31]); // seam panel
  for (const floorY of [BALCONY.floorY, BALCONY.floor2Y]) {
    box(g, MAT.deck, [10.9, 0.16, 1.7], [0, floorY - 0.08, BALCONY.frontZ - 0.8]); // lantai balkon
    box(g, MAT.white, [10.9, 0.22, 0.18], [0, floorY - 0.2, BALCONY.frontZ + 0.02]);
    box(g, MAT.coral, [10.9, 0.09, 0.19], [0, floorY - 0.35, BALCONY.frontZ + 0.02]); // garis koral tepi lantai balkon
    const glass = box(g, MAT.glass, [10.9, 0.62, 0.05], [0, floorY + 0.42, BALCONY.frontZ]);
    glass.castShadow = false;
    cyl(g, MAT.woodDark, 0.06, 0.06, 10.9, [0, floorY + BALCONY.railTop, BALCONY.frontZ], [0, 0, Math.PI / 2]);
    for (let x = -5.4; x <= 5.41; x += 1.35) cyl(g, MAT.metal, 0.03, 0.03, 1.0, [x, floorY + 0.5, BALCONY.frontZ]); // tiang tidak di x=4,35 subjek
    // pintu kaca + jendela tiap kabin, pembatas antar balkon
    for (let i = 0; i < 5; i++) {
      const x = -4.4 + i * 2.2;
      box(g, MAT.white, [1.35, 2.35, 0.1], [x, floorY + 1.18, BALCONY.backZ + 0.3]);       // bingkai pintu geser
      box(g, MAT.window, [1.15, 2.15, 0.12], [x, floorY + 1.12, BALCONY.backZ + 0.32]);
      box(g, MAT.cream, [0.42, 2.0, 0.13], [x - 0.32, floorY + 1.1, BALCONY.backZ + 0.33]); // tirai
      box(g, new THREE.MeshStandardMaterial({ color: "#ffd9a0", roughness: 0.6 }), [0.4, 1.1, 0.13], [x + 0.3, floorY + 1.35, BALCONY.backZ + 0.33]); // isi kabin hangat
      box(g, MAT.metal, [0.05, 2.15, 0.14], [x, floorY + 1.12, BALCONY.backZ + 0.34]);
      for (const sx of [-0.85, 0.85]) box(g, i % 2 ? MAT.teal : MAT.coral, [0.3, 2.1, 0.07], [x + sx, floorY + 1.12, BALCONY.backZ + 0.31]); // shutter warna samping pintu
      for (let k = 0; k < 4; k++) box(g, k % 2 ? MAT.white : MAT.coral, [0.36, 0.06, 0.55],
        [x - 0.54 + k * 0.36, floorY + 2.42, BALCONY.backZ + 0.62]);                        // awning kecil tiap pintu
      if (i < 4 && x + 1.1 > -3.2) box(g, MAT.cream, [0.09, 1.15, 1.5], [x + 1.1, floorY + 0.58, BALCONY.frontZ - 0.78]); // sekat, jauh dari subjek
    }
    for (const px of [-5.05, 5.05]) { // planter bunga di sudut belakang balkon, tidak menutup kaki subjek
      cyl(g, MAT.coral, 0.3, 0.23, 0.42, [px, floorY + 0.21, BALCONY.backZ + 0.55], [0, 0, 0], 14);
      sph(g, MAT.leaf, 0.4, [px, floorY + 0.68, BALCONY.backZ + 0.55], [1, 0.8, 1]);
      sph(g, MAT.pink, 0.09, [px + 0.25, floorY + 0.85, BALCONY.backZ + 0.7]);
      sph(g, MAT.yellow, 0.09, [px - 0.22, floorY + 0.9, BALCONY.backZ + 0.45]);
    }
  }
  // jendela lantai dasar kabin (di belakang dek terbuka)
  for (let i = 0; i < 6; i++) {
    const x = -4.75 + i * 1.9;
    box(g, MAT.white, [1.45, 1.65, 0.09], [x, 1.7, BALCONY.backZ + 0.3]);
    box(g, MAT.window, [1.28, 1.48, 0.11], [x, 1.7, BALCONY.backZ + 0.32]);
    box(g, MAT.cream, [0.45, 1.48, 0.12], [x - 0.38, 1.7, BALCONY.backZ + 0.33]);
    box(g, MAT.teal, [1.3, 0.22, 0.3], [x, 0.82, BALCONY.backZ + 0.45]); // kotak bunga bawah jendela
    for (let k = 0; k < 4; k++) sph(g, k % 2 ? MAT.pink : MAT.yellow, 0.09, [x - 0.45 + k * 0.3, 1.0, BALCONY.backZ + 0.5]);
  }
  box(g, MAT.teal, [1.1, 2.3, 0.1], [0.1, 1.15, BALCONY.backZ + 0.31]); // pintu tengah

  // ---- cerobong besar di casing samping kiri kabin (terbaca frame akhir) ----
  box(g, MAT.cream, [2.0, FUNNEL.baseY, 2.0], [FUNNEL.at[0], FUNNEL.baseY / 2, FUNNEL.at[2]]); // casing dari dek
  box(g, MAT.teal, [2.06, 0.3, 2.06], [FUNNEL.at[0], FUNNEL.baseY - 0.15, FUNNEL.at[2]]);
  for (let i = 0; i < 3; i++) cyl(g, MAT.window, 0.2, 0.2, 0.08, [FUNNEL.at[0] + 1.02, 1.2 + i * 1.3, FUNNEL.at[2]], [0, 0, Math.PI / 2]); // jendela bulat casing
  cyl(g, MAT.white, FUNNEL.r, FUNNEL.r * 1.1, FUNNEL.h, [FUNNEL.at[0], FUNNEL.baseY + FUNNEL.h / 2, FUNNEL.at[2]], [0, 0, 0], 28);
  cyl(g, MAT.coral, FUNNEL.r * 1.02, FUNNEL.r * 1.02, 1.0, [FUNNEL.at[0], FUNNEL.baseY + FUNNEL.h - 0.55, FUNNEL.at[2]], [0, 0, 0], 28); // pita koral besar
  cyl(g, MAT.navy, FUNNEL.r * 1.02, FUNNEL.r * 1.02, 0.32, [FUNNEL.at[0], FUNNEL.baseY + FUNNEL.h - 1.25, FUNNEL.at[2]], [0, 0, 0], 28);
  cyl(g, flatPaint("#333a45", 0.6), FUNNEL.r * 0.92, FUNNEL.r * 0.92, 0.14, [FUNNEL.at[0], FUNNEL.baseY + FUNNEL.h + 0.03, FUNNEL.at[2]], [0, 0, 0], 28);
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
        const t2 = (i + 1) / n, q: V3m = [a[0] + (b[0] - a[0]) * t2,
          a[1] + (b[1] - a[1]) * t2 - sag * Math.sin(t2 * Math.PI), a[2] + (b[2] - a[2]) * t2];
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016,
          Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), 6), MAT.woodDark);
        seg.position.set((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2);
        seg.lookAt(new THREE.Vector3(...q)); seg.rotateX(Math.PI / 2); g.add(seg);
        const f = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 4), flagCols[i % flagCols.length]);
        f.position.set(p[0], p[1] - 0.12, p[2]); f.rotation.x = Math.PI; f.castShadow = true;
        g.add(f); flags.push(f);
      }
    }
  };
  bunt([MAST[0], 6.3, MAST[2]], [5.3, 8.9, BALCONY.frontZ], 0.4, 10);
  bunt([MAST[0], 6.3, MAST[2]], [DECK.railX, 1.2, 4.6], 0.5, 12);
  bunt([-6.2, 3.4, -4.2], [-5.3, 8.9, BALCONY.frontZ], 0.4, 12);
  bunt([FUNNEL.at[0] + 0.8, FUNNEL.baseY + FUNNEL.h - 0.4, FUNNEL.at[2] + 0.6], [-5.3, 8.9, BALCONY.frontZ], 0.35, 8); // bunting corong->atap kabin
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
  const stringer = box(g, MAT.teal, [0.08, 0.3, 4.6], [-5.65, 1.55, -2.7]); stringer.rotation.x = 0.72;
  const srail = cyl(g, MAT.metal, 0.03, 0.03, 4.4, [-5.65, 2.45, -2.7], [Math.PI / 2 - 0.72, 0, 0]);
  box(g, MAT.deck, [1.1, 0.12, 1.0], [-6.1, 3.0, -4.55]); // landing menyambung balkon
  return { g, flags };
}
