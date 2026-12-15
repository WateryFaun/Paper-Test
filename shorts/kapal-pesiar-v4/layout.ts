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
export const DECK = { x: 6.9, zFront: 7.6, zBack: -5.7, railX: 6.75, railY: 1.08 };
/** meja makan utama (beat 1, kanan depan) */
export const TABLE = { at: [3.25, 0, 2.15] as V3m, topY: 0.74, r: 0.58 };
export const EATER_W_AT: V3m = [2.45, 0, 2.6];
export const EATER_M_AT: V3m = [3.95, 0, 1.75];
export const SEAT_Y = 0.46;
export const plateWAt = (): V3m => [2.66, TABLE.topY + 0.03, 2.76];
export const plateMAt = (): V3m => [3.58, TABLE.topY + 0.03, 1.98];
export const cupAt = (): V3m => [3.3, TABLE.topY + 0.07, 2.3];

/** dua bangku santai (beat 2, kiri tengah), sandaran ke -z, kaki ke kamera */
export const LOUNGE_A = { at: [-3.55, 0, -0.35] as V3m, seatY: 0.42, w: 0.75 };
export const LOUNGE_B = { at: [-2.05, 0, -0.75] as V3m, seatY: 0.42, w: 0.75 };
export const SIDE_TABLE = { at: [-3.98, 0, -0.38] as V3m, topY: 0.58, r: 0.24 };
export const glassAt = (): V3m => [-3.82, SIDE_TABLE.topY + 0.09, -0.27];
export const bookAt = (): V3m => [LOUNGE_B.at[0], 0.7, LOUNGE_B.at[2]];
export const UMBRELLA = { at: [-1.45, 0, -1.6] as V3m, topY: 2.8, r: 1.45 }; // tiang di sisi, kanopi meneduhi dua bangku (matahari dari kanan)

/** kolam foreground kiri (terpotong tepi frame = lapis depan) */
export const POOL = { at: [-3.7, 0, 5.5] as V3m, w: 3.4, d: 2.1, rimY: 0.34 };
/** planter + lampu foreground kanan, sengaja dekat kamera */
export const FG_PLANTER: V3m = [5.7, 0, 5.3];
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
export const WAITER_FROM: V3m = [5.4, 0, 0.9], WAITER_TO: V3m = [-5.0, 0, 0.1]; // lorong tengah depan, jembatan kamera meja->bangku
export const trayAt = (hips: V3m): V3m => [hips[0] - 0.3, hips[1] + 0.34, hips[2] + 0.16];

// ---------- bangunan kabin & balkon ----------
export const BALCONY = { floorY: 3.05, floor2Y: 5.95, frontZ: -4.35, backZ: -5.9, railTop: 1.0 };
export const BALC_W_AT: V3m = [-4.35, BALCONY.floorY, -4.55];  // melambai di tepi balkon kiri, laut di belakang tangannya
export const BALC_M_AT: V3m = [1.9, BALCONY.floorY, -4.7];
export const BALC_KID_AT: V3m = [-3.15, BALCONY.floorY, -4.7];
export const UPPER_W_AT: V3m = [0.7, BALCONY.floor2Y, -4.7];
export const UPPER_M_AT: V3m = [3.4, BALCONY.floor2Y, -4.7];
/** titik genggam rel kaca balkon perempuan melambai: rel atas di z=frontZ, tangan di atasnya */
export const balconyRailGrip = (): V3m => [BALC_W_AT[0] + 0.45, BALCONY.floorY + BALCONY.railTop + 0.03, BALCONY.frontZ - 0.02];
export const FUNNEL = { at: [-2.9, 0, -9.2] as V3m, baseY: 8.4, r: 1.45, h: 3.6 };
export const MAST: V3m = [6.0, 0, -4.1];
export const LIFE_RINGS: V3m[] = [[-6.72, 1.35, 0.4], [6.72, 1.35, 2.6], [-6.72, 1.35, -3.2]];
export const PLANTERS: V3m[] = [[-6.1, 0, 2.9], [6.15, 0, -3.9], [-1.4, 0, 4.6], [6.1, 0, 4.6]];
export const DECK_LAMPS: V3m[] = [[-6.2, 0, -1.6], [6.2, 0, 1.2]];

// ---------- latar jauh ----------
export const ISLAND: V3m = [-88, 0, -72];
export const SAILBOAT: V3m = [72, 0, -86];
export const SEA_Y = -3.4; // permukaan laut di bawah dek

// ---------- waktu (frame) ----------
export const BEATS = {
  spoon: [24, 52] as [number, number],     // sendok piring -> mulut (dua suapan), lalu senyum
  toast: [64, 90] as [number, number],     // pria makan angkat cangkir ke pasangan
  glassReach: [148, 166] as [number, number],
  glassLift: [168, 192] as [number, number], // gelas bangku santai ke mulut
  glassDown: [200, 220] as [number, number],
  waveStart: 208,                          // perempuan balkon mulai melambai
  pullWide: 242,
};
/** caption paten Alex: 1 kata, hard swap, tengah y=70,4% */
export const WORDS = [ // urutan kata disinkronkan ke beat gambar
  { t: "Di", f0: 0, f1: 14 }, { t: "kapal", f0: 14, f1: 30 }, { t: "pesiar,", f0: 30, f1: 48 },
  { t: "ada", f0: 48, f1: 62 }, { t: "yang", f0: 62, f1: 76 }, { t: "makan", f0: 76, f1: 90 },
  { t: "santai,", f0: 90, f1: 112 }, { t: "bersantai", f0: 112, f1: 140 }, { t: "di", f0: 140, f1: 156 },
  { t: "bangku,", f0: 156, f1: 180 }, { t: "melambai", f0: 180, f1: 206 }, { t: "dari", f0: 206, f1: 226 },
  { t: "balkon,", f0: 226, f1: 248 }, { t: "semua", f0: 248, f1: 266 }, { t: "menikmati", f0: 266, f1: 284 },
  { t: "momennya.", f0: 284, f1: 300 },
];
/** subjek beat yang wajib di kolom tengah saat ditahan */
export const SUBJECTS: { id: string; at: V3m; hold: [number, number] }[] = [
  { id: "perempuan-makan", at: [2.45, 0.95, 2.6], hold: [8, 56] },
  { id: "pria-makan", at: [3.95, 0.95, 1.75], hold: [72, 80] },
  { id: "pria-santai", at: [-3.35, 0.65, -0.35], hold: [194, 206] },
  { id: "perempuan-balkon", at: [-4.35, 4.3, -4.55], hold: [234, 264] },
];

