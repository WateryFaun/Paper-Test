// Menara Jam · contoh 10 detik buatan sendiri lewat skill pembuat Rick Clips Maker 2.0.
// Karakter/world/kamera Wink, cahaya golden Version Six (yang mengkilap hanya
// sumber cahaya: matahari, lampu plaza, muka jam), caption paten alex-shorts.
// Cerita: penjaga menara menarik tali lonceng tiga kali, lonceng bunyi, jarum
// jam yang mati berputar lagi, merpati beterbangan, penjaga bangga.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { inkOutline, INK } from "../../kit/ink";
import { palette, mountLight, paintedSky, worldMat } from "../../kit/light";
import { buildCharacter, disposeCharacter, type Env, type Style3 } from "../../kit/character/build";
import { camAt, WORDS, WIDTH, HEIGHT, D_SCALE, TOWER, KEEPER, ROPE_TOP, BEATS, type V3 } from "./layout";
import { keeperPose, kidPose, pullAt, bellAt, clockAt } from "./acting";

const M = (c: string, shine = 0, emissive?: string, e = 0) => worldMat(c, { shine, emissive, e });
const rng = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const SUN: V3 = [-0.68, 0.34, 0.42];   // matahari rendah golden dari kiri depan

const base = (seed: number): Style3 => ({ stripeA: "#3a3f52", stripeB: "#f6ecd8", bandana: "#8a5a33",
  dots: "#f6ecd8", skin: "#FFF3E3", skinShade: [0.82, 0.78, 0.94], seed });
const KEEPER_STYLE: Style3 = { ...base(701), width: 1.12,
  clothes: [{ t: "plain", color: "#1f6e6a" }, { t: "open", s0: 0.46, s1: 1.28, a0: 0.1, a1: 0.3, inner: "#f6ecd8" },
    { t: "buttons", ang: 0.5, s0: 0.62, s1: 0.94, n: 3, r: 0.04, color: "#f2b92e" },
    { t: "buttons", ang: -0.5, s0: 0.62, s1: 0.94, n: 3, r: 0.04, color: "#f2b92e" },
    { t: "band", s0: 0.28, s1: 0.46, color: "#8a4a26" }],
  hat: { t: "straw", color: "#e8d9b8", band: "#1f6e6a" }, hair: { color: "#4a3423", theta: 0.72 },
  mark: { t: "mustache" } };
const KID_STYLE: Style3 = { ...base(702), width: 0.68,
  clothes: [{ t: "plain", color: "#e86a2a" }, { t: "band", s0: 0.28, s1: 0.46, color: "#2e6ea5" }],
  hat: null, hair: { color: "#241a12", theta: 0.64 } };

