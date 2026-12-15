// Menara Jam · AKTING: pose sistem karakter Wink (rig/ekspresi kit), fungsi murni frame.
// Tiga beat: penjaga menarik tali lonceng tiga kali -> lonceng bunyi, jarum jam
// berputar, merpati beterbangan -> penjaga bangga, anak bersorak.
import { local, type Face, type Pose3, type V3 } from "../../kit/character/skeleton";
import { blinkAt, clamp, smooth } from "../../kit/character/motion";
import { D_SCALE, KEEPER, KID, BEATS } from "./layout";

interface K { x: number; z: number; hipsY?: number; turn: number; lean?: [number, number]; bend?: [number, number];
  headTilt?: number; headTurn?: number; handR?: V3; handL?: V3; footR?: V3; footL?: V3; toeR?: number; toeL?: number; face: Face }
const pose = (p: K): Pose3 => {
  const hips: V3 = [p.x / D_SCALE, p.hipsY ?? 1.21, p.z / D_SCALE];
  const foot = (o: V3, toe = 0) => ({ p: local([p.x / D_SCALE, 0, p.z / D_SCALE], p.turn, o[0], o[1] + 0.034, o[2]), heading: p.turn, toe });
  return { hips, turn: p.turn, lean: p.lean, bend: p.bend,
    head: { tilt: p.headTilt ?? 0, turn: p.headTurn ?? 0 },
    footR: foot(p.footR ?? [0.3, 0, 0.05], p.toeR), footL: foot(p.footL ?? [-0.34, 0, 0.14], p.toeL),
    handR: local(hips, p.turn, ...(p.handR ?? [0.55, 0.25, 0.15])),
    handL: local(hips, p.turn, ...(p.handL ?? [-0.55, 0.25, 0.15])), face: p.face };
};

// Ekspresi mengikuti kegiatan tiap beat (Watery 2026-12-15): bukan senyum
// tetap, bukan stiker diam. Komponen mata/alis/mulut berubah bertahap
// mengikuti tenaga tarikan dan tempo beat; pergantian bentuk mata/mulut
// terjadi di tengah kedip, skala mulut dan alis diinterpolasi kontinu.
const WOW: Face = { eyes: "big", mouth: "o", mouthOpen: 1.5, mouthScale: 1.35, brows: { ang: 0.5, height: 0.17 }, look: [0, -1] };
const AWE: Face = { eyes: "O", mouth: "smile", mouthScale: 1.05, brows: { ang: 0.22, height: 0.08 } };
const PROUD: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.85, mouthScale: 1.1, brows: { ang: 0.2, height: 0.07 } };
const CHEER: Face = { eyes: "big", mouth: "laugh", mouthOpen: 0.9, mouthScale: 1.15, brows: { ang: 0.28, height: 0.1 } };
const CURIOUS: Face = { eyes: "O", mouth: "o", mouthOpen: 0.22, mouthScale: 0.7, brows: { ang: 0.18, height: 0.08 } };
const WORRIED: Face = { eyes: "O", mouth: "wavy", mouthScale: 0.85, brows: { ang: 0.3, height: 0.06 } };
const TIRED: Face = { eyes: "moon", lid: 0.18, mouth: "wavy", mouthScale: 0.9, brows: { ang: 0.28, height: 0.03 } };
/** campur dua wajah kontinu: angka diinterpolasi, bentuk mata/mulut berganti di tengah kedip */
const mixFace = (a: Face, b: Face, k: number): Face => {
  const q = clamp(k), m = (x = 0, y = 0) => x + (y - x) * q;
  return { eyes: q < 0.5 ? a.eyes : b.eyes, lid: m(a.lid ?? 0.5, b.lid ?? 0.5),
    mouth: q < 0.5 ? a.mouth : b.mouth, mouthScale: m(a.mouthScale ?? 1, b.mouthScale ?? 1),
    mouthOpen: m(a.mouthOpen ?? 0, b.mouthOpen ?? 0), mouthTilt: m(a.mouthTilt ?? 0, b.mouthTilt ?? 0),
    brows: { ang: m(a.brows?.ang ?? 0, b.brows?.ang ?? 0), height: m(a.brows?.height ?? 0, b.brows?.height ?? 0) },
    blink: q > 0 && q < 1 ? Math.max(0, 1 - Math.abs(q - 0.5) * 5) : 0 };
};
/** tenaga wajah kontinu antar tarikan: naik saat menarik, turun ke sisa lelah, tidak jatuh 1 frame */
const facePull = (f: number): number => {
  if (f >= BEATS.pullEnd) return Math.max(0, 0.277 - (f - BEATS.pullEnd) / 40); // lepas tenaga kontinu, tanpa lompat
  const i = Math.min(2, Math.floor(f / 32)), u = (f % 32) / 32, depth = 0.55 + i * 0.22;
  const shape = u < 0.55 ? smooth(u / 0.55) : 1 - smooth((u - 0.55) / 0.45);
  return depth * (0.28 + 0.72 * shape);
};

