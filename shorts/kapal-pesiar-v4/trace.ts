// Kapal Pesiar v4 · TRACE — posisi asli tiap frame dari fungsi menggambar yang sama.
// Untuk checker lapisan gerak: kamera, sendi asli (bahu/siku/tangan/target), kaki,
// kepala, ekspresi, subjek pandang. Satuan meter (ruang dek).
// Jalankan: esbuild shorts/kapal-pesiar-v4/trace.ts --bundle --platform=node
//   --outfile=out/kp4-trace.cjs && node out/kp4-trace.cjs > trace.json
import * as THREE from "three";
import { solvePose, type V3 } from "../../kit/character/skeleton";
import { POSES, GAZE } from "./acting";
import { camAt, FRAMES, D_SCALE } from "./layout";

const m = (v: THREE.Vector3 | V3): [number, number, number] => Array.isArray(v)
  ? [v[0] * D_SCALE, v[1] * D_SCALE, v[2] * D_SCALE]
  : [v.x * D_SCALE, v.y * D_SCALE, v.z * D_SCALE];

export function buildTrace() {
  const frames = [];
  for (let F = 0; F < FRAMES; F++) {
    const cam = camAt(F), camD = cam.pos.map((v) => v / D_SCALE);
    const chars = POSES.map((c) => {
      const pose = c.pose(F);
      const j = solvePose(pose, new THREE.Vector3(
        camD[0] - pose.hips[0], camD[1] - pose.hips[1] - 1.5, camD[2] - pose.hips[2]).normalize());
      return {
        id: c.id, gaze: GAZE[c.id], turn: pose.turn,
        hips: m(pose.hips), head: m(j.head),
        shoulderR: m(j.shoulderR), elbowR: m(j.elbowR), handR: m(j.handR), targetR: m(pose.handR),
        shoulderL: m(j.shoulderL), elbowL: m(j.elbowL), handL: m(j.handL), targetL: m(pose.handL),
        footR: m(pose.footR.p), footL: m(pose.footL.p),
        face: { eyes: pose.face.eyes, mouth: pose.face.mouth,
          mouthOpen: pose.face.mouthOpen ?? 0, mouthScale: pose.face.mouthScale ?? 1,
          blink: pose.face.blink ?? 0 },
      };
    });
    frames.push({ frame: F, camera: { pos: cam.pos, target: cam.target, fov: cam.fov, roll: cam.roll }, chars });
  }
  return { scene: "kapal-pesiar-v4", frames: FRAMES, fps: 30, width: 540, height: 960, data: frames };
}

if (process.argv[1]?.includes("trace")) {
  process.stdout.write(JSON.stringify(buildTrace()));
}
