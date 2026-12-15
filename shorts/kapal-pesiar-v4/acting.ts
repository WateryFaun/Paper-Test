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
  CAFE_W_AT, CAFE_M_AT, plateWAt, glassAt, bookAt, balconyRailGrip, TABLE, m2D, D_SCALE, type V3m } from "./layout";

export const HAND_R = 0.08 * D_SCALE; // jari-jari bola tangan (m)
const D3 = (p: V3m): V3 => [m2D(p[0]), m2D(p[1]), m2D(p[2])];
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** napas + ayun kapal: badan hidup terus, amplitudo kecil (D) */
const sway = (f: number, ph: number): V3 => [0.05 * Math.sin(f / 23 + ph), 0.03 * Math.sin(f / 17 + ph * 2), 0.03 * Math.sin(f / 29 + ph)];
const mouthOf = (hips: V3, turn: number): V3 => local(hips, turn, 0.08, 1.34, 0.6);

// ---------- stance tumpuan beban: berat satu kaki, kaki bebas jinjit ----------
type Stance = { at: V3; turn: number; weight?: 1 | -1; lean?: [number, number]; bend?: [number, number];
  head?: Pose3["head"]; handR: V3; handL: V3; elbowR?: V3; elbowL?: V3; face: Face };
const FREE_TOE = 0.16, FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1, c = local(o.at, g, 0.1 * w, 0, 0);
  const floor: V3 = [o.at[0], o.at[1] - 1.21 + 0.034, o.at[2]];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w };
  const free = { p: local(floor, g, -0.4 * w, FREE_TOE_LIFT, 0.3), heading: g + 0.3 * w, toe: FREE_TOE };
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
  const foot = (side: number) => ({ p: local([hips[0], 0.034, hips[2]], turn, 0.36 * side, 0, 0.88), heading: turn + 0.12 * side });
  return { hips, turn, lean: o.lean ?? [0, 0.06], bend: o.bend, head: o.head,
    footR: foot(1), footL: foot(-1), kneePoleR: dl(turn, 0.3, 0.4, 1), kneePoleL: dl(turn, -0.3, 0.4, 1),
    handR: o.handR, handL: o.handL,
    elbowPoleR: o.elbowR ?? dl(turn, 2.4, -0.4, -1), elbowPoleL: o.elbowL ?? dl(turn, -2.4, -0.4, -1),
    face: o.face };
}
/** bersandar bangku santai: pinggul rendah, badan condong belakang, kaki lurus di bangku */
function reclined(at: V3m, seatY: number, o: Partial<Stance> & { handR: V3; handL: V3; face: Face }): Pose3 {
  const hips: V3 = [m2D(at[0]), m2D(seatY) + 0.12, m2D(at[2]) - 0.18];
  const foot = (side: number) => ({ p: [hips[0] + 0.42 * side, m2D(seatY) + 0.16, hips[2] + 1.95] as V3, heading: 0.08 * side, toe: 0.42 });
  return { hips, turn: 0.1, lean: o.lean ?? [0, -0.44], bend: [0, -0.14], head: o.head,
    footR: foot(-1), footL: foot(1), kneePoleR: dl(0, 0.35, 0.7, 0.5), kneePoleL: dl(0, -0.35, 0.7, 0.5),
    handR: o.handR, handL: o.handL,
    elbowPoleR: dl(0, 2.4, -0.4, -1), elbowPoleL: dl(0, -2.4, -0.4, -1), face: o.face };
}
const hipsSeat = (at: V3m): V3 => [m2D(at[0]), m2D(SEAT_Y) + 0.06, m2D(at[2])];
const hipsStand = (at: V3m): V3 => [m2D(at[0]), m2D(at[1]) + 1.21, m2D(at[2])];

