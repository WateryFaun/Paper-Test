// Kapal Pesiar v4 · ACTING — pose tiap karakter fungsi murni frame, sistem kit Wink.
// Gerak relevan kegiatan: menyuap, toast, meneguk, membaca, berjalan bawa nampan,
// menunjuk pulau, melambai. Napas/ayun kapal kecil; tidak ada gerak acak.
// Target tangan dari layout.ts (kontak satu sumber); semua target dalam jangkauan IK
// dan segmen lengan asli di luar badan — dibuktikan arms.ts di semua frame.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { stepWalk, blinkAt, faceChange, ramp, mix, mix3, type StepPlan } from "../../kit/character/motion";
import { styleOf } from "./cast";
import { BEATS, EATER_W_AT, EATER_M_AT, SEAT_Y, LOUNGE_A, LOUNGE_B, KID_AT, RAIL_W_AT,
  WAITER_FROM, WAITER_TO, BALC_W_AT, BALC_M_AT, BALC_KID_AT, UPPER_W_AT, UPPER_M_AT,
  CAFE_W_AT, CAFE_M_AT, plateWAt, glassAt, bookAt, balconyRailGrip, m2D, D_SCALE, type V3m } from "./layout";

export const HAND_R = 0.08 * D_SCALE; // jari-jari bola tangan (m)
const D3 = (p: V3m): V3 => [m2D(p[0]), m2D(p[1]), m2D(p[2])];
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** napas + ayun kapal: badan hidup terus, amplitudo kecil (D) */
const sway = (f: number, ph: number): V3 => [0.03 * Math.sin(f / 23 + ph), 0.02 * Math.sin(f / 17 + ph * 2), 0.018 * Math.sin(f / 29 + ph)];
const mouthOf = (hips: V3, turn: number): V3 => local(hips, turn, 0.08, 1.34, 0.6);

// ---------- stance tumpuan beban: berat satu kaki, kaki bebas jinjit ----------
type Stance = { at: V3; turn: number; weight?: 1 | -1; lean?: [number, number]; bend?: [number, number];
  head?: Pose3["head"]; handR: V3; handL: V3; elbowR?: V3; elbowL?: V3; face: Face };
const FREE_TOE = 0.45, FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1, c = local(o.at, g, 0.1 * w, 0, 0);
  const floor: V3 = [o.at[0], o.at[1] - 1.21 + 0.034, o.at[2]];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w };
  const free = { p: local(floor, g, -0.38 * w, FREE_TOE_LIFT, 0.22), heading: g + 0.55 * w, toe: FREE_TOE };
  const kneeA = dl(g, 0.9 * w, 0, 0.45), kneeB = dl(g, -0.25 * w, 0, 1);
  return { hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head,
    footR: w > 0 ? support : free, footL: w > 0 ? free : support,
    kneePoleR: w > 0 ? kneeA : kneeB, kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handR, handL: o.handL,
    elbowPoleR: o.elbowR ?? dl(g, 2.2, -0.5, -0.9), elbowPoleL: o.elbowL ?? dl(g, -2.2, -0.5, -0.9),
    face: o.face };
}
/** duduk kursi: pinggul di dudukan, kedua kaki menapak lantai di depan */
function seated(at: V3m, seatY: number, turn: number, o: Partial<Stance> & { handR: V3; handL: V3; face: Face }): Pose3 {
  const hips: V3 = [m2D(at[0]), m2D(seatY) + 0.06, m2D(at[2])];
  const foot = (side: number) => ({ p: local([hips[0], 0.034, hips[2]], turn, 0.3 * side, 0, 0.72), heading: turn + 0.15 * side });
  return { hips, turn, lean: o.lean ?? [0, 0.06], bend: o.bend, head: o.head,
    footR: foot(1), footL: foot(-1), kneePoleR: dl(turn, 0.3, 0.4, 1), kneePoleL: dl(turn, -0.3, 0.4, 1),
    handR: o.handR, handL: o.handL,
    elbowPoleR: o.elbowR ?? dl(turn, 2.4, -0.4, -1), elbowPoleL: o.elbowL ?? dl(turn, -2.4, -0.4, -1),
    face: o.face };
}
/** bersandar bangku santai: pinggul rendah, badan condong belakang, kaki lurus di bangku */
function reclined(at: V3m, seatY: number, o: Partial<Stance> & { handR: V3; handL: V3; face: Face }): Pose3 {
  const hips: V3 = [m2D(at[0]), m2D(seatY) + 0.1, m2D(at[2])];
  const foot = (side: number) => ({ p: [hips[0] + 0.27 * side, m2D(seatY) + 0.14, hips[2] + 1.8] as V3, heading: 0.1 * side, toe: 0.5 });
  return { hips, turn: 0.1, lean: o.lean ?? [0, -0.26], bend: [0, -0.1], head: o.head,
    footR: foot(1), footL: foot(-1), kneePoleR: dl(0, 0.2, 1, 0.4), kneePoleL: dl(0, -0.2, 1, 0.4),
    handR: o.handR, handL: o.handL,
    elbowPoleR: dl(0, 2.4, -0.4, -1), elbowPoleL: dl(0, -2.4, -0.4, -1), face: o.face };
}
const hipsSeat = (at: V3m): V3 => [m2D(at[0]), m2D(SEAT_Y) + 0.06, m2D(at[2])];
const hipsStand = (at: V3m): V3 => [m2D(at[0]), m2D(at[1]) + 1.21, m2D(at[2])];

