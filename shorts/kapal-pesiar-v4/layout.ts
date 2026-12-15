// Kapal Pesiar v4 · LAYOUT — satu-satunya sumber angka letak & waktu.
// Scene, props, checks, arms, trace semua membaca dari sini (kontak satu sumber).
// Satuan meter: x kiri(-)/kanan(+) kapal, y naik dari lantai dek terbuka, z ke kamera(+).
// Bangunan kabin balkon di z negatif; laut di luar pagar x=±6,9 dan jauh di belakang.
// Karakter kit bekerja dalam D (lebar kepala): 1 D = D_SCALE m.

export const FPS = 30, FRAMES = 300, WIDTH = 540, HEIGHT = 960;
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;
export type V3m = [number, number, number];

// ---------- dek terbuka ----------
export const DECK = { x: 6.9, zFront: 7.6, zBack: -4.6, railX: 6.75, railY: 1.08 };
/** meja makan utama (beat 1, kanan depan) */
export const TABLE = { at: [3.25, 0, 2.15] as V3m, topY: 0.74, r: 0.58 };
export const EATER_W_AT: V3m = [2.45, 0, 2.6];
export const EATER_M_AT: V3m = [3.95, 0, 1.75];
export const SEAT_Y = 0.46;
export const plateWAt = (): V3m => [2.7, TABLE.topY + 0.03, 2.55];
export const plateMAt = (): V3m => [3.58, TABLE.topY + 0.03, 1.98];
export const cupAt = (): V3m => [3.3, TABLE.topY + 0.07, 2.3];

/** dua bangku santai (beat 2, kiri tengah), sandaran ke -z, kaki ke kamera */
export const LOUNGE_A = { at: [-3.55, 0, -0.35] as V3m, seatY: 0.42, w: 0.75 };
export const LOUNGE_B = { at: [-2.05, 0, -0.75] as V3m, seatY: 0.42, w: 0.75 };
export const SIDE_TABLE = { at: [-4.12, 0, -0.38] as V3m, topY: 0.58, r: 0.24 };
export const glassAt = (): V3m => [-4.0, SIDE_TABLE.topY + 0.09, -0.35];
export const bookAt = (): V3m => [LOUNGE_B.at[0], 0.62, LOUNGE_B.at[2] + 0.32];
export const UMBRELLA = { at: [-2.8, 0, -1.75] as V3m, topY: 2.6, r: 1.25 };

/** kolam foreground kiri (terpotong tepi frame = lapis depan) */
export const POOL = { at: [-4.35, 0, 5.1] as V3m, w: 2.9, d: 1.9, rimY: 0.34 };
/** planter + lampu foreground kanan, sengaja dekat kamera */
export const FG_PLANTER: V3m = [5.1, 0, 6.3];
export const FG_LAMP: V3m = [-6.1, 0, 4.4];

/** meja kafe belakang kanan di bawah awning */
export const CAFE = { at: [4.7, 0, -3.3] as V3m, topY: 0.74, r: 0.5 };
export const CAFE_W_AT: V3m = [4.05, 0, -3.0];
export const CAFE_M_AT: V3m = [5.35, 0, -3.65];
export const AWNING = { at: [4.7, 2.55, -3.9] as V3m, w: 3.4, d: 1.9 };

export const KID_AT: V3m = [-6.05, 0, 1.7];       // anak di pagar kiri menunjuk laut/pulau
export const RAIL_W_AT: V3m = [6.05, 0, -0.7];    // perempuan pagar kanan meneguk minuman
export const railCupAt = (): V3m => [6.35, 1.02, -0.45];
/** pelayan berjalan di lorong tengah belakang, dari kafe ke arah bangku */
export const WAITER_FROM: V3m = [5.5, 0, -2.15], WAITER_TO: V3m = [-5.2, 0, -2.55];
export const trayAt = (hips: V3m): V3m => [hips[0] - 0.3, hips[1] + 0.34, hips[2] + 0.16];

// ---------- bangunan kabin & balkon ----------
export const BALCONY = { floorY: 3.05, floor2Y: 5.95, frontZ: -4.35, backZ: -5.9, railTop: 1.0 };
export const BALC_W_AT: V3m = [1.65, BALCONY.floorY, -4.62];   // melambai (beat 3)
export const BALC_M_AT: V3m = [-1.9, BALCONY.floorY, -4.7];
export const BALC_KID_AT: V3m = [3.7, BALCONY.floorY, -4.7];
export const UPPER_W_AT: V3m = [-0.7, BALCONY.floor2Y, -4.7];
export const UPPER_M_AT: V3m = [2.9, BALCONY.floor2Y, -4.7];
/** titik genggam rel kaca balkon perempuan melambai: rel atas di z=frontZ, tangan di atasnya */
export const balconyRailGrip = (): V3m => [BALC_W_AT[0] - 0.15, BALCONY.floorY + BALCONY.railTop + 0.03, BALCONY.frontZ - 0.05];
export const FUNNEL = { at: [-2.9, 0, -9.2] as V3m, baseY: 8.4, r: 1.45, h: 3.6 };
export const MAST: V3m = [6.0, 0, -4.1];
export const LIFE_RINGS: V3m[] = [[-6.72, 1.35, 0.4], [6.72, 1.35, 2.6], [-6.72, 1.35, -3.2]];
export const PLANTERS: V3m[] = [[-5.9, 0, -4.0], [0.2, 0, -4.05], [-1.4, 0, 3.9], [6.1, 0, 4.6]];
export const DECK_LAMPS: V3m[] = [[-6.2, 0, -1.6], [6.2, 0, 1.2]];