// ---------- beat 1: pasangan makan ----------
export function eaterWPose(f: number): Pose3 {
  const hips0 = hipsSeat(EATER_W_AT), turn = 0.65;
  const bite = (a: number, b: number, c: number, d: number) =>
    ramp(f, a, b) * (1 - ramp(f, c, d));
  const spoon = Math.max(bite(16, 32, 40, 52), bite(44, 58, 64, 76) * 0.92);
  const plate = D3(plateWAt()); plate[0] -= 0.7; plate[1] += 0.3; plate[2] += 1.0; // tangan di luar-luar piring, sendok panjang menjangkau makanan (segmen torso-tangan tidak menembus piring)
  const mouth = mouthOf(hips0, turn); mouth[0] -= 0.3; mouth[2] += 0.3; mouth[1] += 0.08; // sendok di depan mulut, tidak menutup wajah
  const handR = mix3(plate, mouth, spoon);
  handR[1] += 0.34 * Math.sin(spoon * Math.PI); handR[2] += 0.42 * Math.sin(spoon * Math.PI);
  handR[0] -= 0.22 * Math.sin(spoon * Math.PI); // busur keluar ke kamera, lengan tidak tertutup badan
  const restHand = mix3(handR, local(hips0, turn, 0.62, 0.34, 0.55), ramp(f, 78, 92)); // sesudah makan tangan ke pangkuan sisi luar, jauh dari piring
  handR[0] = restHand[0]; handR[1] = restHand[1]; handR[2] = restHand[2];
  const smile = ramp(f, 46, 60);
  const handL = mix3(local(hips0, turn, -0.35, 0.52, 0.85),
    local(hips0, turn, -1.02, 0.92 + 0.12 * Math.sin(f / 5), -0.25), ramp(f, 90, 106) * (1 - ramp(f, 150, 170))); // gestur sisi luar belakang, jauh dari piring // tangan bebas terangkat gestur senang sesudah suapan
  let face = faceChange(
    { eyes: "O", mouth: "o", mouthOpen: 0.3 + 0.7 * spoon, mouthScale: 1 + 0.35 * spoon, brows: { ang: 0.18, height: 0.1 }, eyesY: 0.24 - 0.18 * spoon },
    { eyes: "arc", mouth: "laugh", mouthOpen: 1, mouthScale: 1.45, brows: { ang: 0.3, height: 0.16 }, eyesY: -0.02 }, smile * (1 - spoon));
  face = { ...face, blink: blinkAt(f, [16, 120, 224]) };
  const p = seated(EATER_W_AT, SEAT_Y, turn, { handR, handL, face,
    elbowR: dl(turn, 1.4, -2.4, 1.4), elbowL: dl(turn, -1.0, -2.6, -0.2),
    head: { turn: mix(0.5, -0.55, smile), tilt: 0.14 * spoon, dy: 0.035 * Math.sin(f / 4.5) * spoon + 0.02 * Math.sin(f / 13) } }); // gaze: turun ke piring -> tegas ke pasangan; kunyah bob
  p.hips = add(p.hips, sway(f, 0.4)); return p;
}
export function eaterMPose(f: number): Pose3 {
  const hips0 = hipsSeat(EATER_M_AT), turn = -0.55;
  const toast = ramp(f, BEATS.toast[0], BEATS.toast[0] + 16) * (1 - ramp(f, 96, 112));
  const rest: V3 = [m2D(3.72), m2D(TABLE.topY + 0.12), m2D(2.02)];
  const up: V3 = [m2D(3.62), m2D(1.2), m2D(2.08)]; // cangkir terangkat ke pasangan, dalam jangkauan lengan
  const handR = mix3(rest, up, toast);
  handR[2] += 0.16 * Math.sin(toast * Math.PI);
  const handL = local(hips0, turn, -0.64, 0.52 + 0.16 * Math.max(0, Math.sin(f / 6)) * toast, 0.7); // tangan bebas ikut merayakan toast
  const nod = Math.max(0, Math.sin(f / 15)) ** 2 * (1 - toast);
  let face = faceChange(
    { eyes: "O", mouth: "smile", mouthScale: 1.1 + 0.3 * nod, brows: { ang: 0.14, height: 0.07 }, eyesY: 0.05 },
    { eyes: "arc", mouth: "laugh", mouthOpen: 1, mouthScale: 1.5, brows: { ang: 0.32, height: 0.17 }, eyesY: -0.02 }, toast);
  face = { ...face, blink: blinkAt(f, [44, 158, 262]) };
  const p = seated(EATER_M_AT, SEAT_Y, turn, { handR, handL, face,
    elbowR: dl(turn, 2.4, -1.1, 0.5), elbowL: dl(turn, -0.6, -2.2, -1.2),
    head: { turn: mix(-0.6, -0.35, toast), tilt: 0.1 * nod + 0.08 * toast, dy: 0.045 * nod } }); // gaze tegas ke pasangan
  p.hips = add(p.hips, sway(f, 1.7)); return p;
}