// ---------- beat 1: pasangan makan ----------
export function eaterWPose(f: number): Pose3 {
  const hips0 = hipsSeat(EATER_W_AT), turn = 0.65;
  const spoon = ramp(f, BEATS.spoon[0], BEATS.spoon[1]) * (1 - ramp(f, 66, 88));
  const plate = D3(plateWAt()); plate[1] += m2D(HAND_R) + 0.03;
  const handL = mix3(plate, mouthOf(hips0, turn), spoon);
  handL[1] += 0.2 * Math.sin(spoon * Math.PI); handL[2] += 0.14 * Math.sin(spoon * Math.PI);
  const handR = local(hips0, turn, 0.64, 0.4, 0.5);
  const smile = ramp(f, 60, 74);
  let face = faceChange(
    { eyes: "moon", lid: 0.5, mouth: "o", mouthOpen: 0.55, brows: { ang: 0.08, height: 0.03 }, eyesY: 0.06 },
    { eyes: "arc", mouth: "laugh", mouthOpen: 0.75, brows: { ang: 0.18, height: 0.08 }, eyesY: 0.02 }, smile);
  face = { ...face, blink: blinkAt(f, [16, 120, 224]) };
  const p = seated(EATER_W_AT, SEAT_Y, turn, { handR, handL, face,
    head: { turn: mix(0.28, -0.3, smile), tilt: 0.07 * Math.sin(f / 19), dy: 0.02 * Math.sin(f / 13) } });
  p.hips = add(p.hips, sway(f, 0.4)); return p;
}
export function eaterMPose(f: number): Pose3 {
  const hips0 = hipsSeat(EATER_M_AT), turn = -0.55;
  const toast = ramp(f, BEATS.toast[0], BEATS.toast[0] + 14) * (1 - ramp(f, BEATS.toast[1], BEATS.toast[1] + 16));
  const handR = mix3(local(hips0, turn, 0.56, 0.42, 0.55), local(hips0, turn, 0.46, 1.22, 0.58), toast);
  const handL = local(hips0, turn, -0.58, 0.4, 0.52);
  let face = faceChange(
    { eyes: "moon", lid: 0.4, mouth: "smile", brows: { ang: 0.08, height: 0.03 }, eyesY: 0.03 },
    { eyes: "arc", mouth: "laugh", mouthOpen: 0.7, brows: { ang: 0.16, height: 0.07 }, eyesY: 0.02 }, toast);
  face = { ...face, blink: blinkAt(f, [44, 158, 262]) };
  const p = seated(EATER_M_AT, SEAT_Y, turn, { handR, handL, face,
    head: { turn: mix(-0.32, 0.05, toast), tilt: 0.06 * Math.sin(f / 21 + 2), dy: 0.018 * Math.sin(f / 15) } });
  p.hips = add(p.hips, sway(f, 1.7)); return p;
}