/** tarikan tali: 0..1, tiga tarikan makin dalam sampai frame 96 */
export const pullAt = (f: number): number => {
  if (f >= BEATS.pullEnd) return Math.max(0, 0.99 - (f - BEATS.pullEnd) / 16);
  const cyc = f / 32, i = Math.floor(cyc), u = cyc - i;
  const depth = 0.55 + i * 0.22;
  return depth * (u < 0.55 ? smooth(u / 0.55) : 1 - smooth((u - 0.55) / 0.45) * 0.18);
};
/** ayunan lonceng sesudah bunyi: besar lalu mereda, tidak berhenti mendadak */
export const bellAt = (f: number): number =>
  f < BEATS.ring ? pullAt(f) * 0.06
    : Math.sin((f - BEATS.ring) * 0.21) * 0.5 * Math.exp(-(f - BEATS.ring) / 130) + 0.02 * Math.sin(f * 0.05);
/** jarum jam: diam sebelum bunyi, berputar cepat sesudahnya lalu normal */
export const clockAt = (f: number): number =>
  f < BEATS.ring ? 0.9 : 0.9 + (1 - Math.exp(-(f - BEATS.ring) / 38)) * Math.PI * 4 + Math.max(0, f - 210) * 0.004;

export function keeperPose(f: number): Pose3 {
  const pull = pullAt(f);
  const wowK = clamp((f - BEATS.ring) / 12) * (1 - clamp((f - BEATS.proud + 18) / 22));
  const proudK = clamp((f - BEATS.proud) / 16);
  // wajah penjaga mengikuti tenaga mutlak tarikan (makin dalam makin
  // tegang), lelah kecewa sesudah tarikan gagal, kaget saat bunyi yang
  // mereda jadi kagum, lalu tertawa bangga
  const fp = facePull(f), cyc = Math.min(2, Math.floor(f / 32)), u = (f % 32) / 32;
  const tremK = Math.sin(f * 1.9) * fp; // getar usaha: terbaca di layar, bukan angka kecil
  const strainNow: Face = { eyes: fp > 0.45 ? "chevron" : "moon", lid: 0.25 + fp * 0.3, mouth: "teeth",
    mouthOpen: 0.32 + fp * 0.18, mouthScale: 0.95 + fp * 0.75 + tremK * 0.06, mouthTilt: -0.1 * fp + tremK * 0.03,
    eyesY: 0.03 * fp, brows: { ang: -0.25 - fp * 0.65, height: -0.03 - fp * 0.09 + tremK * 0.012 } };
  const tiredK = Math.max(cyc < 2 ? clamp((u - 0.72) / 0.16) * (1 - clamp((u - 0.88) / 0.12)) : 0, cyc > 0 && u < 0.18 ? (1 - u / 0.18) * 0.45 : 0);
  const pullFace = mixFace(strainNow, TIRED, tiredK);
  const aweK = clamp((f - 145) / 30);
  const ringFace = mixFace(mixFace(pullFace, WOW, wowK), AWE, aweK * wowK);
  const laughPulse = 0.7 + Math.max(0, Math.sin((f - BEATS.proud) * 0.28)) * 0.3;
  const mixedK = mixFace(ringFace, PROUD, proudK);
  const liveK = wowK * (1 - proudK);
  const face = { ...mixedK, ...(proudK >= 1 ? { mouthOpen: laughPulse } : {}),
    ...(liveK > 0.05 ? (() => { const k = clamp((liveK - 0.05) / 0.5), sw = Math.sin((f - BEATS.ring) * 0.21);
      const b0 = mixedK.brows ?? { ang: 0, height: 0 };
      return { mouthOpen: (mixedK.mouthOpen ?? 0) + (1.1 + Math.abs(sw) * 0.6 - (mixedK.mouthOpen ?? 0)) * k,
        brows: { ang: b0.ang + (0.45 + sw * 0.12 - b0.ang) * k, height: b0.height + (0.15 + Math.abs(sw) * 0.05 - b0.height) * k },
        look: [sw * k, -k] as [number, number] }; })() : {}),
    ...(proudK >= 1 ? { brows: { ang: 0.25 + Math.sin((f - BEATS.proud) * 0.28) * 0.15, height: 0.09 + Math.max(0, Math.sin((f - BEATS.proud) * 0.28)) * 0.06 },
      eyesY: Math.sin((f - BEATS.proud) * 0.28) * 0.02 } : {}),
    blink: Math.max(mixedK.blink ?? 0, blinkAt(f, [30, 62, 90, 150, 240, 272])) };
  // tangan menggenggam tali di depan atas, turun saat menarik; lepas ke atas saat kaget; jempol ke kamera saat bangga
  const gripY = 1.55 - pull * 0.85, gripZ = 0.42 + pull * 0.18;
  const mixV = (a: V3, b: V3, k: number): V3 => [a[0]+(b[0]-a[0])*k, a[1]+(b[1]-a[1])*k, a[2]+(b[2]-a[2])*k];
  const bellSwing = Math.sin(Math.max(0, f - BEATS.ring) * 0.21) * Math.exp(-Math.max(0, f - BEATS.ring) / 130);
  const pump = proudK > 0 ? Math.max(0, Math.sin((f - BEATS.proud) * 0.14)) * 0.14 : 0;
  const handR: V3 = mixV(mixV([0.16, gripY, gripZ], [0.78, 1.85 + bellSwing * 0.12, 0.1], wowK),
    [0.55, 1.5 + pump, 0.55], proudK);
  const handL: V3 = mixV(mixV([-0.16, gripY - 0.28, gripZ], [-0.78, 1.8 - bellSwing * 0.12, 0.1], wowK),
    [-0.62, 0.55, 0.3], proudK);
  const gazeK = wowK * (1 - proudK); // 0 pandang tali, 1 pandang lonceng/jam
  return pose({ x: KEEPER[0], z: KEEPER[1], turn: 0.32 + gazeK * 2.2 - proudK * 0.5,
    hipsY: 1.21 - pull * 0.13 + proudK * 0.03,
    lean: [0, -pull * 0.34 + gazeK * 0.2 + proudK * 0.06],
    bend: [0, pull * 0.22],
    headTilt: pull * 0.12 * (1 - gazeK), headTurn: mixV([0.2,0,0],[2.95,0,0],gazeK)[0] * (1-proudK) + proudK * 1.17,
    handR, handL,
    footR: [0.34, 0, -0.28 - pull * 0.1], footL: [-0.36, 0, 0.34],
    toeR: 0.15, face });
}