// ---------- beat 2: bangku santai ----------
export function loungerMPose(f: number): Pose3 {
  const hips0: V3 = [m2D(LOUNGE_A.at[0]), m2D(LOUNGE_A.seatY) + 0.12, m2D(LOUNGE_A.at[2]) - 0.18];
  const reach = ramp(f, BEATS.glassReach[0], BEATS.glassReach[1]) * (1 - ramp(f, 182, 202));
  const lift = ramp(f, BEATS.glassLift[0], BEATS.glassLift[1]) * (1 - ramp(f, BEATS.glassDown[0], BEATS.glassDown[1]));
  const glass = D3(glassAt()); glass[0] -= 0.24; // genggam sisi gelas, bukan pusatnya
  const restR = local(hips0, 0.1, 0.66, 0.42, 0.28);
  const mouth: V3 = [hips0[0] - 0.04, hips0[1] + 1.1, hips0[2] + 0.28]; // depan mulut, bukan pipi
  const handR = mix3(mix3(restR, glass, reach), mouth, lift);
  handR[1] += 0.2 * Math.sin(lift * Math.PI); handR[2] += 0.18 * Math.sin(lift * Math.PI);
  const cheer = ramp(f, 196, 208) * (1 - ramp(f, 228, 244));
  const handL = mix3(local(hips0, 0.1, -0.7, 0.4, 0.3),
    local(hips0, 0.1, -0.76, 1.08 + 0.08 * Math.sin(f / 5), 0.42), cheer); // sesudah meneguk: tangan bebas terangkat ke pelayan
  let face: Face = f >= 196 ? { eyes: "arc", mouth: "laugh", mouthOpen: 1, mouthScale: 1.45, brows: { ang: 0.3, height: 0.15 }, eyesY: -0.02 } : faceChange(
    { eyes: "O", mouth: "smile", mouthScale: 1.15, brows: { ang: 0.12, height: 0.06 }, eyesY: 0.14 },
    { eyes: "arc", mouth: "o", mouthOpen: 0.9, mouthScale: 1.3, brows: { ang: 0.24, height: 0.12 }, eyesY: 0.02 }, lift);
  face = { ...face, blink: blinkAt(f, [70, 206, 284]) };
  const p = reclined(LOUNGE_A.at, LOUNGE_A.seatY, { handR, handL, face,
    head: { turn: mix(-0.5, 0.1, lift), tilt: -0.18 * lift, dy: 0.03 * Math.sin(f / 18) } }); // gaze ke gelas lalu mendongak meneguk
  p.elbowPoleR = dl(0, 2.8, -1.0, 0.8); p.elbowPoleL = dl(0, -2.8, -0.8, 0.5);
  p.hips = add(p.hips, sway(f, 2.9)); return p;
}
export function readerWPose(f: number): Pose3 {
  const book = D3(bookAt());
  const cyc = ((f + 30) % 78) / 78;                 // balik halaman tiap ~2,6 dtk
  const page = ramp(cyc, 0.55, 0.8) * (1 - ramp(cyc, 0.88, 1));
  const handR: V3 = [book[0] - 0.5, book[1] - 0.18, book[2] + 0.18];  // memegang sudut bawah LUAR buku (kontak approx bersih)
  const handL = mix3([book[0] + 0.5, book[1] - 0.18, book[2] + 0.18],
    [book[0] - 0.02, book[1] + 0.52, book[2] + 0.42], page);            // tangan membalik halaman lewat atas-depan buku
  handL[1] += 0.22 * Math.sin(page * Math.PI); handL[2] += 0.15 * Math.sin(page * Math.PI);
  let face: Face = page > 0.45 ? { eyes: "arc", mouth: "laugh", mouthOpen: 0.95, mouthScale: 1.4, brows: { ang: 0.3, height: 0.16 }, eyesY: 0.02 } : { eyes: "moon", lid: 0.42, mouth: "smile", mouthScale: 1.05 + 0.4 * page,
    brows: { ang: 0.12 + 0.16 * page, height: 0.06 + 0.09 * page }, eyesY: 0.28 }; // gaze turun tegas ke halaman
  face = { ...face, blink: blinkAt(f, [58, 172, 276]) };
  const p = reclined(LOUNGE_B.at, LOUNGE_B.seatY, { handR, handL, face, lean: [0, -0.36],
    head: { turn: 0.22 * Math.sin(f / 31) - 0.12 * page, tilt: 0.16, dy: 0.02 * Math.sin(f / 16 + 3) } }); // kepala mengikuti baris bacaan kiri-kanan
  p.elbowPoleR = dl(0, 3.2, -0.6, -0.8); p.elbowPoleL = dl(0, -3.4, -0.8, -0.6);
  p.hips = add(p.hips, sway(f, 4.1)); return p;
}