// ---------- beat 2: bangku santai ----------
export function loungerMPose(f: number): Pose3 {
  const hips0: V3 = [m2D(LOUNGE_A.at[0]), m2D(LOUNGE_A.seatY) + 0.1, m2D(LOUNGE_A.at[2])];
  const reach = ramp(f, BEATS.glassReach[0], BEATS.glassReach[1]) * (1 - ramp(f, 182, 202));
  const lift = ramp(f, BEATS.glassLift[0], BEATS.glassLift[1]) * (1 - ramp(f, BEATS.glassDown[0], BEATS.glassDown[1]));
  const glass = D3(glassAt());
  const restR = local(hips0, 0.1, 0.68, 0.34, 0.32);
  const handR = mix3(mix3(restR, glass, reach), local(hips0, 0.1, 0.14, 1.32, 0.34), lift);
  handR[1] += 0.14 * Math.sin(lift * Math.PI);
  const handL = local(hips0, 0.1, -0.68, 0.32, 0.3);
  let face = faceChange(
    { eyes: "arc", mouth: "smile", brows: null, eyesY: 0.02 },
    { eyes: "moon", lid: 0.65, mouth: "o", mouthOpen: 0.5, brows: { ang: 0.14, height: 0.06 }, eyesY: 0.04 }, lift);
  face = { ...face, blink: blinkAt(f, [70, 206, 284]) };
  const p = reclined(LOUNGE_A.at, LOUNGE_A.seatY, { handR, handL, face,
    head: { turn: mix(0.3, -0.08, lift), tilt: 0.07 * Math.sin(f / 25), dy: 0.02 * Math.sin(f / 18) } });
  p.hips = add(p.hips, sway(f, 2.9)); return p;
}
export function readerWPose(f: number): Pose3 {
  const book = D3(bookAt());
  const page = Math.max(0, Math.sin(f / 27)) ** 3; // membalik halaman berkala
  const handR = mix3([book[0] - 0.24, book[1] + 0.03, book[2]], [book[0] - 0.1, book[1] + 0.28, book[2] + 0.08], page);
  const handL: V3 = [book[0] + 0.24, book[1] + 0.03, book[2]];
  let face: Face = { eyes: "moon", lid: 0.55, mouth: "smile", mouthScale: 0.85 + 0.3 * page,
    brows: { ang: 0.06 + 0.08 * page, height: 0.02 + 0.04 * page }, eyesY: 0.05 };
  face = { ...face, blink: blinkAt(f, [58, 172, 276]) };
  const p = reclined(LOUNGE_B.at, LOUNGE_B.seatY, { handR, handL, face, lean: [0, -0.12],
    head: { turn: 0.14 * Math.sin(f / 31), tilt: 0.05 * Math.sin(f / 23 + 1), dy: 0.018 * Math.sin(f / 16 + 3) } });
  p.hips = add(p.hips, sway(f, 4.1)); return p;
}

