// Trace Kapal Pesiar dari fungsi menggambar yang sama: acting.ts + layout.ts camAt.
// Keterbacaan dihitung dari proyeksi kamera 540x960: diameter kepala, tinggi figur,
// perubahan ekspresi dalam piksel layar, arah kepala, target pandang.
import * as THREE from "three";
import * as fs from "fs";
import { solvePose, type Pose3 } from "../../kit/character/skeleton";
import { ramp, mix3, stepWalk } from "../../kit/character/motion";
import { POSES, GAZE, WAITER_WALK } from "./acting";
import { camAt, FRAMES, FPS, D_SCALE, TABLE, plateAt, glassAt, LOUNGER, LOUNGER2, UMBRELLA,
  POOL, FUNNEL, LAMP_L, LAMP_R, RAIL_X, BALCONY, BEATS } from "./layout";

const manifest = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const round = (n: number) => Math.round(n * 10000) / 10000;
const partsOf = (pose: Pose3, F: number) => {
  const camD = camAt(F).pos.map((v) => v / D_SCALE);
  const j = solvePose(pose, new THREE.Vector3(camD[0] - pose.hips[0], camD[1] - pose.hips[1] - 1.5, camD[2] - pose.hips[2]).normalize());
  const m = (v: THREE.Vector3) => [round(v.x * D_SCALE), round(v.y * D_SCALE), round(v.z * D_SCALE)];
  return { torso: { pos: m(j.spine(0.5).p), radius: 0.19 }, head: { pos: m(j.head), radius: 0.21 },
    hand_l: { pos: m(j.handL), radius: 0.04 }, hand_r: { pos: m(j.handR), radius: 0.04 },
    foot_l: { pos: m(j.ankleL), radius: 0.035 }, foot_r: { pos: m(j.ankleR), radius: 0.035 } };
};
const prevFace: Record<string, Pose3["face"][]> = {};
const charOf = (id: string, pose: Pose3, F: number) => {
  const parts = partsOf(pose, F), cam = camAt(F);
  const head = parts.head.pos;
  const dist = Math.hypot(head[0] - cam.pos[0], head[1] - cam.pos[1], head[2] - cam.pos[2]);
  const viewH = 2 * dist * Math.tan((cam.fov * Math.PI / 180) / 2);
  const headPx = (0.5 / viewH) * 960;
  const fwd = [cam.target[0]-cam.pos[0], cam.target[1]-cam.pos[1], cam.target[2]-cam.pos[2]];
  const fl = Math.hypot(...fwd); const F3 = fwd.map((v) => v / fl);
  const R3 = [F3[2], 0, -F3[0]]; const rl = Math.hypot(...R3) || 1; const Rn = R3.map((v) => v / rl);
  const U3 = [Rn[1]*F3[2]-Rn[2]*F3[1], Rn[2]*F3[0]-Rn[0]*F3[2], Rn[0]*F3[1]-Rn[1]*F3[0]];
  const scrY = (p: number[]) => { const d = [p[0]-cam.pos[0], p[1]-cam.pos[1], p[2]-cam.pos[2]];
    const z = d[0]*F3[0]+d[1]*F3[1]+d[2]*F3[2]; const y = d[0]*U3[0]+d[1]*U3[1]+d[2]*U3[2];
    return (y / Math.max(0.1, z)) / Math.tan((cam.fov * Math.PI / 180) / 2); };
  const figFrac = Math.abs(scrY([head[0], head[1] + 0.25, head[2]]) - scrY(parts.foot_l.pos)) / 2;
  const face = pose.face, hist = prevFace[id] ?? (prevFace[id] = []), prev = hist[Math.max(0, hist.length - 15)];
  let exprPx = 0;
  if (prev) {
    const d = Math.abs((face.mouthScale ?? 1) - (prev.mouthScale ?? 1)) * 0.22
      + Math.abs((face.mouthOpen ?? 0) - (prev.mouthOpen ?? 0)) * 0.16
      + Math.abs((face.brows?.ang ?? 0) - (prev.brows?.ang ?? 0)) * 0.25
      + Math.abs((face.brows?.height ?? 0) - (prev.brows?.height ?? 0)) * 0.3
      + (face.eyes !== prev.eyes ? 0.1 : 0) + (face.mouth !== prev.mouth ? 0.12 : 0);
    exprPx = d * headPx;
  }
  hist.push(face);
  return { visible: true, parts,
    face: { expression: `${face.eyes}/${face.mouth}`, blink: (face.blink ?? 0) > 0.5 },
    head_diameter_px: round(headPx), figure_height_frac: round(Math.min(1, figFrac)),
    expression_change_px: round(exprPx),
    head_yaw_deg: round(((pose.turn + (pose.head?.turn ?? 0)) * 180) / Math.PI),
    head_pitch_deg: round(((pose.head?.tilt ?? 0) * 180) / Math.PI),
    gaze_target: GAZE[id](F) };
};
const propPos = (F: number): Record<string, number[]> => {
  const lift = ramp(F, BEATS.glassLift[0], BEATS.glassLift[1]) * (1 - ramp(F, BEATS.glassDown[0], BEATS.glassDown[1]));
  const w = stepWalk(WAITER_WALK, F);
  return {
    "meja-makan": [TABLE.at[0], TABLE.topY / 2, TABLE.at[2]],
    "piring": plateAt(),
    "gelas-santai": mix3(glassAt(), [-3.98, 1.22, -1.62], lift),
    "bangku-santai": [LOUNGER.at[0], 0.45, LOUNGER.at[2]],
    "bangku-baca": [LOUNGER2.at[0], 0.45, LOUNGER2.at[2]],
    "payung": [UMBRELLA.at[0], UMBRELLA.topY, UMBRELLA.at[2]],
    "nampan": [w.hips[0] * D_SCALE - 0.38, w.hips[1] * D_SCALE + 0.52, w.hips[2] * D_SCALE + 0.34],
    "pagar-kiri": [-RAIL_X, 0.55, -1.4], "pagar-kanan": [RAIL_X, 0.55, -1.4],
    "rel-balkon": [0, BALCONY.railY, BALCONY.frontZ + 0.42],
    "corong": FUNNEL.at, "lampu-kiri": [LAMP_L[0], 1.3, LAMP_L[2]], "lampu-kanan": [LAMP_R[0], 1.3, LAMP_R[2]],
    "kolam": [POOL.at[0], POOL.rimY / 2, POOL.at[2]],
  };
};
const PROP_SHAPES: Record<string, object> = {
  "meja-makan": { tier: "approx", error_bound_m: 0.1, approx_reason: "meja bundar berkaki tengah diwakili silinder untuk cek kontak", shape: { kind: "cylinder", radius: TABLE.r, size: [1.1, TABLE.topY, 1.1] } },
  "piring": { tier: "exact", shape: { kind: "cylinder", radius: 0.16, size: [0.32, 0.03, 0.32] } },
  "gelas-santai": { tier: "exact", shape: { kind: "cylinder", radius: 0.045, size: [0.09, 0.16, 0.09] } },
  "bangku-santai": { tier: "approx", error_bound_m: 0.15, approx_reason: "bangku santai miring diwakili kotak miring untuk cek kontak", shape: { kind: "box", size: [0.66, 0.9, 1.9] } },
  "bangku-baca": { tier: "approx", error_bound_m: 0.15, approx_reason: "bangku santai miring diwakili kotak miring untuk cek kontak", shape: { kind: "box", size: [0.66, 0.9, 1.9] } },
  "payung": { tier: "approx", error_bound_m: 0.2, approx_reason: "payung dek diwakili silinder tiang dan tudung", shape: { kind: "cylinder", radius: 0.05, size: [0.1, 2.4, 0.1] } },
  "nampan": { tier: "exact", shape: { kind: "cylinder", radius: 0.3, size: [0.6, 0.03, 0.6] } },
  "pagar-kiri": { tier: "approx", error_bound_m: 0.1, approx_reason: "pagar dek panjang diwakili kotak rel atas", shape: { kind: "box", size: [0.08, 1.1, 15.5] } },
  "pagar-kanan": { tier: "approx", error_bound_m: 0.1, approx_reason: "pagar dek panjang diwakili kotak rel atas", shape: { kind: "box", size: [0.08, 1.1, 15.5] } },
  "rel-balkon": { tier: "exact", shape: { kind: "cylinder", radius: 0.05, size: [15.6, 0.1, 0.1] } },
  "corong": { tier: "approx", error_bound_m: 0.3, approx_reason: "corong lathe diwakili silinder", shape: { kind: "cylinder", radius: FUNNEL.r, size: [3, FUNNEL.h, 3] } },
  "lampu-kiri": { tier: "exact", shape: { kind: "cylinder", radius: 0.17, size: [0.34, 2.8, 0.34] } },
  "lampu-kanan": { tier: "exact", shape: { kind: "cylinder", radius: 0.17, size: [0.34, 2.8, 0.34] } },
  "kolam": { tier: "approx", error_bound_m: 0.2, approx_reason: "kolam kecil dek diwakili kotak air", shape: { kind: "box", size: [POOL.w, POOL.rimY, POOL.d] } },
};
const frames = [];
for (let F = 0; F < FRAMES; F++) {
  const cam = camAt(F), pp = propPos(F);
  frames.push({ frame: F, cut: false,
    camera: { pos: cam.pos.map(round), target: cam.target.map(round), fov_deg: round(cam.fov), aspect: 0.5625 },
    characters: Object.fromEntries(POSES.map((p) => [p.id, charOf(p.id, p.pose(F), F)])),
    props: Object.fromEntries(Object.entries(pp).map(([id, p]) => [id, { visible: true, pos: p.map(round), rot_deg: [0, 0, 0] }])) });
}
const trace = { schema: "rcm2-trace/1", film_id: manifest.film_id,
  manifest_sha256: manifest.manifest_sha256, scene_sha256: manifest.scene.sha256,
  fps: FPS, total_frames: FRAMES,
  entities: { characters: POSES.map((p) => ({ id: p.id, parts: ["torso", "head", "hand_l", "hand_r", "foot_l", "foot_r"] })),
    props: Object.entries(PROP_SHAPES).map(([id, s]) => ({ id, ...s })) },
  frames };
fs.writeFileSync(process.argv[3], JSON.stringify(trace));
console.log("trace", frames.length, "frame ->", process.argv[3]);
