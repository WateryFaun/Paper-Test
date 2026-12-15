// Kapal Pesiar Santai · THE ACTING: pose tiap karakter fungsi murni frame, sistem kit Wink.
// Gerak semua relevan kegiatan santai: makan, meneguk, membaca, berjalan membawa nampan,
// menunjuk laut, melambai dari balkon. Napas dan ayun kecil mengikuti kapal, bukan acak.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { stepWalk, blinkAt, faceChange, ramp, mix, mix3, type StepPlan } from "../../kit/character/motion";
import { CAST } from "./cast";
import { BEATS, EATER_W_AT, EATER_M_AT, SEAT_Y, LOUNGER, LOUNGER2, KID_AT, RAIL_W_AT,
  WAITER_FROM, WAITER_TO, BALC_W_AT, BALC_M_AT, BALC_KID_AT, plateAt, glassAt, bookAt,
  balconyRailGrip, m2D, D_SCALE, type V3m } from "./layout";

export const HAND_R = 0.08 * D_SCALE;
const D3 = (p: V3m): V3 => [m2D(p[0]), m2D(p[1]), m2D(p[2])];
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);
/** ayun kapal + napas: inti badan hidup terus, amplitudo kecil terbaca sebagai santai */
const sway = (f: number, ph: number): V3 => [0.035 * Math.sin(f / 23 + ph), 0.025 * Math.sin(f / 17 + ph * 2), 0.02 * Math.sin(f / 29 + ph)];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------- stance tumpuan beban (pola contoh Wink): berat satu kaki, kaki bebas jinjit ----------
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
    handR: o.handR, handL: o.handL, elbowPoleR: o.elbowR, elbowPoleL: o.elbowL, face: o.face };
}
/** duduk kursi: pinggul di dudukan, kaki menapak lantai di depan, lutut menekuk */
function seated(at: V3m, seatY: number, turn: number, o: Partial<Stance> & { handR: V3; handL: V3; face: Face }): Pose3 {
  const hips: V3 = [m2D(at[0]), m2D(seatY) + 0.06, m2D(at[2])];
  const foot = (side: number) => ({ p: local([hips[0], 0.034, hips[2]], turn, 0.3 * side, 0, 0.72), heading: turn + 0.15 * side });
  return { hips, turn, lean: o.lean ?? [0, 0.06], bend: o.bend, head: o.head,
    footR: foot(1), footL: foot(-1), kneePoleR: dl(turn, 0.3, 0.4, 1), kneePoleL: dl(turn, -0.3, 0.4, 1),
    handR: o.handR, handL: o.handL, elbowPoleR: o.elbowR ?? dl(turn, 1, -0.3, -0.2),
    elbowPoleL: o.elbowL ?? dl(turn, -1, -0.3, -0.2), face: o.face };
}
/** bersandar bangku santai: pinggul rendah, badan condong ke belakang, kaki lurus di bangku */
function reclined(at: V3m, seatY: number, o: Partial<Stance> & { handR: V3; handL: V3; face: Face }): Pose3 {
  const hips: V3 = [m2D(at[0]), m2D(seatY) + 0.1, m2D(at[2])];
  const foot = (side: number) => ({ p: [hips[0] + 0.26 * side, m2D(seatY) + 0.12, hips[2] + 1.85] as V3, heading: 0.1 * side, toe: 0.5 });
  return { hips, turn: 0.12, lean: [0, -0.34], bend: [0, -0.1], head: o.head,
    footR: foot(1), footL: foot(-1), kneePoleR: dl(0, 0.2, 1, 0.4), kneePoleL: dl(0, -0.2, 1, 0.4),
    handR: o.handR, handL: o.handL, elbowPoleR: dl(0, 1, -0.2, -0.3), elbowPoleL: dl(0, -1, -0.2, -0.3), face: o.face };
}
const mouthOf = (hips: V3, turn: number): V3 => local(hips, turn, 0.08, 1.42, 0.42);

