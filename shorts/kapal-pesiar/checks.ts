// Kapal Pesiar Santai · CHECKS tanpa render: jalur kamera + kontak gag di semua frame.
//   npx esbuild shorts/kapal-pesiar/checks.ts --bundle --platform=node --outfile=out/kp-checks.cjs && node out/kp-checks.cjs
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, plane, type P3 } from "../../checkers/contacts";
import { solvePose, type Pose3, type V3 } from "../../kit/character/skeleton";
import { camAt, FRAMES, HEIGHT, D_SCALE, plateAt, glassAt, balconyRailGrip, BEATS } from "./layout";
import { eaterWPose, loungerMPose, balcWPose, HAND_R } from "./acting";

const m = (p: V3 | THREE.Vector3): P3 => (Array.isArray(p)
  ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE]
  : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE]);
const joints = (pose: Pose3, F: number) => {
  const c = camAt(F).pos.map((v) => v / D_SCALE);
  return solvePose(pose, new THREE.Vector3(c[0] - pose.hips[0], c[1] - pose.hips[1] - 1.5, c[2] - pose.hips[2]).normalize());
};
const ANKLE = 0.034 * D_SCALE;

const cam = checkCamera({ frames: FRAMES, height: HEIGHT, shot: camAt, cuts: [], limits: { maxCuts: 0 } });
const con = checkContacts({ frames: FRAMES,
  touches: [
    { name: "tangan perempuan makan di piring (awal suapan)", from: 0, to: BEATS.eatSpoon[0],
      point: (F) => m(joints(eaterWPose(F), F).handR), radius: HAND_R,
      surface: plane(plateAt()[1]), maxGap: 0.03 },
    { name: "tangan pria santai menggenggam gelas (awal angkat)", from: 100, to: BEATS.glassLift[0] - 8,
      point: (F) => m(joints(loungerMPose(F), F).handR), radius: HAND_R,
      surface: plane(glassAt()[1] - 0.08), maxGap: 0.12 },
    { name: "tangan kiri perempuan balkon di rel balkon",
      point: (F) => m(joints(balcWPose(F), F).handL), radius: HAND_R,
      surface: plane(balconyRailGrip()[1]), maxGap: 0.03 },
  ],
  feet: [
    { name: "kaki perempuan balkon menapak lantai balkon", foot: (F) => m(balcWPose(F).footR.p), ground: 3.05 + ANKLE },
  ],
  clear: [],
});
console.log(["CAMERA", ...cam.lines, "", "CONTACTS", ...con.lines, "", `RESULT: ${cam.pass && con.pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(cam.pass && con.pass ? 0 : 1);