// ---------- latar jauh ----------
export const ISLAND: V3m = [-46, 0, -58];
export const SAILBOAT: V3m = [34, 0, -44];
export const SEA_Y = -3.4; // permukaan laut di bawah dek

// ---------- waktu (frame) ----------
export const BEATS = {
  spoon: [30, 58] as [number, number],     // sendok piring -> mulut, lalu senyum
  toast: [62, 84] as [number, number],     // pria makan angkat cangkir ke pasangan
  glassReach: [96, 116] as [number, number],
  glassLift: [118, 142] as [number, number], // gelas bangku santai ke mulut
  glassDown: [156, 176] as [number, number],
  waveStart: 196,                          // perempuan balkon mulai melambai
  pullWide: 252,
};
/** caption paten Alex: 1 kata, hard swap, tengah y=70,4% */
export const WORDS = [
  { t: "Di", f0: 0, f1: 15 }, { t: "kapal", f0: 15, f1: 33 }, { t: "pesiar,", f0: 33, f1: 52 },
  { t: "semua", f0: 52, f1: 70 }, { t: "menikmati", f0: 70, f1: 90 }, { t: "momennya.", f0: 90, f1: 110 },
  { t: "Ada", f0: 110, f1: 126 }, { t: "yang", f0: 126, f1: 142 }, { t: "makan", f0: 142, f1: 160 },
  { t: "santai,", f0: 160, f1: 180 }, { t: "bersantai", f0: 180, f1: 200 }, { t: "di", f0: 200, f1: 214 },
  { t: "bangku,", f0: 214, f1: 234 }, { t: "melambai", f0: 234, f1: 256 }, { t: "dari", f0: 256, f1: 274 },
  { t: "balkon.", f0: 274, f1: 300 },
];
/** subjek beat yang wajib di kolom tengah saat ditahan */
export const SUBJECTS: { id: string; at: V3m; hold: [number, number] }[] = [
  { id: "meja-makan", at: [3.2, 1.05, 2.15], hold: [40, 72] },
  { id: "bangku-santai", at: [-3.0, 0.95, -0.4], hold: [128, 158] },
  { id: "perempuan-balkon", at: [1.65, 4.3, -4.65], hold: [216, 250] },
];

// ---------- kamera: SATU gerakan kontinu, pola tunjuk Rick ----------
// zoom in tepat ke yang dibahas -> ditahan (tetap hidup) -> zoom out sambil
// berpindah ke pelaku berikutnya. Tanpa cut, tanpa handheld.
export type Shot = { pos: V3m; target: V3m; fov: number; roll: number };
const KEYS: { f: number; pos: V3m; target: V3m; fov: number }[] = [
  { f: 0,   pos: [0.2, 3.2, 10.6],  target: [2.9, 1.15, 2.0],   fov: 52 },
  { f: 36,  pos: [1.5, 2.0, 6.1],   target: [3.2, 1.05, 2.15],  fov: 46 },
  { f: 74,  pos: [1.65, 1.95, 5.85], target: [3.2, 1.05, 2.15], fov: 45 },
  { f: 96,  pos: [-0.3, 2.6, 5.4],  target: [-2.5, 1.0, -0.1],  fov: 49 },
  { f: 126, pos: [-1.05, 1.8, 3.2], target: [-3.05, 0.95, -0.4], fov: 45 },
  { f: 160, pos: [-1.2, 1.85, 3.0], target: [-2.95, 0.95, -0.4], fov: 45 },
  { f: 186, pos: [0.1, 3.7, 0.8],   target: [1.5, 4.2, -4.6],   fov: 48 },
  { f: 216, pos: [0.7, 4.55, -0.8], target: [1.65, 4.3, -4.65], fov: 43 },
  { f: 252, pos: [0.85, 4.6, -1.0], target: [1.65, 4.3, -4.65], fov: 42 },
  { f: 299, pos: [3.6, 5.6, 8.2],   target: [-0.3, 3.2, -3.4],  fov: 52 },
];
const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const lerp3 = (a: V3m, b: V3m, t: number): V3m => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const camAt = (F: number): Shot => {
  let i = 0; while (i < KEYS.length - 2 && F > KEYS[i + 1].f) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = smooth((F - a.f) / (b.f - a.f));
  const pos = lerp3(a.pos, b.pos, t), target = lerp3(a.target, b.target, t);
  // lengkung hidup kecil: kamera tidak pernah diam, subjek tetap di kolom tengah
  pos[0] += 0.16 * Math.sin(F / 37); pos[1] += 0.05 * Math.sin(F / 53 + 1.1);
  target[0] += 0.05 * Math.sin(F / 47 + 0.6); target[1] += 0.02 * Math.sin(F / 59);
  return { pos, target, fov: a.fov + (b.fov - a.fov) * t, roll: 0.6 * Math.sin(F / 95) };
};