// ---------- b1: pasangan makan ----------
export function eaterWPose(f: number): Pose3 {
  const hips0: V3 = [m2D(EATER_W_AT[0]), m2D(SEAT_Y) + 0.06, m2D(EATER_W_AT[2])];
  const turn = 0.38;
  const spoon = ramp(f, BEATS.eatSpoon[0], BEATS.eatSpoon[1]) * (1 - ramp(f, 66, 88));
  const plate = D3(plateAt()); plate[1] += m2D(HAND_R) + 0.04;
  const handR = mix3(plate, mouthOf(hips0, turn), spoon);
  const handL = local(hips0, turn, -0.55, 0.42, 0.55);
  const smile = ramp(f, BEATS.eatSmile, BEATS.eatSmile + 12);
  let face = faceChange({ eyes: "moon", lid: 0.5, mouth: "o", mouthOpen: 0.55, brows: { ang: 0.08, height: 0.03 }, eyesY: 0.06 },
    { eyes: "arc", mouth: "laugh", mouthOpen: 0.75, brows: { ang: 0.18, height: 0.08 }, eyesY: 0.02 }, smile);
  face = { ...face, blink: blinkAt(f, [18, 96, 210]) };
  const p = seated(EATER_W_AT, SEAT_Y, turn, { handR, handL, face,
    head: { turn: mix(0.3, -0.25, smile), tilt: 0.08 * Math.sin(f / 19), dy: 0.02 * Math.sin(f / 13) } });
  p.hips = add(p.hips, sway(f, 0.4)); return p;
}
export function eaterMPose(f: number): Pose3 {
  const hips0: V3 = [m2D(EATER_M_AT[0]), m2D(SEAT_Y) + 0.06, m2D(EATER_M_AT[2])];
  const turn = -0.42;
  const toast = ramp(f, BEATS.toast[0], BEATS.toast[0] + 14) * (1 - ramp(f, BEATS.toast[1], BEATS.toast[1] + 16));
  const rest = local(hips0, turn, 0.5, 0.45, 0.6);
  const up = local(hips0, turn, 0.42, 1.25, 0.55);
  const handR = mix3(rest, up, toast);
  const handL = local(hips0, turn, -0.5, 0.4, 0.5);
  let face = faceChange({ eyes: "moon", lid: 0.4, mouth: "smile", brows: { ang: 0.08, height: 0.03 }, eyesY: 0.03 },
    { eyes: "arc", mouth: "laugh", mouthOpen: 0.7, brows: { ang: 0.16, height: 0.07 }, eyesY: 0.02 }, toast);
  face = { ...face, blink: blinkAt(f, [44, 150, 262]) };
  const p = seated(EATER_M_AT, SEAT_Y, turn, { handR, handL, face,
    head: { turn: mix(-0.3, 0.1, toast), tilt: 0.06 * Math.sin(f / 21 + 2), dy: 0.018 * Math.sin(f / 15) } });
  p.hips = add(p.hips, sway(f, 1.7)); return p;
}

// ---------- b2: bangku santai ----------
export function loungerMPose(f: number): Pose3 {
  const hips0: V3 = [m2D(LOUNGER.at[0]), m2D(LOUNGER.seatY) + 0.1, m2D(LOUNGER.at[2])];
  const lift = ramp(f, BEATS.glassLift[0], BEATS.glassLift[1]) * (1 - ramp(f, BEATS.glassDown[0], BEATS.glassDown[1]));
  const glass = D3(glassAt()); glass[0] -= 0.16;
  const handR = mix3(glass, mouthOf(hips0, 0.12), lift);
  const handL = local(hips0, 0.12, -0.62, 0.18, 0.35);
  let face = faceChange({ eyes: "arc", mouth: "smile", brows: null, eyesY: 0.02 },
    { eyes: "moon", lid: 0.65, mouth: "o", mouthOpen: 0.5, brows: { ang: 0.14, height: 0.06 }, eyesY: 0.04 }, lift);
  face = { ...face, blink: blinkAt(f, [70, 196, 284]) };
  const p = reclined(LOUNGER.at, LOUNGER.seatY, { handR, handL, face,
    head: { turn: mix(0.25, -0.1, lift), tilt: 0.07 * Math.sin(f / 25), dy: 0.02 * Math.sin(f / 18) } });
  p.hips = add(p.hips, sway(f, 2.9)); return p;
}
export function readerWPose(f: number): Pose3 {
  const hips0: V3 = [m2D(LOUNGER2.at[0]), m2D(LOUNGER2.seatY) + 0.1, m2D(LOUNGER2.at[2])];
  const book = D3(bookAt());
  const page = Math.max(0, Math.sin(f / 26)) ** 3;   // membalik halaman berkala
  const handR = mix3([book[0] + 0.34, book[1], book[2]], [book[0] + 0.1, book[1] + 0.3, book[2] + 0.1], page);
  const handL: V3 = [book[0] - 0.34, book[1], book[2]];
  let face: Face = { eyes: "moon", lid: 0.55, mouth: "smile", mouthScale: 0.85 + 0.3 * page,
    brows: { ang: 0.06 + 0.08 * page, height: 0.02 + 0.04 * page }, eyesY: 0.05 };
  face = { ...face, blink: blinkAt(f, [58, 168, 276]) };
  const p = reclined(LOUNGER2.at, LOUNGER2.seatY, { handR, handL, face,
    head: { turn: 0.14 * Math.sin(f / 31), tilt: 0.05 * Math.sin(f / 23 + 1), dy: 0.018 * Math.sin(f / 16 + 3) } });
  p.hips = add(p.hips, sway(f, 4.1)); return p;
}

