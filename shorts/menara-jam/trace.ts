// Trace Menara Jam dari fungsi menggambar yang sama: acting.ts + layout.ts camAt.
import * as THREE from "three";
import * as fs from "fs";
import { solvePose, type Pose3 } from "../../kit/character/skeleton";
import { keeperPose, kidPose } from "./acting";
import { camAt, FRAMES, FPS, D_SCALE, TOWER, LAMP_FG, CRATES } from "./layout";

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
const charOf = (pose: Pose3, F: number) => ({ visible: true, parts: partsOf(pose, F),
  face: { expression: `${pose.face.eyes}/${pose.face.mouth}`, blink: (pose.face.blink ?? 0) > 0.5 } });
const PROP_POS: Record<string, number[]> = {
  "menara": [TOWER[0], 6.5, TOWER[1]], "lampu-depan": [LAMP_FG[0], 1.8, LAMP_FG[1]],
  "peti": [CRATES[0], 0.9, CRATES[1]], "gerobak": [4.4, 1.1, 0.9], "bangku": [-4.6, 0.45, -1.6], "tali": [-0.35, 3.8, -3.6],
  "lonceng": [0, 10.65, -7.75], "muka-jam": [0, 8.85, -8.25],
};
const frames = [];
for (let F = 0; F < FRAMES; F++) {
  const cam = camAt(F);
  frames.push({ frame: F, cut: false,
    camera: { pos: cam.pos.map(round), target: cam.target.map(round), fov_deg: round(cam.fov), aspect: 0.5625 },
    characters: { penjaga: charOf(keeperPose(F), F), anak: charOf(kidPose(F), F) },
    props: Object.fromEntries(Object.entries(PROP_POS).map(([id, p]) => [id, { visible: true, pos: p, rot_deg: [0, 0, 0] }])) });
}
const trace = { schema: "rcm2-trace/1", film_id: manifest.film_id,
  manifest_sha256: manifest.manifest_sha256, scene_sha256: manifest.scene.sha256,
  fps: FPS, total_frames: FRAMES,
  entities: { characters: [
      { id: "penjaga", parts: ["torso", "head", "hand_l", "hand_r", "foot_l", "foot_r"] },
      { id: "anak", parts: ["torso", "head", "hand_l", "hand_r", "foot_l", "foot_r"] }],
    props: [
      { id: "menara", tier: "approx", error_bound_m: 0.5, approx_reason: "menara skin parametrik lathe diwakili kotak untuk cek kontak", shape: { kind: "box", size: [5.1, 13, 5.1] } },
      { id: "lampu-depan", tier: "exact", shape: { kind: "cylinder", radius: 0.07, size: [0.14, 3.6, 0.14] } },
      { id: "peti", tier: "approx", error_bound_m: 0.3, approx_reason: "tumpukan peti diwakili satu kotak", shape: { kind: "box", size: [1.9, 1.8, 1.2] } },
      { id: "gerobak", tier: "approx", error_bound_m: 0.3, approx_reason: "gerobak pasar diwakili kotak", shape: { kind: "box", size: [1.9, 2.2, 1.2] } },
      { id: "tali", tier: "exact", shape: { kind: "cylinder", radius: 0.028, size: [0.056, 8.6, 0.056] } },
      { id: "bangku", tier: "approx", error_bound_m: 0.2, approx_reason: "bangku diwakili kotak", shape: { kind: "box", size: [1.9, 0.9, 0.6] } },
      { id: "lonceng", tier: "exact", shape: { kind: "cylinder", radius: 0.58, size: [1.16, 1.16, 1.16] } },
      { id: "muka-jam", tier: "exact", shape: { kind: "cylinder", radius: 1.18, size: [2.36, 2.36, 0.16] } }] },
  frames };
fs.writeFileSync(process.argv[3], JSON.stringify(trace));
console.log("trace", frames.length, "frame ->", process.argv[3]);