// ---------- dek lain ----------
const WFROM: [number, number] = [m2D(WAITER_FROM[0]), m2D(WAITER_FROM[2])];
const WTO: [number, number] = [m2D(WAITER_TO[0]), m2D(WAITER_TO[2])];
const WHEADING = Math.atan2(WTO[0] - WFROM[0], WTO[1] - WFROM[1]);
const WSTEPS = 8;
const WSTRIDE = (Math.hypot(WTO[0] - WFROM[0], WTO[1] - WFROM[1]) - 0.07) / (WSTEPS - 1);
export const WAITER_WALK: StepPlan = { f0: 68, origin: WFROM, heading: WHEADING, L: WSTRIDE, width: 0.17, steps: WSTEPS, height: 1.21, drop: 0.1 };
export function waiterPose(f: number): Pose3 {
  const w = stepWalk(WAITER_WALK, f), turn = WHEADING + 0.55; // badan miring ke kamera, jalan ke -x
  const handL = local(w.hips, turn, -0.7, 1.05, 0.78); // nampan kecil setinggi pinggang di sisi badan, wajah bebas
  const greet = ramp(f, 112, 124) * (1 - ramp(f, 146, 158));
  const handR = mix3(local(w.hips, turn, 0.56, 0.34, 0.12 - 0.3 * w.forwardR),
    local(w.hips, turn, 0.68 + 0.1 * Math.sin(f / 4), 1.74, 0.18), greet); // tangan bebas melambai menyapa tamu bangku
  let face: Face = f >= 112 && f < 158 ? { eyes: "arc", mouth: "laugh", mouthOpen: 1, mouthScale: 1.45, brows: { ang: 0.3, height: 0.15 }, eyesY: -0.02 } : { eyes: "O", mouth: "smile", mouthOpen: 0.2 + 0.4 * Math.abs(Math.sin(f / 19)), mouthScale: 1.1 + 0.25 * Math.abs(Math.sin(f / 19)), brows: { ang: 0.14, height: 0.07 }, eyesY: 0.02 };
  face = { ...face, blink: blinkAt(f, [92, 232]) };
  return { hips: add(w.hips, sway(f, 3.3).map((v, i) => i === 0 ? 0 : v * 0.6) as V3), turn, lean: [0, 0.04 * w.env], footR: w.footR, footL: w.footL, handR, handL,
    elbowPoleR: dl(turn, 2.2, 0.8, -0.6), elbowPoleL: dl(turn, -1.2, -0.7, -0.3),
    kneePoleR: dl(turn, 0.2, 0, 1), kneePoleL: dl(turn, -0.2, 0, 1),
    head: { turn: mix(0.15, 0.55, greet), tilt: 0.06 * greet, dy: 0.02 * Math.sin(f / 11) }, face }; // gaze tegas ke bangku tujuan
}
export function kidPose(f: number): Pose3 {
  const at = hipsStand(KID_AT), turn = -1.05; // menghadap laut kiri + sedikit ke kamera
  const bounce = Math.abs(Math.sin(f / 9)) * 0.045;
  const point = 0.5 + 0.5 * Math.sin(f / 33);
  const handR = local(at, turn, 0.85, 1.25 + 0.35 * point, 0.45); // menunjuk pulau/perahu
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
    handR: local(hips0, turn, 0.66, 0.55 + 0.55 * laugh, 0.68),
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
    handR: local(hips0, turn, 0.68, 0.55 + 0.62 * talk, 0.66),
    handL: local(hips0, turn, -0.56, 0.42, 0.52),
    head: { turn: 0.3, tilt: 0.06 * Math.sin(f / 18), dy: 0.02 * Math.sin(f / 12) } });
  p.hips = add(p.hips, sway(f, 10.1)); return p;
}

