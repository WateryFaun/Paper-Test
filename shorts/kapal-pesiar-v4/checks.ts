// Kapal Pesiar v4 · CHECKS tanpa render — semua diukur dari angka layout/acting yang sama.
//   npx esbuild shorts/kapal-pesiar-v4/checks.ts --bundle --platform=node --outfile=out/kp4-checks.cjs
//   node out/kp4-checks.cjs
// Gerbang: kamera kontinu, kontak tangan/kaki, lengan asli (arms.ts), subjek beat di
// kolom tengah, caption 1 kata menutup 300 frame, ekspresi & gerak tidak membeku.
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, plane, capsuleAir, type P3 } from "../../checkers/contacts";
import { solvePose, type Pose3, type V3 } from "../../kit/character/skeleton";
import { camAt, FRAMES, HEIGHT, WIDTH, D_SCALE, BEATS, WORDS, SUBJECTS, BALCONY,
  plateWAt, glassAt, balconyRailGrip, TABLE } from "./layout";
import { POSES, eaterWPose, eaterMPose, loungerMPose, readerWPose, balcWPose, HAND_R } from "./acting";
import { measureArms, armBad } from "./arms";

const m = (p: V3 | THREE.Vector3): P3 => Array.isArray(p)
  ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE]
  : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE];
const joints = (pose: Pose3, F: number) => {
  const c = camAt(F).pos.map((v) => v / D_SCALE);
  return solvePose(pose, new THREE.Vector3(c[0] - pose.hips[0], c[1] - pose.hips[1] - 1.5, c[2] - pose.hips[2]).normalize());
};
const ANKLE = 0.034 * D_SCALE;
const poseOf = (id: string) => POSES.find((p) => p.id === id)!.pose;

const cam = checkCamera({ frames: FRAMES, height: HEIGHT, shot: camAt, cuts: [], limits: { maxCuts: 0 } });

const con = checkContacts({ frames: FRAMES,
  touches: [
    { name: "ujung sendok perempuan makan di atas makanan piring (awal suapan)", from: 0, to: 14,
      point: (F) => { const h = m(joints(eaterWPose(F), F).handR); return [h[0] + 0.3, h[1] + 0.02, h[2] - 0.42] as P3; }, radius: 0.05,
      surface: plane(plateWAt()[1] + 0.08), maxGap: 0.1 },
    { name: "tangan pria santai menggenggam gelas (sebelum angkat)", from: 166, to: BEATS.glassLift[0],
      point: (F) => m(joints(loungerMPose(F), F).handR), radius: HAND_R,
      surface: plane(glassAt()[1] - 0.04), maxGap: 0.06 },
    { name: "tangan kiri perempuan balkon di rel kaca balkon",
      point: (F) => m(joints(balcWPose(F), F).handL), radius: HAND_R,
      surface: plane(balconyRailGrip()[1]), maxGap: 0.03 },
  ],
  feet: [
    { name: "kaki tumpuan perempuan balkon di lantai balkon",
      foot: (F) => m(balcWPose(F).footR.p), ground: BALCONY.floorY + ANKLE, tol: 0.01 },
    { name: "kaki tumpuan anak pagar di dek",
      foot: (F) => m(poseOf("anak-pagar")(F).footR.p), ground: ANKLE, tol: 0.01 },
    { name: "kaki tumpuan perempuan pagar di dek",
      foot: (F) => m(poseOf("perempuan-pagar")(F).footL.p), ground: ANKLE, tol: 0.01 },
    { name: "kaki perempuan makan menapak dek",
      foot: (F) => m(eaterWPose(F).footR.p), ground: ANKLE, tol: 0.01 },
  ],
  clear: [
    { name: "badan perempuan makan vs meja makan (>=3cm)",
      air: (F) => { const h = m(eaterWPose(F).hips);
        return capsuleAir({ x: h[0], z: h[2], y0: 0, y1: 1.6, r: 0.19 },
          { x: TABLE.at[0], z: TABLE.at[2], y0: 0, y1: TABLE.topY, r: TABLE.r }); },
      minAir: 0.03 },
  ],
});

const arms = measureArms(), bad = armBad(arms);
const armLines = arms.map((x) =>
  `${x.id} ${x.side}: gapTarget ${x.maxTargetGapCm}cm penBadan ${x.worstPenCm}cm luarJangkauan ${x.outFrames}f`);

// subjek beat di kolom tengah saat ditahan (proyeksi kamera asli)
const subjectLines: string[] = []; let subjectsPass = true;
for (const s of SUBJECTS) {
  let worst = 0;
  for (let F = s.hold[0]; F <= s.hold[1]; F++) {
    const c = camAt(F);
    const camObj = new THREE.PerspectiveCamera(c.fov, WIDTH / HEIGHT, 0.05, 100);
    camObj.position.set(...c.pos); camObj.lookAt(...c.target); camObj.updateMatrixWorld();
    const p = new THREE.Vector3(...s.at).project(camObj);
    worst = Math.max(worst, Math.abs(p.x));
  }
  const pass = worst <= 0.35; subjectsPass &&= pass;
  subjectLines.push(`SUBJEK ${s.id} f${s.hold[0]}-${s.hold[1]}: |x| layar maks ${worst.toFixed(3)} (<=0.35) -> ${pass ? "PASS" : "FAIL"}`);
}

