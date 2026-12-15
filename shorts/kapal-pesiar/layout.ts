// Kapal Pesiar Santai · LAYOUT: letak dan waktu sebagai angka murni (tanpa three.js).
// Scene, checks, dan trace membaca angka yang sama dari file ini (kontak satu sumber).
// Satuan meter di dek terbuka: x kiri-kanan kapal, y naik dari lantai dek, z ke kamera (+z).
// Bangunan kabin balkon di z negatif, laut mengelilingi di luar pagar x = ±6,4.
// Karakter bekerja dalam D (lebar kepala): 1 D = D_SCALE m.

export const FPS = 30, FRAMES = 300, WIDTH = 540, HEIGHT = 960;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;
export type V3m = [number, number, number];

// ---------- tanda di dek (m) ----------
/** meja makan bundar kiri depan; pasangan duduk menghadap kamera dan satu sama lain */
export const TABLE = { at: [-4.3, 0, 1.6] as V3m, topY: 0.74, r: 0.55 };
/** piring perempuan di atas meja, dekat sisi kameranya; titik sentuh sendok dari fungsi ini */
export const plateAt = (): V3m => [TABLE.at[0] - 0.18, TABLE.topY + 0.03, TABLE.at[2] + 0.22];
export const plate2At = (): V3m => [TABLE.at[0] + 0.24, TABLE.topY + 0.03, TABLE.at[2] - 0.05];
export const EATER_W_AT: V3m = [-4.9, 0, 1.9];   // duduk kursi kiri meja
export const EATER_M_AT: V3m = [-3.7, 0, 1.2];   // duduk kursi kanan meja
export const SEAT_Y = 0.46;

/** bangku santai kanan tengah, sandaran miring ke belakang (-z), kaki ke kamera */
export const LOUNGER = { at: [-4.1, 0, -1.9] as V3m, seatY: 0.42, backTilt: 0.62 };
export const LOUNGER2 = { at: [-2.75, 0, -2.1] as V3m, seatY: 0.42, backTilt: 0.62 };
/** meja kecil di antara dua bangku; gelas pria santai di atasnya, titik genggam dari fungsi ini */
export const SIDE_TABLE = { at: [-3.42, 0, -1.95] as V3m, topY: 0.62 };
export const glassAt = (): V3m => [SIDE_TABLE.at[0] - 0.08, SIDE_TABLE.topY + 0.09, SIDE_TABLE.at[2] + 0.05];
export const bookAt = (): V3m => [LOUNGER2.at[0] - 0.05, 0.78, LOUNGER2.at[2] + 0.28];

/** payung dek di belakang bangku santai */
export const UMBRELLA = { at: [-3.45, 0, -2.95] as V3m, topY: 2.35, r: 1.35 };
/** kolam kecil kanan depan */
export const POOL = { at: [3.4, 0, 2.6] as V3m, w: 2.2, d: 1.5, rimY: 0.32 };
/** pagar dek kedua sisi */
export const RAIL_X = 6.4, RAIL_Y = 1.05;
export const KID_AT: V3m = [4.7, 0, -2.2];
export const RAIL_W_AT: V3m = [-5.3, 0, -3.9];
/** pelayan berjalan melintasi dek tengah membawa nampan */
export const WAITER_FROM: V3m = [3.6, 0, -3.4], WAITER_TO: V3m = [-3.4, 0, -3.1];
export const trayAt = (hips: V3m): V3m => [hips[0] + 0.32, hips[1] + 0.62, hips[2] + 0.18];

/** bangunan kabin balkon: lantai balkon tingkat 1 dan 2, rel balkon tempat tangan bersandar */
export const BALCONY = { floorY: 3.05, floor2Y: 5.9, frontZ: -6.6, railY: 3.05 + 1.02 };
export const BALC_W_AT: V3m = [0.9, BALCONY.floorY, -6.38];
export const BALC_M_AT: V3m = [-2.7, BALCONY.floorY, -6.38];
export const BALC_KID_AT: V3m = [2.7, BALCONY.floorY, -6.38];
/** titik genggam rel balkon dari fungsi layout: rel silinder mendatar di depan perempuan balkon */
export const balconyRailGrip = (): V3m => [BALC_W_AT[0] - 0.34, BALCONY.railY + 0.035, BALCONY.frontZ + 0.42];
export const FUNNEL = { at: [0, 8.6, -10.5] as V3m, r: 1.5, h: 3.4 };
export const LAMP_L: V3m = [-3.9, 0, 4.6], LAMP_R: V3m = [4.1, 0, 4.4];