// ---------- kamera: SATU gerakan kontinu, pola tunjuk Rick ----------
// zoom in tepat ke yang dibahas -> ditahan (tetap hidup) -> zoom out sambil
// berpindah ke pelaku berikutnya. Tanpa cut, tanpa handheld.
export type Shot = { pos: V3m; target: V3m; fov: number; roll: number };
const KEYS: { f: number; pos: V3m; target: V3m; fov: number }[] = [
  { f: 0,   pos: [0.75, 1.85, 6.15], target: [2.5, 0.92, 2.55],  fov: 46 },
  { f: 42,  pos: [0.95, 1.78, 5.85], target: [2.58, 0.95, 2.5],  fov: 45 },
  { f: 62,  pos: [1.1, 1.82, 5.75],  target: [2.85, 0.97, 2.35], fov: 45 },
  { f: 80,  pos: [1.55, 1.9, 5.55],  target: [3.72, 1.0, 1.95],  fov: 45 },
  { f: 94,  pos: [1.8, 2.05, 6.1],   target: [2.5, 0.98, 1.02], fov: 42 },
  { f: 110, pos: [1.7, 2.2, 6.9],   target: [1.35, 0.95, 0.35], fov: 40 },
  { f: 126, pos: [0.85, 1.95, 5.1],  target: [0.45, 0.95, -0.15], fov: 44 },
  { f: 136, pos: [0.1, 1.86, 4.15],  target: [0.05, 0.95, -0.25], fov: 46 },
  { f: 152, pos: [-0.55, 1.88, 3.9], target: [-0.65, 0.95, -0.45], fov: 46 },
  { f: 166, pos: [-0.9, 1.85, 3.8],  target: [-2.0, 0.92, -0.65], fov: 45 },
  { f: 182, pos: [-0.8, 1.95, 4.2], target: [-2.45, 0.98, -0.65], fov: 46 },
  { f: 190, pos: [-1.05, 2.0, 4.0], target: [-3.3, 1.02, -0.7], fov: 45 },
  { f: 198, pos: [-1.15, 2.0, 3.95], target: [-3.45, 1.05, -0.7], fov: 45 },
  { f: 206, pos: [-1.45, 2.2, 3.55], target: [-3.55, 1.25, -0.95], fov: 44 },
  { f: 216, pos: [-2.2, 3.0, 1.6], target: [-4.1, 3.2, -3.6], fov: 42 },
  { f: 222, pos: [-2.55, 3.55, 0.7], target: [-4.3, 4.05, -4.5], fov: 42 },
  { f: 234, pos: [-2.4, 3.92, 1.1], target: [-4.35, 4.22, -4.55], fov: 42 },
  { f: 264, pos: [-2.45, 4.0, 0.85], target: [-4.35, 4.2, -4.55], fov: 42 },
  { f: 299, pos: [-2.05, 3.1, 1.05], target: [-4.12, 4.82, -5.0], fov: 43 },
];
const lerp3 = (a: V3m, b: V3m, t: number): V3m => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Hermite diskala waktu: kecepatan kamera kontinu antar key berjarak tak seragam */
const hermite = (p0: V3m, p1: V3m, p2: V3m, p3: V3m,
  f0: number, f1: number, f2: number, f3: number, t: number): V3m => {
  const dt = f2 - f1, t2 = t * t, t3 = t2 * t;
  return [0, 1, 2].map((i) => {
    const m1 = (p2[i] - p0[i]) / Math.max(1, f2 - f0) * dt;
    const m2 = (p3[i] - p1[i]) / Math.max(1, f3 - f1) * dt;
    return (2 * t3 - 3 * t2 + 1) * p1[i] + (t3 - 2 * t2 + t) * m1 +
      (-2 * t3 + 3 * t2) * p2[i] + (t3 - t2) * m2;
  }) as V3m;
};
export const camAt = (F: number): Shot => {
  let i = 0; while (i < KEYS.length - 2 && F > KEYS[i + 1].f) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = Math.min(1, Math.max(0, (F - a.f) / (b.f - a.f)));
  const p0 = KEYS[Math.max(0, i - 1)], p3 = KEYS[Math.min(KEYS.length - 1, i + 2)];
  const pos = hermite(p0.pos, a.pos, b.pos, p3.pos, p0.f, a.f, b.f, p3.f, t);
  const target = hermite(p0.target, a.target, b.target, p3.target, p0.f, a.f, b.f, p3.f, t);
  pos[0] += 0.1 * Math.sin(F / 37); pos[1] += 0.035 * Math.sin(F / 53 + 1.1);
  target[0] += 0.035 * Math.sin(F / 47 + 0.6); target[1] += 0.015 * Math.sin(F / 59);
  return { pos, target, fov: a.fov + (b.fov - a.fov) * t, roll: 0.6 * Math.sin(F / 95) };
};