// ---------- dek lain ----------
const WFROM: [number, number] = [m2D(WAITER_FROM[0]), m2D(WAITER_FROM[2])];
const WTO: [number, number] = [m2D(WAITER_TO[0]), m2D(WAITER_TO[2])];
const WHEADING = Math.atan2(WTO[0] - WFROM[0], WTO[1] - WFROM[1]);
const WSTEPS = 24;
const WSTRIDE = (Math.hypot(WTO[0] - WFROM[0], WTO[1] - WFROM[1]) - 0.07) / (WSTEPS - 1);
export const WAITER_WALK: StepPlan = { f0: 4, origin: WFROM, heading: WHEADING, L: WSTRIDE, width: 0.17, steps: WSTEPS, height: 1.21, drop: 0.1 };
export function waiterPose(f: number): Pose3 {
  const w = stepWalk(WAITER_WALK, f), turn = WHEADING + 0.55; // badan miring ke kamera, jalan ke -x
  const handL = local(w.hips, turn, -0.58, 1.08, 0.34); // nampan terangkat di tangan kiri
  const handR = local(w.hips, turn, 0.56, 0.34, 0.12 - 0.22 * w.forwardR);
  let face: Face = { eyes: "O", mouth: "smile", mouthScale: 0.95 + 0.2 * Math.abs(Math.sin(f / 19)), brows: { ang: 0.1, height: 0.04 }, eyesY: 0.02 };
  face = { ...face, blink: blinkAt(f, [92, 232]) };
  return { hips: w.hips, turn, lean: [0, 0.04 * w.env], footR: w.footR, footL: w.footL, handR, handL,
    elbowPoleR: dl(turn, 1.2, -0.4, -0.5), elbowPoleL: dl(turn, -1.2, -0.7, -0.3),
    kneePoleR: dl(turn, 0.2, 0, 1), kneePoleL: dl(turn, -0.2, 0, 1),
    head: { turn: 0.35, tilt: 0.04 * Math.sin(f / 14), dy: 0.015 * Math.sin(f / 11) }, face };
}
export function kidPose(f: number): Pose3 {
  const at = hipsStand(KID_AT), turn = -1.05; // menghadap laut kiri + sedikit ke kamera
  const bounce = Math.abs(Math.sin(f / 9)) * 0.045;
  const point = 0.5 + 0.5 * Math.sin(f / 33);
  const handR = local(at, turn, 0.72, 1.18 + 0.22 * point, 0.4); // menunjuk pulau/perahu
  const handL = local(at, turn, -0.52, 0.55, 0.34);
  let face: Face = { eyes: "O", mouth: "o", mouthOpen: 0.35 + 0.35 * point,
    brows: { ang: 0.16, height: 0.08 }, eyesY: 0.02 };
  face = { ...face, blink: blinkAt(f, [118, 248]) };
  const p = stance({ at, turn, weight: 1, handR, handL, face,
    head: { turn: -0.3, tilt: 0.08 * Math.sin(f / 12), dy: bounce } });
  p.hips = add(p.hips, [0, bounce, 0]); return p;
}
export function railWPose(f: number): Pose3 {
  const at = hipsStand(RAIL_W_AT), turn = 1.0; // menghadap laut kanan
  const sip = ramp(f, 150, 168) * (1 - ramp(f, 182, 198));
  const handR = mix3(local(at, turn, 0.58, 0.78, 0.42), mouthOf(at, turn), sip);
  const handL = local(at, turn, -0.58, 0.66, 0.46); // bersandar pagar
  let face = faceChange(
    { eyes: "arc", mouth: "smile", brows: null, eyesY: 0.02 },
    { eyes: "moon", lid: 0.6, mouth: "o", mouthOpen: 0.45, brows: { ang: 0.12, height: 0.05 }, eyesY: 0.03 }, sip);
  face = { ...face, blink: blinkAt(f, [64, 226]) };
  const p = stance({ at, turn, weight: -1, handR, handL, face,
    head: { turn: mix(0.3, -0.08, sip), tilt: 0.06 * Math.sin(f / 27), dy: 0.016 * Math.sin(f / 19) } });
  p.hips = add(p.hips, sway(f, 5.3)); return p;
}
export function cafeWPose(f: number): Pose3 {
  const hips0 = hipsSeat(CAFE_W_AT), turn = -0.45;
  const laugh = Math.max(0, Math.sin(f / 21)) ** 2;
  let face: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.35 + 0.45 * laugh,
    brows: { ang: 0.14, height: 0.06 }, eyesY: 0.02 };
  face = { ...face, blink: blinkAt(f, [76, 208]) };
  const p = seated(CAFE_W_AT, SEAT_Y, turn, { face,
    handR: local(hips0, turn, 0.56, 0.5 + 0.18 * laugh, 0.55),
    handL: local(hips0, turn, -0.56, 0.42, 0.52),
    head: { turn: -0.3, tilt: 0.09 * Math.sin(f / 15), dy: 0.03 * laugh } });
  p.hips = add(p.hips, sway(f, 9.2)); return p;
}
export function cafeMPose(f: number): Pose3 {
  const hips0 = hipsSeat(CAFE_M_AT), turn = 0.5;
  const talk = Math.max(0, Math.sin(f / 17 + 2)) ** 2;
  let face: Face = { eyes: "O", mouth: "o", mouthOpen: 0.25 + 0.4 * talk,
    brows: { ang: 0.1 + 0.08 * talk, height: 0.04 }, eyesY: 0.02 };
  face = { ...face, blink: blinkAt(f, [112, 242]) };
  const p = seated(CAFE_M_AT, SEAT_Y, turn, { face,
    handR: local(hips0, turn, 0.58, 0.55 + 0.32 * talk, 0.52),
    handL: local(hips0, turn, -0.56, 0.42, 0.52),
    head: { turn: 0.3, tilt: 0.06 * Math.sin(f / 18), dy: 0.02 * Math.sin(f / 12) } });
  p.hips = add(p.hips, sway(f, 10.1)); return p;
}