// ---------- waktu (frame) ----------
export const BEATS = {
  eatSpoon: [28, 58] as [number, number],     // sendok dari piring ke mulut
  eatSmile: 62,
  toast: [70, 92] as [number, number],        // pasangan mengangkat gelas
  glassLift: [128, 152] as [number, number],  // gelas diangkat ke mulut
  glassDown: [172, 192] as [number, number],
  waveStart: 248,
};
/** kata caption satu-satu (frame), mengikuti beat */
export const WORDS = [
  { t: "Di", f0: 0, f1: 16 }, { t: "kapal", f0: 16, f1: 34 }, { t: "pesiar,", f0: 34, f1: 54 },
  { t: "semua", f0: 54, f1: 72 }, { t: "menikmati", f0: 72, f1: 92 }, { t: "momennya.", f0: 92, f1: 112 },
  { t: "Ada", f0: 112, f1: 128 }, { t: "yang", f0: 128, f1: 144 }, { t: "makan", f0: 144, f1: 162 },
  { t: "santai,", f0: 162, f1: 182 }, { t: "bersantai", f0: 182, f1: 202 }, { t: "di", f0: 202, f1: 216 },
  { t: "bangku,", f0: 216, f1: 236 }, { t: "melambai", f0: 236, f1: 258 }, { t: "dari", f0: 258, f1: 274 },
  { t: "balkon.", f0: 274, f1: 300 },
];

// ---------- kamera: SATU gerakan kontinu pola tunjuk Rick ----------
// zoom in tepat ke yang dibahas -> ditahan -> zoom out berpindah ke pelaku berikutnya.
export type Shot = { pos: V3m; target: V3m; fov: number; roll: number };
const KEYS: { f: number; pos: V3m; target: V3m; fov: number }[] = [
  { f: 0,   pos: [-1.5, 1.95, 6.1], target: [-4.55, 1.1, 1.6],  fov: 50 },
  { f: 38,  pos: [-2.0, 1.7, 5.0],  target: [-4.6, 1.05, 1.65], fov: 46 },
  { f: 78,  pos: [-2.15, 1.65, 4.7], target: [-4.6, 1.1, 1.6],  fov: 45 },
  { f: 95,  pos: [-1.95, 1.8, 2.15], target: [-3.95, 1.0, -1.5],  fov: 48 },
  { f: 140, pos: [-1.95, 1.55, 0.85], target: [-4.05, 0.85, -1.85], fov: 45 },
  { f: 185, pos: [-2.2, 1.85, 0.9],  target: [-4.6, 1.25, -3.2],  fov: 47 },
  { f: 215, pos: [-2.7, 2.3, -0.7],  target: [-5.15, 1.45, -3.8], fov: 46 },
  { f: 245, pos: [1.7, 4.3, -2.3],  target: [0.9, 4.05, -6.4],  fov: 43 },
  { f: 275, pos: [1.6, 4.25, -2.45], target: [0.9, 4.0, -6.4],  fov: 42 },
  { f: 299, pos: [1.85, 4.05, -1.7], target: [0.75, 3.7, -6.2], fov: 46 },
];
const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const lerp3 = (a: V3m, b: V3m, t: number): V3m => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const camAt = (F: number): Shot => {
  let i = 0; while (i < KEYS.length - 2 && F > KEYS[i + 1].f) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = smooth((F - a.f) / (b.f - a.f));
  const pos = lerp3(a.pos, b.pos, t), target = lerp3(a.target, b.target, t);
  // lengkung samping kecil + gerak halus supaya kamera tidak pernah diam, tanpa handheld
  pos[0] += 0.14 * Math.sin(F / 47); pos[1] += 0.05 * Math.sin(F / 61 + 1.3);
  target[0] += 0.05 * Math.sin(F / 53 + 0.7);
  return { pos, target, fov: a.fov + (b.fov - a.fov) * t, roll: 0.7 * Math.sin(F / 90) };
};