// ---------- world: plaza + menara jam hero skin parametrik ----------
function buildWorld() {
  const g = new THREE.Group(), dyn = new THREE.Group();
  const B = new Builder();
  // plaza batu: lingkaran pola + jalan ke menara (lapis tanah)
  B.cyl(17, 0.1, M("#d9b98a"), 0, -0.05, -4, [0, 0, 0], 40);
  for (let i = 0; i < 5; i++) B.cyl(2.2 + i * 1.7, 0.035, M(i % 2 ? "#cfae7c" : "#e4c491"), 0, 0.02, -3.4, [0, 0, 0], 36);
  for (let i = 0; i < 26; i++) { const x = -13 + rng(i * 3 + 1) * 26, z = -14 + rng(i * 7 + 2) * 20;
    B.cyl(0.5 + rng(i) * 0.9, 0.03, M("#c9a876"), x, 0.015, z, [0, 0, 0], 12); }
  // rumput tepi + semak
  B.box(38, 0.08, 7, M("#69a84e"), 0, -0.02, 9.5, 0);
  for (const [x, z, r] of [[-7.5, 3.8, 0.85], [7.8, 4.2, 0.95], [-8.5, -5, 1.1], [8.6, -6, 1.15], [-5.8, -8.6, 0.8], [5.9, -8.8, 0.85]] as const)
    B.ball(r, M("#3f8a4a"), x, r * 0.6, z, [1, 0.78, 1]);

  // HERO menara jam: skin parametrik lathe (profil jari-jari), bukan tumpukan balok
  const [tx, tz] = TOWER;
  const profile: [number, number][] = [ // [jari-jari, tinggi]
    [2.55, 0], [2.5, 0.5], [2.18, 1.1], [2.02, 2.6], [1.9, 4.6], [1.82, 6.4],
    [1.98, 7.0], [2.02, 7.35], [1.78, 7.7], [1.72, 9.4], [1.9, 9.85], [1.94, 10.2],
    [1.6, 10.55], [1.35, 11.3], [0.95, 12.15], [0.45, 12.8], [0.1, 13.35]];
  const lathe = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 28);
  B.put(lathe, M("#e8d3ac"), [tx, 0, tz]);
  // pita batu + sudut vertikal
  for (const [r, y] of [[2.24, 1.15], [1.96, 4.6], [2.06, 7.18], [1.98, 10.02]] as const)
    B.cyl(r, 0.3, M("#b5763a"), tx, y, tz, [0, 0, 0], 28);
  B.cyl(2.62, 0.55, M("#a86a38"), tx, 0.27, tz, [0, 0, 0], 28);
  // kubah atap + bola puncak (sumber kilap hanya matahari, atap tidak mengkilap sendiri)
  B.ball(0.34, M("#f2b92e"), tx, 13.55, tz);
  B.cyl(0.05, 0.8, M("#8a5a26"), tx, 13.95, tz, [0, 0, 0], 8);
  // pintu lengkung + jendela hangat (jendela = sumber cahaya)
  B.at([tx, 0, tz + 2.3], [0, 0, 0], 1, () => {
    B.box(1.15, 2.3, 0.22, M("#6a4023"), 0, 1.15, 0, 0.06);
    B.cyl(0.58, 0.22, M("#6a4023"), 0, 2.3, 0, [Math.PI / 2, 0, 0], 18);
    B.box(0.95, 2.1, 0.1, M("#8a5a33"), 0, 1.05, 0.1, 0.04);
    B.ball(0.07, M("#f2b92e"), 0.34, 1.1, 0.18);
  });
  for (const [wy, wa, wr] of [[3.4, 0.5, 1.97], [5.6, -0.45, 1.88], [8.6, 0.4, 1.76]] as const) {
    const wx = tx + Math.sin(wa) * wr, wz = tz + Math.cos(wa) * wr;
    B.at([wx, wy, wz], [0, wa, 0], 1, () => {
      B.box(0.52, 0.95, 0.14, M("#7a4a26"), 0, 0, 0, 0.05);
      B.box(0.4, 0.82, 0.08, M("#ffd98a", 0, "#ffb84d", 0.85), 0, 0, 0.06, 0.03);
      B.cyl(0.26, 0.14, M("#7a4a26"), 0, 0.48, 0, [Math.PI / 2, 0, 0], 14);
    });
  }
  // lengkung lonceng di bawah kubah (loncengnya dinamis)
  B.at([tx, 10.95, tz + 1.52], [0, 0, 0], 1, () => {
    B.box(1.5, 1.9, 0.3, M("#5a3a20"), 0, 0, -0.28, 0.06);
    B.cyl(0.75, 0.3, M("#5a3a20"), 0, 0.95, -0.28, [Math.PI / 2, 0, 0], 18);
  });
  // muka jam: lingkaran menyala lembut (sumber cahaya) + cincin
  const clockZ = tz + 1.78;
  B.cyl(1.18, 0.16, M("#8a5a26"), tx, 8.85, clockZ, [Math.PI / 2, 0, 0], 32);
  B.cyl(1.04, 0.1, M("#fff3d0", 0, "#ffca66", 0.55), tx, 8.85, clockZ + 0.06, [Math.PI / 2, 0, 0], 32);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6;
    B.ball(i % 3 ? 0.05 : 0.085, M("#5a3a20"), tx + Math.sin(a) * 0.86, 8.85 + Math.cos(a) * 0.86, clockZ + 0.13); }

  // lapis tengah: bangku, gerobak, pohon plaza
  const bench = (x: number, z: number, ry: number) => B.at([x, 0, z], [0, ry, 0], 1, () => {
    for (const s of [-0.75, 0.75]) B.box(0.12, 0.45, 0.55, M("#5a4632"), s, 0.22, 0);
    B.box(1.9, 0.09, 0.58, M("#a8743c"), 0, 0.47, 0);
    B.box(1.9, 0.5, 0.08, M("#96682f"), 0, 0.82, -0.3, 0.02, [-0.18, 0, 0]);
  });
  bench(-4.6, -1.6, 0.5); bench(4.8, -2.2, -0.55); bench(-5.4, -6.4, 0.9);
  B.at([4.4, 0, 0.9], [0, -0.6, 0], 1, () => {   // gerobak pasar
    B.box(1.7, 0.85, 0.95, M("#b5763a"), 0, 0.85, 0, 0.05);
    for (const s of [-0.65, 0.65]) B.cyl(0.42, 0.09, M("#6a4023"), s, 0.42, 0.52, [Math.PI / 2, 0, 0], 16);
    for (let i = 0; i < 7; i++) B.ball(0.17, M(["#e86a2a", "#d92b20", "#f2b92e"][i % 3]), -0.6 + (i % 4) * 0.4, 1.46 + Math.floor(i / 4) * 0.3, (i % 2) * 0.3 - 0.15);
    B.cyl(0.05, 1.6, M("#8a5a33"), -0.75, 1.9, -0.4, [0, 0, 0], 8);
    B.cyl(0.05, 1.6, M("#8a5a33"), 0.75, 1.9, -0.4, [0, 0, 0], 8);
    B.box(1.95, 0.08, 1.25, M("#c94f4f"), 0, 2.72, 0, 0.03, [0.16, 0, 0]);
  });
  const canopies: THREE.Group[] = [];
  const tree = (x: number, z: number, h: number, seed: number) => {
    const tb = new Builder();
    tb.cyl(0.17, h * 0.46, M("#7a4a26"), x, h * 0.23, z, [0, 0, 0.05], 9, 0.1);
    g.add(tb.done());
    const c = new THREE.Group(); c.position.set(x, h * 0.46, z);
    const cb = new Builder();
    const greens = ["#3f8a4a", "#4da653", "#5da854", "#2e7a42"];
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + seed, r = h * (0.2 + rng(seed + i) * 0.09);
      cb.ball(r, M(greens[i % 4]), Math.cos(a) * h * 0.13, h * 0.25 + (i % 3) * h * 0.1, Math.sin(a) * h * 0.13, [1, 0.86, 1]); }
    c.add(cb.done()); g.add(c); canopies.push(c);
  };
  tree(-6.4, -4.2, 5.8, 11); tree(6.6, -5.2, 6.4, 12); tree(-8.8, -9.5, 7.4, 13); tree(9, -10, 7.8, 14);
  tree(-4.6, 6.8, 4.8, 15);   // foreground kiri terpotong bingkai

  // foreground 4 prop: lampu besar kiri, peti kanan, tiang bendera, semak depan
  const lamp = (x: number, z: number, h = 3.4) => {
    B.cyl(0.07, h, M("#2e4038"), x, h / 2, z, [0, 0, 0], 10);
    B.ball(0.24, M("#ffe9b0", 0, "#ffc44d", 1.6), x, h + 0.22, z);   // bola lampu = sumber cahaya, mengkilap
    B.cyl(0.34, 0.18, M("#2e4038"), x, h + 0.48, z, [0, 0, 0], 12, 0.09);
    B.cyl(0.22, 0.3, M("#2e4038"), x, 0.15, z, [0, 0, 0], 12);
  };
  lamp(-2.7, 5.4, 3.6); lamp(3.9, 2.2); lamp(-4.9, -3.4); lamp(5.1, -4.6); lamp(-3.2, -7.8);
  B.at([2.8, 0, 4.4], [0, 0.4, 0], 1, () => {
    B.box(0.95, 0.95, 0.95, M("#b5763a"), 0, 0.48, 0, 0.05);
    B.box(0.8, 0.8, 0.8, M("#c98a4b"), 0.15, 1.35, 0.05, 0.05, [0, 0.35, 0]);
    B.cyl(0.34, 0.85, M("#8a5a33"), -0.85, 0.43, 0.3, [0, 0, 0], 14, 0.3);
    for (let i = 0; i < 4; i++) B.ball(0.15, M("#e86a2a"), -0.2 + (i % 2) * 0.35, 1.91, (i % 3) * 0.2 - 0.15);
  });
  B.cyl(0.06, 5.6, M("#8a8a8a"), -4.3, 2.8, 1.8, [0, 0, 0], 8);
  B.ball(0.11, M("#f2b92e"), -4.3, 5.68, 1.8);

  // latar: atap rumah kota + bukit jauh
  const cols = ["#e8c9a8", "#d9b48f", "#e4d3b8", "#cfae8e", "#ecd9c0"];
  for (let i = 0; i < 8; i++) {
    if (i === 3 || i === 4) continue;   // menara tetap hero di tengah
    const x = -17.5 + i * 5 + rng(i * 9) * 1.4, h = 4.5 + rng(i * 5 + 3) * 3.4, w = 3.6 + rng(i) * 1.2, z = -17.5 - rng(i * 2) * 2.5;
    B.box(w, h, 3, M(cols[i % cols.length]), x, h / 2, z, 0);
    B.put(new THREE.ConeGeometry(w * 0.78, 1.7, 4), M("#a84a38"), [x, h + 0.85, z], [0, Math.PI / 4, 0], [1, 1, 0.82]);
    for (let wy = 1.3; wy < h - 0.7; wy += 1.5) for (let wx = -w / 2 + 0.7; wx < w / 2 - 0.4; wx += 1.05)
      if (rng(i * 31 + wy * 7 + wx * 13) > 0.4) B.box(0.46, 0.66, 0.07, M("#ffd98a", 0, "#ffb84d", 0.7), x + wx, wy, z + 1.54, 0);
  }
  for (const [x, z, r, h] of [[-24, -34, 15, 7], [20, -38, 18, 9], [0, -46, 24, 11]] as const)
    B.put(new THREE.ConeGeometry(r, h, 20), M("#7a9a72"), [x, h / 2 - 0.4, z]);
  // awan
  const clouds: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const c = new THREE.Group(), cb = new Builder();
    for (let j = 0; j < 4; j++) cb.ball(0.95 + rng(i * 9 + j) * 0.8, M("#fff1dc"), j * 1.2 - 1.8, rng(j + i) * 0.4, 0, [1, 0.52, 0.8]);
    c.add(cb.done(false)); c.position.set(-16 + i * 9, 13.5 + (i % 3) * 2, -26 - i * 3);
    g.add(c); clouds.push(c);
  }
  g.add(B.done());
  inkOutline(g, { width: 0.022, min: 2.2, max: 5 });
  return { g, dyn, canopies, clouds };
}

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, gl, invalidate } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const W = useMemo(() => {
    gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.06;
    const P = palette("#f2e2c4", "#2a9db5", "#ffb050");
    P.skyTop = new THREE.Color("#4a7fc9"); P.horizon = new THREE.Color("#ffcf96");
    const light = mountLight(scene, gl, P, { sun: SUN, strength: 3.6, fill: 1.35,
      warm: "#ffd9a0", soft: 1.7, map: 2048, skyCol: "#c9d4f2", groundCol: "#e8c491" });
    paintedSky(scene, P, light.sunDir, { halo: 1.15 });   // matahari sumber kilap di langit
    scene.fog = new THREE.Fog(new THREE.Color("#f2cf9e"), 34, 120);
    const w = buildWorld(); scene.add(w.g, w.dyn);
    const chars = new THREE.Group(); chars.scale.setScalar(D_SCALE); scene.add(chars);
    return { ...w, chars, light };
  }, [scene, gl]);

  const s = camAt(f);
  cam.position.set(...s.pos); cam.up.set(0, 1, 0); cam.lookAt(...s.target);
  cam.fov = s.fov; cam.near = 0.08; cam.far = 300; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  W.light.follow(new THREE.Vector3(0, 0, -3), 26);
  INK.color.set("#331c0e");

  useLayoutEffect(() => {
    const t = f / 30;
    W.canopies.forEach((c, i) => { c.rotation.z = 0.02 * Math.sin(t * 1.05 + i * 1.3); });
    W.clouds.forEach((c, i) => { c.position.x = -18 + ((i * 9 + t * (0.45 + i * 0.07)) % 42); });
    while (W.dyn.children.length) W.dyn.remove(W.dyn.children[0]);
    const D = new Builder();
    const [tx, tz] = TOWER;
    // lonceng berayun di lengkung menara
    const ba = bellAt(f), bx = tx + Math.sin(ba) * 0.85, by = 11.55 - Math.cos(ba) * 0.85;
    D.cyl(0.07, 0.9, M("#6a4023"), tx + Math.sin(ba) * 0.42, 11.55 - Math.cos(ba) * 0.42, tz + 2.25, [0, 0, -ba], 8);
    D.put(new THREE.LatheGeometry([[0.06, 0.42], [0.3, 0.34], [0.42, 0.05], [0.52, -0.34], [0.58, -0.44]]
      .map(([r, y]) => new THREE.Vector2(r, y)), 20), M("#d9a83a"), [bx, by, tz + 2.25], [0, 0, -ba * 0.7]);
    D.ball(0.13, M("#8a5a26"), bx + Math.sin(ba) * 0.3, by - 0.52, tz + 2.25);
    // jarum jam berputar sesudah lonceng bunyi
    const ca = clockAt(f), cz = tz + 1.98;
    D.box(0.09, 0.78, 0.05, M("#40260f"), tx + Math.sin(ca) * 0.3, 8.85 + Math.cos(ca) * 0.3, cz, 0.01, [0, 0, -ca]);
    D.box(0.12, 0.52, 0.05, M("#40260f"), tx + Math.sin(ca / 12 + 2.1) * 0.19, 8.85 + Math.cos(ca / 12 + 2.1) * 0.19, cz, 0.01, [0, 0, -(ca / 12 + 2.1)]);
    D.ball(0.11, M("#8a5a26"), tx, 8.85, cz);
    // tali dari lengkung ke tangan penjaga (ikut tarikan)
    const pull = pullAt(f);
    const relK = Math.min(1, Math.max(0, (f - BEATS.ring) / 18));
    const grip: V3 = [-0.28, 1.31 - pull * 0.42, 0.62 + pull * 0.09]; // tepat di antara dua tangan penjaga
    const free: V3 = [ROPE_TOP[0] + Math.sin((f - BEATS.ring) * 0.14) * 0.5 * Math.exp(-Math.max(0, f - BEATS.ring) / 90),
      ROPE_TOP[1] - 4.6, ROPE_TOP[2] + 0.7];
    const hand: V3 = [grip[0] + (free[0] - grip[0]) * relK, grip[1] + (free[1] - grip[1]) * relK,
      grip[2] + (free[2] - grip[2]) * relK];
    const top = new THREE.Vector3(...ROPE_TOP), bot = new THREE.Vector3(...hand);
    const rd = bot.clone().sub(top);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, rd.length(), 6), M("#a87a48"));
    rope.position.copy(top.clone().add(bot).multiplyScalar(0.5));
    rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), rd.clone().normalize());
    D.ball(0.09, M("#8a5a33"), hand[0], hand[1], hand[2]);
    // bendera berkibar di tiang foreground
    const fw = Math.sin(t * 3.1) * 0.16;
    D.box(1.15, 0.62, 0.04, M("#c94f4f"), -3.68, 5.22, 1.8, 0.01, [0, fw, Math.sin(t * 2.3) * 0.07]);
    D.box(1.15, 0.2, 0.02, M("#f6ecd8"), -3.68, 5.22, 1.83, 0.01, [0, fw, Math.sin(t * 2.3) * 0.07]);
    // merpati: diam di atap sebelum bunyi, beterbangan melingkar sesudahnya
    for (let i = 0; i < 9; i++) {
      const a0 = 2.4 + i * 0.42, burst = Math.max(0, f - BEATS.ring - i * 3);
      const u = Math.min(1, burst / 95), ang = a0 + u * (2.4 + i * 0.12);
      const r = 2.45 + u * (3.8 + i * 0.35), y = 10.5 + u * (2.6 + Math.sin(u * 9 + i) * 0.5);
      const px = tx + Math.cos(ang) * r, pz = tz + Math.sin(ang) * r * 0.8 + u * 3.2;
      const flap = u > 0 && u < 1 ? Math.sin(f * 0.85 + i * 1.7) * 0.75 : 0;
      D.ball(0.15, M(i % 3 ? "#e8e4dc" : "#b8c2cc"), px, y, pz, [1.25, 0.85, 0.85]);
      D.ball(0.09, M("#9fb2c4"), px + 0.16, y + 0.1, pz);
      D.box(0.34, 0.03, 0.2, M("#d5dde4"), px, y + 0.06, pz - 0.2, 0, [flap, 0, 0]);
      D.box(0.34, 0.03, 0.2, M("#d5dde4"), px, y + 0.06, pz + 0.2, 0, [-flap, 0, 0]);
    }
    W.dyn.add(D.done(), rope);
    // karakter sistem Wink: env kamera + cahaya matahari yang sama dengan world
    const env: Env = { cam: [s.pos[0] / D_SCALE, s.pos[1] / D_SCALE, s.pos[2] / D_SCALE],
      light: SUN, ground: 0, shadow: "#5a4a78", shadowStrength: 0.45, shadowLength: 1.7 };
    const gs = [buildCharacter(keeperPose(f), KEEPER_STYLE, env),
                buildCharacter(kidPose(f), KID_STYLE, env)];
    gs.forEach((g) => W.chars.add(g));
    invalidate();
    return () => { gs.forEach((g) => { W.chars.remove(g); disposeCharacter(g); }); };
  });
  return null;
};

/** Caption paten alex-shorts: 1 kata, Archivo Black, putih outline hitam tebal, tengah y 70,4%, hard swap, tanpa pill. */
const Captions: React.FC = () => {
  const F = useCurrentFrame();
  const [handle] = useState(() => delayRender("Archivo Black"));
  useEffect(() => {
    const face = new FontFace("Archivo Black", `url(${staticFile("ArchivoBlack-Regular.ttf")})`);
    face.load().then((ff) => { document.fonts.add(ff); continueRender(handle); }).catch(() => continueRender(handle));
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

export const MenaraJam: React.FC<{ captions?: boolean }> = ({ captions = true }) => (
  <AbsoluteFill style={{ backgroundColor: "#f2cf9e" }}>
    <ThreeCanvas width={WIDTH} height={HEIGHT} shadows gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: 56, near: 0.08, far: 300 }}>
      <Inner />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, rgba(0,0,0,0) 62%, rgba(60,30,10,0.24) 100%)", pointerEvents: "none" }} />
    {captions && <Captions />}
  </AbsoluteFill>
);