// ---------- orang lain di dek ----------
const WFROM: [number, number] = [m2D(WAITER_FROM[0]), m2D(WAITER_FROM[2])];
const WTO: [number, number] = [m2D(WAITER_TO[0]), m2D(WAITER_TO[2])];
const WHEADING = Math.atan2(WTO[0] - WFROM[0], WTO[1] - WFROM[1]);
const WSTEPS = 22;
const WSTRIDE = (Math.hypot(WTO[0] - WFROM[0], WTO[1] - WFROM[1]) - 0.07) / (WSTEPS - 1);
export const WAITER_WALK: StepPlan = { f0: 6, origin: WFROM, heading: WHEADING, L: WSTRIDE, width: 0.17, steps: WSTEPS, height: 1.21, drop: 0.1 };
export function waiterPose(f: number): Pose3 {
  const w = stepWalk(WAITER_WALK, f), turn = WHEADING + 0.5;
  const handL = local(w.hips, turn, -0.55, 1.05, 0.3);           // nampan di tangan kiri terangkat
  const sw = 0.24 * w.forwardR;
  const handR = local(w.hips, turn, 0.5, 0.32, 0.1 - sw);
  let face: Face = { eyes: "O", mouth: "smile", brows: { ang: 0.1, height: 0.04 }, eyesY: 0.02 };
  face = { ...face, blink: blinkAt(f, [90, 230]) };
  return { hips: w.hips, turn, lean: [0, 0.04 * w.env], footR: w.footR, footL: w.footL, handR, handL,
    elbowPoleR: dl(turn, 1, -0.3, -0.4), elbowPoleL: dl(turn, -1, -0.6, -0.2),
    kneePoleR: dl(turn, 0.2, 0, 1), kneePoleL: dl(turn, -0.2, 0, 1),
    head: { turn: 0.3, tilt: 0.04 * Math.sin(f / 14), dy: 0.015 * Math.sin(f / 11) }, face };
}
export function kidPose(f: number): Pose3 {
  const at: V3 = [m2D(KID_AT[0]), 1.21, m2D(KID_AT[2])];
  const bounce = Math.abs(Math.sin(f / 9)) * 0.05;
  const point = 0.5 + 0.5 * Math.sin(f / 34);
  const handR = local(at, -0.7, 0.75, 1.15 + 0.25 * point, 0.35);
  const handL = local(at, -0.7, -0.5, 0.55, 0.3);
  let face: Face = { eyes: "O", mouth: "o", mouthOpen: 0.35 + 0.35 * point,
    brows: { ang: 0.16, height: 0.08 }, eyesY: 0.02 };
  face = { ...face, blink: blinkAt(f, [120, 250]) };
  const p = stance({ at, turn: -0.7, weight: 1, handR, handL, face,
    head: { turn: -0.35, tilt: 0.08 * Math.sin(f / 12), dy: bounce } });
  p.hips = add(p.hips, [0, bounce, 0]); return p;
}
export function railWPose(f: number): Pose3 {
  const at: V3 = [m2D(RAIL_W_AT[0]), 1.21, m2D(RAIL_W_AT[2])];
  const sip = ramp(f, 198, 216) * (1 - ramp(f, 228, 244));
  const handR = mix3(local(at, 0.5, 0.55, 0.75, 0.35), mouthOf(at, 0.5), sip);
  const handL = local(at, 0.5, -0.6, 0.62, 0.42);
  let face = faceChange({ eyes: "arc", mouth: "smile", brows: null, eyesY: 0.02 },
    { eyes: "moon", lid: 0.6, mouth: "o", mouthOpen: 0.45, brows: { ang: 0.12, height: 0.05 }, eyesY: 0.03 }, sip);
  face = { ...face, blink: blinkAt(f, [64, 188]) };
  const p = stance({ at, turn: 0.5, weight: -1, handR, handL, face,
    head: { turn: mix(0.35, -0.1, sip), tilt: 0.06 * Math.sin(f / 27), dy: 0.016 * Math.sin(f / 19) } });
  p.hips = add(p.hips, sway(f, 5.3)); return p;
}