// ---------- beat 3: balkon ----------
export function balcWPose(f: number): Pose3 {
  const at = hipsStand(BALC_W_AT), turn = 0.08;
  const wave = ramp(f, BEATS.waveStart, BEATS.waveStart + 14);
  const handL = D3(balconyRailGrip()); handL[1] += m2D(HAND_R) + 0.01; // tangan di atas rel kaca
  const restR = local(at, turn, 0.6, 0.62, 0.44);
  const waveR = local(at, turn, 0.72 + 0.12 * Math.sin(f / 4.2), 1.68, 0.46);
  const handR = mix3(restR, waveR, wave);
  let face = faceChange(
    { eyes: "O", mouth: "smile", brows: { ang: 0.12, height: 0.05 }, eyesY: 0.02 },
    { eyes: "arc", mouth: "laugh", mouthOpen: 0.85, brows: { ang: 0.2, height: 0.09 }, eyesY: 0.01 }, wave);
  face = { ...face, blink: blinkAt(f, [40, 160, 288]) };
  const p = stance({ at, turn, weight: 1, handR, handL, face,
    elbowR: dl(turn, 1.6, 0.3, -0.2), elbowL: dl(turn, -2.4, 0.8, -0.4),
    head: { turn: 0.12 * Math.sin(f / 21), tilt: 0.1 * Math.sin(f / 6) * wave, dy: 0.03 * Math.abs(Math.sin(f / 7)) * wave } });
  p.hips = add(p.hips, sway(f, 6.2)); return p;
}
export function balcMPose(f: number): Pose3 {
  const at = hipsStand(BALC_M_AT), turn = -0.12;
  const slide = 0.05 * Math.sin(f / 43); // tangan bergeser pelan di rel saat berat badan pindah
  const shade = Math.max(0, Math.sin(f / 47 + 2)) ** 3; // berkala menaungi mata menatap horizon
  const handR = mix3(local(at, turn, 0.58 + slide, 0.74, 0.64), local(at, turn, 0.42, 1.52, 0.52), shade);
  const handL = local(at, turn, -0.58 + slide, 0.74, 0.64);
  let face: Face = { eyes: "moon", lid: 0.42, mouth: "smile", mouthScale: 0.95 + 0.2 * Math.sin(f / 37),
    brows: { ang: 0.06, height: 0.02 }, eyesY: 0.03 };
  face = { ...face, blink: blinkAt(f, [84, 220]) };
  const p = stance({ at, turn, weight: -1, lean: [0, 0.1], handR, handL, face,
    head: { turn: 0.3 * Math.sin(f / 41), tilt: 0.05 * Math.sin(f / 29), dy: 0.016 * Math.sin(f / 17 + 2) } });
  p.hips = add(p.hips, sway(f, 7.4)); return p;
}
export function balcKidPose(f: number): Pose3 {
  const at = hipsStand(BALC_KID_AT), turn = 0.18;
  const lick = Math.max(0, Math.sin(f / 16)) ** 2;
  const handR = mix3(local(at, turn, 0.54, 0.88, 0.48), mouthOf(at, turn), lick); // es krim ke mulut
  const handL = local(at, turn, -0.56, 0.62, 0.52);
  let face: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.4 + 0.4 * lick,
    brows: { ang: 0.14, height: 0.07 }, eyesY: 0.02 };
  face = { ...face, blink: blinkAt(f, [104, 244]) };
  const p = stance({ at, turn, weight: 1, handR, handL, face,
    head: { turn: 0.18 * Math.sin(f / 19), tilt: 0.07 * Math.sin(f / 13), dy: 0.025 * Math.abs(Math.sin(f / 10)) } });
  p.hips = add(p.hips, sway(f, 8.1)); return p;
}
export function upperWPose(f: number): Pose3 {
  const at = hipsStand(UPPER_W_AT), turn = 0.14;
  const wave = Math.max(0, Math.sin(f / 39)) ** 2;
  let face: Face = { eyes: "arc", mouth: "smile", mouthScale: 0.95 + 0.25 * wave, brows: null, eyesY: 0.02 };
  face = { ...face, blink: blinkAt(f, [92, 230]) };
  const p = stance({ at, turn, weight: -1, face,
    handR: local(at, turn, 0.64, 0.78 + 0.68 * wave, 0.48),
    handL: local(at, turn, -0.58, 0.74, 0.62),
    head: { turn: 0.2 * Math.sin(f / 33), tilt: 0.06 * Math.sin(f / 20), dy: 0.02 * Math.sin(f / 16) } });
  p.hips = add(p.hips, sway(f, 11.3)); return p;
}
export function upperMPose(f: number): Pose3 {
  const at = hipsStand(UPPER_M_AT), turn = -0.18;
  const sip = Math.max(0, Math.sin(f / 44 + 1)) ** 2;
  let face: Face = { eyes: "moon", lid: 0.45, mouth: "smile", mouthScale: 0.95 + 0.2 * Math.sin(f / 29),
    brows: { ang: 0.07, height: 0.03 }, eyesY: 0.03 };
  face = { ...face, blink: blinkAt(f, [58, 196]) };
  const p = stance({ at, turn, weight: 1, lean: [0, 0.08], face,
    handR: mix3(local(at, turn, 0.58, 0.76, 0.6), mouthOf(at, turn), sip * 0.85), // kopi
    handL: local(at, turn, -0.58, 0.74, 0.62),
    head: { turn: 0.32 * Math.sin(f / 47), tilt: 0.05 * Math.sin(f / 26), dy: 0.018 * Math.sin(f / 15 + 1) } });
  p.hips = add(p.hips, sway(f, 12.6)); return p;
}

