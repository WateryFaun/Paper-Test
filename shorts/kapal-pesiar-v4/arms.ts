// Kapal Pesiar v4 · GERBANG LENGAN — diukur dari segmen asli bahu-siku-tangan
// hasil solvePose kit, di SEMUA frame, untuk SEMUA lengan:
//  1) target tangan dalam jangkauan IK (gap tangan-target <= 1 cm, 0 frame luar jangkauan)
//  2) segmen lengan asli tidak masuk badan sendiri (bean) > 1 cm
//     (55% awal lengan atas keluar dari bahu di dalam bean = pola kit, dikecualikan eksplisit;
//      siku + lengan bawah wajib utuh di luar badan)
//  3) bola tangan/siku tidak masuk kepala sendiri
// Jalankan sendiri: esbuild shorts/kapal-pesiar-v4/arms.ts --bundle --platform=node
//   --outfile=out/kp4-arms.cjs && node out/kp4-arms.cjs
import * as THREE from "three";
import { solvePose, DIM, type Pose3 } from "../../kit/character/skeleton";
import { POSES } from "./acting";
import { camAt, FRAMES, D_SCALE } from "./layout";

const segDist = (p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3) => {
  const ab = b.clone().sub(a);
  const t = Math.min(1, Math.max(0, p.clone().sub(a).dot(ab) / Math.max(1e-9, ab.lengthSq())));
  return { d: p.distanceTo(a.clone().addScaledVector(ab, t)), t };
};
const segSeg = (a1: THREE.Vector3, a2: THREE.Vector3, b1: THREE.Vector3, b2: THREE.Vector3, skipA = 0) => {
  let best = 1e9, bt = 0;
  for (let i = 0; i <= 40; i++) {
    const t = skipA + (1 - skipA) * (i / 40);
    const r = segDist(a1.clone().lerp(a2, t), b1, b2);
    if (r.d < best) { best = r.d; bt = r.t; }
  }
  return { d: best, t: bt };
};
/** jari-jari bean pada t spine 0..1 (profil kit) */
const beanR = (t: number) => DIM.rmax + (DIM.rtop - DIM.rmax) *
  Math.min(1, Math.max(0, (t * DIM.spineLen - DIM.sb) / (DIM.st - DIM.sb)));

export interface ArmReport {
  id: string; side: string; maxTargetGapCm: number; outFrames: number;
  worstPenCm: number; penFrames: number; worstFrame: number;
}
export function measureArms(): ArmReport[] {
  const out: ArmReport[] = [];
  for (const c of POSES) for (const side of ["R", "L"] as const) {
    let maxGap = 0, outF = 0, worstPen = -1e9, penF = 0, worstF = 0;
    for (let F = 0; F < FRAMES; F++) {
      const pose: Pose3 = c.pose(F), cam = camAt(F).pos.map((v) => v / D_SCALE);
      const j = solvePose(pose, new THREE.Vector3(
        cam[0] - pose.hips[0], cam[1] - pose.hips[1] - 1.5, cam[2] - pose.hips[2]).normalize());
      const sh = side === "R" ? j.shoulderR : j.shoulderL;
      const el = side === "R" ? j.elbowR : j.elbowL;
      const ha = side === "R" ? j.handR : j.handL;
      const tg = new THREE.Vector3(...(side === "R" ? pose.handR : pose.handL));
      maxGap = Math.max(maxGap, ha.distanceTo(tg) * D_SCALE * 100);
      if (sh.distanceTo(tg) > (DIM.upperArm + DIM.forearm) * 0.985) outF++;
      const spineA = j.spine(0.05).p, spineB = j.spine(0.85).p;
      const up = segSeg(sh, el, spineA, spineB, 0.55);
      const fo = segSeg(el, ha, spineA, spineB, 0);
      const penBody = Math.max(
        beanR(0.05 + up.t * 0.8) + DIM.stroke - up.d,
        beanR(0.05 + fo.t * 0.8) + DIM.stroke - fo.d);
      const penHead = Math.max(DIM.headR + 0.02 - ha.distanceTo(j.head), DIM.headR - el.distanceTo(j.head));
      const pen = Math.max(penBody, penHead) * D_SCALE * 100;
      if (pen > worstPen) { worstPen = pen; worstF = F; }
      if (pen > 1.0) penF++;
    }
    out.push({ id: c.id, side, maxTargetGapCm: +maxGap.toFixed(2), outFrames: outF,
      worstPenCm: +worstPen.toFixed(2), penFrames: penF, worstFrame: worstF });
  }
  return out;
}
export const armBad = (r: ArmReport[]) => r.filter((x) => x.maxTargetGapCm > 1 || x.outFrames > 0 || x.penFrames > 0);

if (process.argv[1]?.includes("arms")) {
  const r = measureArms(), bad = armBad(r);
  for (const x of r) console.log(
    `${x.id} ${x.side}: gapTarget maks ${x.maxTargetGapCm}cm luarJangkauan ${x.outFrames}f ` +
    `penetrasi maks ${x.worstPenCm}cm (${x.penFrames}f>1cm) frameTerburuk ${x.worstFrame}`);
  console.log(bad.length ? `ARMS FAIL ${bad.length}/${r.length} lengan` : `ARMS PASS ${r.length}/${r.length}`);
  process.exit(bad.length ? 1 : 0);
}