// ---------- b3: balkon ----------
export function balcWPose(f: number): Pose3 {
  const at: V3 = [m2D(BALC_W_AT[0]), m2D(BALC_W_AT[1]) + 1.21, m2D(BALC_W_AT[2])];
  const wave = ramp(f, BEATS.waveStart, BEATS.waveStart + 14);
  const handL = D3(balconyRailGrip()); handL[1] += m2D(HAND_R) + 0.02;
  const restR = local(at, 0.1, 0.58, 0.6, 0.42);
  const waveR = local(at, 0.1, 0.88 + 0.32 * Math.sin(f / 4.2), 1.9, 0.55);
  const handR = mix3(restR, waveR, wave);
  let face = faceChange({ eyes: "O", mouth: "smile", brows: { ang: 0.12, height: 0.05 }, eyesY: 0.02 },
    { eyes: "arc", mouth: "laugh", mouthOpen: 0.85, brows: { ang: 0.2, height: 0.09 }, eyesY: 0.01 }, wave);
  face = { ...face, blink: blinkAt(f, [40, 160, 290]) };
  const p = stance({ at, turn: 0.1, weight: 1, handR, handL, face, elbowR: dl(0.1, 1.3, 0.5, -0.2), elbowL: dl(0.1, -1, -0.3, -0.2),
    head: { turn: 0.12 * Math.sin(f / 21), tilt: 0.1 * Math.sin(f / 6) * wave, dy: 0.03 * Math.abs(Math.sin(f / 7)) * wave } });
  p.hips = add(p.hips, sway(f, 6.2)); return p;
}
export function balcMPose(f: number): Pose3 {
  const at: V3 = [m2D(BALC_M_AT[0]), m2D(BALC_M_AT[1]) + 1.21, m2D(BALC_M_AT[2])];
  const handR = local(at, -0.15, 0.55, 0.72, 0.62);
  const handL = local(at, -0.15, -0.55, 0.72, 0.62);
  let face: Face = { eyes: "moon", lid: 0.42, mouth: "smile", mouthScale: 0.95 + 0.2 * Math.sin(f / 37),
    brows: { ang: 0.06, height: 0.02 }, eyesY: 0.03 };
  face = { ...face, blink: blinkAt(f, [84, 220]) };
  const p = stance({ at, turn: -0.15, weight: -1, lean: [0, 0.1], handR, handL, face,
    head: { turn: 0.3 * Math.sin(f / 41), tilt: 0.05 * Math.sin(f / 29), dy: 0.016 * Math.sin(f / 17 + 2) } });
  p.hips = add(p.hips, sway(f, 7.4)); return p;
}
export function balcKidPose(f: number): Pose3 {
  const at: V3 = [m2D(BALC_KID_AT[0]), m2D(BALC_KID_AT[1]) + 1.21, m2D(BALC_KID_AT[2])];
  const lick = Math.max(0, Math.sin(f / 16)) ** 2;
  const handR = mix3(local(at, 0.2, 0.5, 0.85, 0.45), mouthOf(at, 0.2), lick);
  const handL = local(at, 0.2, -0.55, 0.6, 0.5);
  let face: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.4 + 0.4 * lick,
    brows: { ang: 0.14, height: 0.07 }, eyesY: 0.02 };
  face = { ...face, blink: blinkAt(f, [104, 244]) };
  const p = stance({ at, turn: 0.2, weight: 1, handR, handL, face,
    head: { turn: 0.18 * Math.sin(f / 19), tilt: 0.07 * Math.sin(f / 13), dy: 0.025 * Math.abs(Math.sin(f / 10)) } });
  p.hips = add(p.hips, sway(f, 8.1)); return p;
}