// ---------- beat 3: balkon ----------
export function balcWPose(f: number): Pose3 {
  const at = hipsStand(BALC_W_AT), turn = 0.08;
  const wave = ramp(f, BEATS.waveStart, BEATS.waveStart + 16);
  const handL = D3(balconyRailGrip()); handL[1] += m2D(HAND_R) + 0.02; // tangan kiri di atas rel kaca
  const restR = local(at, turn, 0.62, 0.66, 0.5);
  const waveR = local(at, turn, 0.74 + 0.16 * Math.sin(f / 3.4), 1.78 + 0.06 * Math.cos(f / 3.4), 0.32);
  const handR = mix3(restR, waveR, wave); // lambaian besar di atas kepala sisi laut, siluet lawan laut/langit
  let face = faceChange(
    { eyes: "O", mouth: "smile", mouthScale: 1.15, brows: { ang: 0.16, height: 0.08 }, eyesY: 0.08 },
    { eyes: "arc", mouth: "laugh", mouthOpen: 1, mouthScale: 1.55, brows: { ang: 0.34, height: 0.18 }, eyesY: 0.06 }, wave);
  face = { ...face, blink: blinkAt(f, [40, 160, 288]) };
  const p = stance({ at, turn, weight: 1, handR, handL, face,
    elbowR: dl(turn, 2.2, 1.2, 0.2), elbowL: dl(turn, -2.4, -0.6, 0.3),
    head: { turn: 0.38 * wave, tilt: 0.16 * Math.sin(f / 6) * wave, dy: 0.055 * Math.abs(Math.sin(f / 7)) * wave } }); // gaze turun tegas ke pelayan/dek di bawah, badan ikut melambai
  p.hips = add(p.hips, sway(f, 6.2)); return p;
}
export function balcMPose(f: number): Pose3 {
  const at = hipsStand(BALC_M_AT), turn = -0.12;
  const slide = 0.05 * Math.sin(f / 43); // tangan bergeser pelan di rel saat berat badan pindah
  const shade = Math.max(0, Math.sin(f / 47 + 2)) ** 2; // berkala menunjuk/menaungi mata ke horizon
  const handR = mix3(local(at, turn, 0.58 + slide, 0.74, 0.64), local(at, turn, 0.85, 1.45, 0.55), shade);
  const handL = local(at, turn, -0.58 + slide, 0.74, 0.64);
  let face: Face = { eyes: "O", mouth: "smile", mouthScale: 0.95 + 0.3 * Math.sin(f / 37),
    brows: { ang: 0.06, height: 0.02 }, eyesY: 0.03 };
  face = { ...face, blink: blinkAt(f, [84, 220]) };
  const p = stance({ at, turn, weight: -1, lean: [0, 0.1], handR, handL, face,
    head: { turn: -0.45, tilt: 0.04, dy: 0.016 * Math.sin(f / 17 + 2) } }); // gaze tetap ke horizon laut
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
    handR: local(at, turn, 0.7 + 0.1 * Math.sin(f / 4), 0.78 + 0.92 * wave, 0.44), // membalas lambaian
    handL: local(at, turn, -0.58, 0.74, 0.62),
    head: { turn: 0.3, tilt: 0.08 * wave, dy: 0.03 * wave } }); // gaze turun ke dek membalas lambaian
  p.hips = add(p.hips, sway(f, 11.3)); return p;
}
export function upperMPose(f: number): Pose3 {
  const at = hipsStand(UPPER_M_AT), turn = -0.18;
  const sip = Math.max(0, Math.sin(f / 44 + 1)) ** 2;
  let face: Face = { eyes: "O", mouth: "smile", mouthScale: 0.95 + 0.3 * Math.sin(f / 29),
    brows: { ang: 0.07, height: 0.03 }, eyesY: 0.03 };
  face = { ...face, blink: blinkAt(f, [58, 196]) };
  const p = stance({ at, turn, weight: 1, lean: [0, 0.08], face,
    handR: mix3(local(at, turn, 0.58, 0.76, 0.6), mouthOf(at, turn), sip * 0.85), // kopi
    handL: local(at, turn, -0.58, 0.74, 0.62),
    head: { turn: -0.4, tilt: 0.04, dy: 0.018 * Math.sin(f / 15 + 1) } }); // gaze tetap ke laut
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
  "perempuan-balkon": "pelayan", "pria-balkon": "laut", "anak-balkon": "es-krim",
  "perempuan-kafe": "pria-kafe", "pria-kafe": "perempuan-kafe",
  "perempuan-atas": "dek", "pria-atas": "laut",
};