// caption: 1 kata, menutup semua frame tanpa celah/tumpang tindih
let captionPass = WORDS[0].f0 === 0 && WORDS[WORDS.length - 1].f1 === FRAMES;
for (let i = 1; i < WORDS.length; i++) captionPass &&= WORDS[i].f0 === WORDS[i - 1].f1;
const captionLine = `CAPTION ${WORDS.length} kata 1-kata hard-swap menutup f0-${FRAMES}: ${captionPass ? "PASS" : "FAIL"}`;

// tidak membeku + ekspresi bergerak: rentang gerak tangan/pinggul & mulut tiap karakter
const lifeLines: string[] = []; let lifePass = true;
for (const c of POSES) {
  let handTravel = 0, mouthMin = 9, mouthMax = -9, prevR: V3 | null = null, prevL: V3 | null = null;
  for (let F = 0; F < FRAMES; F += 3) {
    const p = c.pose(F);
    if (prevR && prevL) handTravel +=
      Math.hypot(p.handR[0] - prevR[0], p.handR[1] - prevR[1], p.handR[2] - prevR[2]) +
      Math.hypot(p.handL[0] - prevL[0], p.handL[1] - prevL[1], p.handL[2] - prevL[2]);
    prevR = p.handR; prevL = p.handL;
    const mo = (p.face.mouthOpen ?? 0) + (p.face.mouthScale ?? 1);
    mouthMin = Math.min(mouthMin, mo); mouthMax = Math.max(mouthMax, mo);
  }
  const pass = handTravel > 0.5 && mouthMax - mouthMin > 0.05; lifePass &&= pass;
  lifeLines.push(`HIDUP ${c.id}: perjalanan kedua tangan ${(handTravel * D_SCALE).toFixed(2)}m rentang ekspresi ${(mouthMax - mouthMin).toFixed(2)} -> ${pass ? "PASS" : "FAIL"}`);
}

// aksi hero terbaca dari angka pose: sendok naik, cangkir toast naik, gelas ke mulut,
// tangan membalik halaman menyeberang, tangan melambai di atas kepala
const hero: [string, boolean, string][] = [];
{
  const spoonY = (F: number) => m(eaterWPose(F).handR)[1];
  hero.push(["sendok naik piring->mulut", spoonY(36) - spoonY(8) > 0.22, `${(spoonY(36) - spoonY(8)).toFixed(2)}m`]);
  const cupY = (F: number) => m(eaterMPose(F).handR)[1];
  hero.push(["cangkir toast terangkat", cupY(84) - cupY(50) > 0.3, `${(cupY(84) - cupY(50)).toFixed(2)}m`]);
  const g135 = m(loungerMPose(190).handR), hipsA = m(loungerMPose(190).hips);
  hero.push(["gelas di depan mulut (bukan pipi)", Math.abs(g135[0] - hipsA[0]) < 0.22 && g135[2] - hipsA[2] > 0.12,
    `dx ${Math.abs(g135[0] - hipsA[0]).toFixed(2)}m dz ${(g135[2] - hipsA[2]).toFixed(2)}m`]);
  let pageTravel = 9; for (let F = 90; F < 180; F++) pageTravel = Math.min(pageTravel, m(readerWPose(F).handL)[0]);
  hero.push(["tangan membalik halaman menyeberang buku", m(readerWPose(126).handL)[0] - pageTravel > 0.12,
    `${(m(readerWPose(126).handL)[0] - pageTravel).toFixed(2)}m`]);
  const waveHand = m(balcWPose(240).handR), balcHips = m(balcWPose(240).hips);
  hero.push(["tangan melambai di atas kepala", waveHand[1] - balcHips[1] > 0.8,
    `${(waveHand[1] - balcHips[1]).toFixed(2)}m di atas pinggul`]);
}
const heroLines = hero.map(([n, ok, v]) => `AKSI ${n}: ${v} -> ${ok ? "PASS" : "FAIL"}`);
const heroPass = hero.every((h) => h[1]);

const pass = cam.pass && con.pass && !bad.length && subjectsPass && captionPass && lifePass && heroPass;
console.log(["CAMERA", ...cam.lines, "", "CONTACTS", ...con.lines, "",
  "ARMS (bahu-siku-tangan-target, segmen asli vs badan/kepala sendiri)", ...armLines, "",
  ...subjectLines, captionLine, "", ...heroLines, "", ...lifeLines, "",
  `RESULT: ${pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(pass ? 0 : 1);