export function table2WPose(f: number): Pose3 {
  const at: V3m = [2.2, 0, -3.6]; const hips0: V3 = [m2D(at[0]), m2D(SEAT_Y) + 0.06, m2D(at[2])];
  const laugh = Math.max(0, Math.sin(f / 21)) ** 2;
  let face: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.35 + 0.45 * laugh, brows: { ang: 0.14, height: 0.06 }, eyesY: 0.02 };
  face = { ...face, blink: blinkAt(f, [76, 204]) };
  const p = seated(at, SEAT_Y, -0.4, { handR: local(hips0, -0.4, 0.5, 0.5 + 0.2 * laugh, 0.55),
    handL: local(hips0, -0.4, -0.5, 0.42, 0.5), face,
    head: { turn: -0.3, tilt: 0.09 * Math.sin(f / 15), dy: 0.03 * laugh } });
  p.hips = add(p.hips, sway(f, 9.2)); return p;
}
export function table2MPose(f: number): Pose3 {
  const at: V3m = [3.35, 0, -4.15]; const hips0: V3 = [m2D(at[0]), m2D(SEAT_Y) + 0.06, m2D(at[2])];
  const talk = Math.max(0, Math.sin(f / 17 + 2)) ** 2;
  let face: Face = { eyes: "O", mouth: "o", mouthOpen: 0.25 + 0.4 * talk, brows: { ang: 0.1 + 0.08 * talk, height: 0.04 }, eyesY: 0.02 };
  face = { ...face, blink: blinkAt(f, [112, 238]) };
  const p = seated(at, SEAT_Y, 0.45, { handR: local(hips0, 0.45, 0.55, 0.55 + 0.35 * talk, 0.5),
    handL: local(hips0, 0.45, -0.5, 0.42, 0.5), face,
    head: { turn: 0.3, tilt: 0.06 * Math.sin(f / 18), dy: 0.02 * Math.sin(f / 12) } });
  p.hips = add(p.hips, sway(f, 10.1)); return p;
}
export function balc2WPose(f: number): Pose3 {
  const at: V3 = [m2D(-0.9), m2D(5.9) + 1.21, m2D(-6.38)];
  const wave = Math.max(0, Math.sin(f / 39)) ** 2;
  let face: Face = { eyes: "arc", mouth: "smile", mouthScale: 0.95 + 0.25 * wave, brows: null, eyesY: 0.02 };
  face = { ...face, blink: blinkAt(f, [92, 226]) };
  const p = stance({ at, turn: 0.15, weight: -1,
    handR: local(at, 0.15, 0.6, 0.75 + 0.7 * wave, 0.45), handL: local(at, 0.15, -0.55, 0.72, 0.6), face,
    head: { turn: 0.2 * Math.sin(f / 33), tilt: 0.06 * Math.sin(f / 20), dy: 0.02 * Math.sin(f / 16) } });
  p.hips = add(p.hips, sway(f, 11.3)); return p;
}
export function balc2MPose(f: number): Pose3 {
  const at: V3 = [m2D(4.5), m2D(5.9) + 1.21, m2D(-6.38)];
  let face: Face = { eyes: "moon", lid: 0.45, mouth: "smile", mouthScale: 0.95 + 0.2 * Math.sin(f / 29),
    brows: { ang: 0.07, height: 0.03 }, eyesY: 0.03 };
  face = { ...face, blink: blinkAt(f, [58, 196]) };
  const p = stance({ at, turn: -0.2, weight: 1, lean: [0, 0.09],
    handR: local(at, -0.2, 0.55, 0.72, 0.62), handL: local(at, -0.2, -0.55, 0.72, 0.62), face,
    head: { turn: 0.35 * Math.sin(f / 47), tilt: 0.05 * Math.sin(f / 26), dy: 0.018 * Math.sin(f / 15 + 1) } });
  p.hips = add(p.hips, sway(f, 12.6)); return p;
}
export const POSES = [
  { id: "perempuan-makan", pose: eaterWPose }, { id: "pria-makan", pose: eaterMPose },
  { id: "pria-santai", pose: loungerMPose }, { id: "perempuan-baca", pose: readerWPose },
  { id: "pelayan", pose: waiterPose }, { id: "anak-pagar", pose: kidPose },
  { id: "perempuan-pagar", pose: railWPose }, { id: "perempuan-balkon", pose: balcWPose },
  { id: "pria-balkon", pose: balcMPose }, { id: "anak-balkon", pose: balcKidPose }, { id: "perempuan-meja2", pose: table2WPose },
  { id: "pria-meja2", pose: table2MPose }, { id: "perempuan-balkon2", pose: balc2WPose },
  { id: "pria-balkon2", pose: balc2MPose },
].map((p, i) => ({ ...p, style: CAST[i].style }));
/** target pandang tiap karakter per frame (untuk trace) */
export const GAZE: Record<string, (f: number) => string> = {
  "perempuan-makan": () => "piring",
  "pria-makan": () => "perempuan-makan",
  "pria-santai": () => "gelas-santai",
  "perempuan-baca": () => "buku",
  "pelayan": () => "meja-makan",
  "anak-pagar": () => "laut",
  "perempuan-pagar": () => "pagar-kanan",
  "perempuan-balkon": () => "pelayan",
  "pria-balkon": () => "laut",
  "anak-balkon": () => "es",
  "perempuan-meja2": () => "pria-meja2", "pria-meja2": () => "perempuan-meja2",
  "perempuan-balkon2": () => "pelayan", "pria-balkon2": () => "pagar-kanan",
};