export const POSES = [
  { id: "perempuan-makan", pose: eaterWPose }, { id: "pria-makan", pose: eaterMPose },
  { id: "pria-santai", pose: loungerMPose }, { id: "perempuan-baca", pose: readerWPose },
  { id: "pelayan", pose: waiterPose }, { id: "anak-pagar", pose: kidPose },
  { id: "perempuan-pagar", pose: railWPose }, { id: "perempuan-balkon", pose: balcWPose },
  { id: "pria-balkon", pose: balcMPose }, { id: "anak-balkon", pose: balcKidPose },
  { id: "perempuan-kafe", pose: cafeWPose }, { id: "pria-kafe", pose: cafeMPose },
  { id: "perempuan-atas", pose: upperWPose }, { id: "pria-atas", pose: upperMPose },
].map((p) => ({ ...p, style: styleOf(p.id) }));

/** arah pandang tiap karakter: subjek yang memang dilihat kegiatannya */
export const GAZE: Record<string, string> = {
  "perempuan-makan": "piring", "pria-makan": "perempuan-makan",
  "pria-santai": "gelas-santai", "perempuan-baca": "buku",
  "pelayan": "bangku-santai", "anak-pagar": "pulau", "perempuan-pagar": "laut-kanan",
  "perempuan-balkon": "kamera/dek", "pria-balkon": "laut", "anak-balkon": "es-krim",
  "perempuan-kafe": "pria-kafe", "pria-kafe": "perempuan-kafe",
  "perempuan-atas": "dek", "pria-atas": "laut",
};