export function kidPose(f: number): Pose3 {
  // Gerak anak selalu beralasan scene, tidak ada idle acak:
  // beat tarik: berdiri menonton penjaga, tangan terkatup, kaki menapak;
  // beat bunyi: berputar menengadah ke lonceng, satu tangan menunjuk;
  // beat bangga: bersorak melompat ke arah penjaga, kaki lepas tanah hanya saat lompat.
  const ringK = clamp((f - BEATS.ring) / 10);
  const cheerK = clamp((f - BEATS.proud) / 14);
  const jump = cheerK > 0 ? Math.abs(Math.sin((f - BEATS.proud) * 0.22)) * 0.16 * cheerK : 0;
  const pull = pullAt(f); // anak mengikuti tiap tarikan: badan condong, tangan terkatup naik-turun bersama tali
  const bellSwing = Math.sin(Math.max(0, f - BEATS.ring) * 0.21) * Math.exp(-Math.max(0, f - BEATS.ring) / 130);
  // wajah anak mengikuti kegiatan: penasaran menonton, ikut tegang di
  // puncak tiap tarikan, khawatir sesudah tarikan gagal, kaget kagum
  // saat bunyi yang mereda, sorak gembira mengikuti lompatan di akhir
  const fp = facePull(f), cyc = Math.min(2, Math.floor(f / 32)), u = (f % 32) / 32;
  const tremK = Math.sin(f * 1.9 + 1) * fp;
  const tenseNow: Face = { eyes: fp > 0.55 ? "chevron" : "moon", lid: 0.35 + fp * 0.3, mouth: "teeth",
    mouthOpen: 0.35 + fp * 0.15, mouthScale: 0.85 + fp * 0.55 + tremK * 0.05, mouthTilt: tremK * 0.03,
    eyesY: 0.02 * fp, brows: { ang: -0.18 - fp * 0.5, height: -0.02 - fp * 0.07 + tremK * 0.01 } };
  const worriedK = Math.max(cyc < 2 ? clamp((u - 0.74) / 0.14) * (1 - clamp((u - 0.88) / 0.12)) : 0, cyc > 0 && u < 0.18 ? (1 - u / 0.18) * 0.4 : 0);
  const watchFace = mixFace(mixFace(CURIOUS, tenseNow, clamp((fp - 0.3) / 0.35)), WORRIED, worriedK);
  const aweK = clamp((f - 142) / 30);
  const ringFace = mixFace(mixFace(watchFace, WOW, ringK), AWE, aweK * ringK);
  const cheerPulse = 0.65 + Math.abs(Math.sin((f - BEATS.proud) * 0.22)) * 0.35;
  const mixed = mixFace(ringFace, CHEER, cheerK);
  const face = { ...mixed, ...(cheerK >= 1 ? { mouthOpen: cheerPulse } : {}),
    ...(ringK > 0.05 && cheerK < 0.95 ? (() => { const k = clamp((ringK - 0.05) / 0.5) * (1 - cheerK), sw = Math.sin((f - BEATS.ring) * 0.21);
      const b0 = mixed.brows ?? { ang: 0, height: 0 };
      return { mouthOpen: (mixed.mouthOpen ?? 0) + (1.05 + Math.abs(sw) * 0.55 - (mixed.mouthOpen ?? 0)) * k,
        brows: { ang: b0.ang + (0.42 + sw * 0.12 - b0.ang) * k, height: b0.height + (0.14 + Math.abs(sw) * 0.05 - b0.height) * k },
        look: [sw * k, -k] as [number, number] }; })() : {}),
    ...(cheerK >= 1 ? { brows: { ang: 0.3 + Math.abs(Math.sin((f - BEATS.proud) * 0.22)) * 0.18, height: 0.1 + Math.abs(Math.sin((f - BEATS.proud) * 0.22)) * 0.06 },
      eyesY: -Math.abs(Math.sin((f - BEATS.proud) * 0.22)) * 0.025 } : {}),
    blink: Math.max(mixed.blink ?? 0, blinkAt(f, [26, 58, 86, 118, 228, 262])) };
  const mix = (a: number, b: number, k: number) => a + (b - a) * k;
  return pose({ x: KID[0], z: KID[1],
    // badan: menghadap penjaga -> berputar ke lonceng -> kembali ke penjaga saat sorak
    turn: mix(mix(-1.15, -2.3, ringK), -1.15, cheerK),
    hipsY: 0.94 + jump,
    lean: [0, -pull * 0.1 * (1 - ringK) + ringK * 0.18 * (1 - cheerK) + cheerK * 0.05],
    headTilt: 0,
    // arah pandang kepala: penjaga (beat tarik) -> lonceng (bunyi) -> penjaga (sorak)
    headTurn: mix(mix(-1.35, -2.6, ringK), -1.35, cheerK),
    handR: [mix(mix(0.18, 0.55, ringK), 0.7, cheerK),
      mix(mix(0.62 + pull * 0.16, 1.55 + bellSwing * 0.1, ringK), 1.8, cheerK),
      mix(mix(0.42, 0.45, ringK), 0.1, cheerK)],
    handL: [mix(mix(-0.18, -0.45, ringK), -0.7, cheerK),
      mix(mix(0.62 + pull * 0.16, 0.5, ringK), 1.8, cheerK),
      mix(mix(0.42, 0.2, ringK), 0.1, cheerK)],
    footR: [0.3, jump * 0.7, 0.1], footL: [-0.3, jump * 0.7, 0.12],
    face });
}
