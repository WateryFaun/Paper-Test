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
export const plateWAt = (): V3m => [2.9, TABLE.topY + 0.03, 2.4]; // piring di tengah meja, segmen torso-tangan tidak menembusnya
export const plateMAt = (): V3m => [3.58, TABLE.topY + 0.03, 1.98];
export const cupAt = (): V3m => [3.3, TABLE.topY + 0.07, 2.3];

/** dua bangku santai (beat 2, kiri tengah), sandaran ke -z, kaki ke kamera */
export const LOUNGE_A = { at: [-3.2, 0, -0.35] as V3m, seatY: 0.42, w: 0.75 };
export const LOUNGE_B = { at: [-2.05, 0, -0.75] as V3m, seatY: 0.42, w: 0.75 };
export const SIDE_TABLE = { at: [-3.62, 0, -0.38] as V3m, topY: 0.58, r: 0.24 };
export const glassAt = (): V3m => [-3.46, SIDE_TABLE.topY + 0.09, -0.27];
export const bookAt = (): V3m => [LOUNGE_B.at[0], 0.7, LOUNGE_B.at[2]];
export const UMBRELLA = { at: [-0.95, 0, -2.05] as V3m, topY: 2.8, r: 0.8 }; // tiang timur bangku (matahari timur): kanopi meneduhi bangku, di luar jalur kamera balkon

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
export const WAITER_FROM: V3m = [2.2, 0, 0.15], WAITER_TO: V3m = [-0.55, 0, -0.95]; // lorong tengah -> berhenti di samping bangku, tidak menyeberang depan subjek
export const trayAt = (hips: V3m): V3m => [hips[0] - 0.42, hips[1] + 0.42, hips[2] + 0.05];

// ---------- bangunan kabin & balkon ----------
export const BALCONY = { floorY: 3.05, floor2Y: 5.95, frontZ: -4.35, backZ: -5.9, railTop: 1.0 };
export const BALC_W_AT: V3m = [-4.35, BALCONY.floorY, -4.55];  // melambai di tepi balkon kiri, laut di belakang tangannya
export const BALC_M_AT: V3m = [1.9, BALCONY.floorY, -4.7];
export const BALC_KID_AT: V3m = [-3.15, BALCONY.floorY, -4.7];
export const UPPER_W_AT: V3m = [0.7, BALCONY.floor2Y, -4.7];
export const UPPER_M_AT: V3m = [3.4, BALCONY.floor2Y, -4.7];
/** titik genggam rel kaca balkon perempuan melambai: rel atas di z=frontZ, tangan di atasnya */
export const balconyRailGrip = (): V3m => [BALC_W_AT[0] + 0.45, BALCONY.floorY + BALCONY.railTop + 0.03, BALCONY.frontZ - 0.02];
export const FUNNEL = { at: [-5.85, 0, -5.55] as V3m, baseY: 3.2, r: 1.05, h: 4.4 }; // corong di casing samping kiri kabin (bukan tertanam di badan kabin): terbaca frame akhir, kepala subjek tetap >=90px
export const MAST: V3m = [6.0, 0, -4.1];
export const LIFE_RINGS: V3m[] = [[-6.72, 1.35, 0.4], [6.72, 1.35, 2.6], [-6.72, 1.35, -3.2]];
export const PLANTERS: V3m[] = [[-6.1, 0, 2.9], [6.15, 0, -3.9], [6.0, 0, 3.4], [6.1, 0, 4.6]]; // tidak ada planter di jalur kamera bangku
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
  { id: "pria-makan", at: [3.95, 0.65, 1.75], hold: [70, 80] },
  { id: "pria-santai", at: [-3.0, 0.65, -0.35], hold: [194, 202] },
  { id: "perempuan-balkon", at: [-4.35, 4.3, -4.55], hold: [234, 264] },
];

// ---------- kamera: SATU gerakan kontinu, pola tunjuk Rick ----------
// zoom in tepat ke yang dibahas -> ditahan (tetap hidup) -> zoom out sambil
// berpindah ke pelaku berikutnya. Tanpa cut, tanpa handheld.
export type Shot = { pos: V3m; target: V3m; fov: number; roll: number };
const KEYS: { f: number; pos: V3m; target: V3m; fov: number }[] = [
  { f: 0,   pos: [0.75, 1.85, 6.15], target: [2.5, 0.92, 2.55],  fov: 46 },
  { f: 42,  pos: [0.95, 1.78, 5.85], target: [2.58, 0.95, 2.5],  fov: 45 },
  { f: 62,  pos: [1.1, 1.82, 5.75],  target: [3.02, 0.96, 2.22], fov: 45 },
  { f: 70,  pos: [1.25, 1.86, 5.7],  target: [3.6, 1.0, 2.0],  fov: 44.5 },
  { f: 78,  pos: [1.35, 1.88, 5.65], target: [3.7, 1.0, 1.88],   fov: 44.5 },
  { f: 86,  pos: [1.2, 1.9, 5.7],    target: [3.12, 1.0, 1.18],    fov: 44 },
  { f: 94,  pos: [0.95, 1.92, 5.75], target: [1.95, 0.98, 0.35], fov: 43.5 },
  { f: 102, pos: [1.1, 1.92, 5.65],  target: [1.5, 0.97, -0.02], fov: 43.5 },
  { f: 106, pos: [0.95, 1.92, 5.6],  target: [1.25, 0.97, -0.1], fov: 43.5 },
  { f: 122, pos: [0.45, 1.9, 5.45],  target: [0.62, 0.97, -0.45], fov: 43.5 },
  { f: 138, pos: [-0.05, 1.9, 5.3],  target: [0.0, 0.97, -0.72], fov: 43.5 },
  { f: 150, pos: [-0.45, 1.9, 5.15], target: [-0.85, 0.96, -0.88], fov: 43.5 },
  { f: 156, pos: [-0.65, 1.91, 5.05], target: [-1.35, 0.95, -0.84], fov: 43.5 },
  { f: 162, pos: [-0.85, 1.92, 4.95], target: [-1.75, 0.94, -0.8], fov: 43.5 },
  { f: 176, pos: [-1.15, 1.95, 4.8], target: [-2.1, 0.94, -0.72], fov: 43.5 },
  { f: 182, pos: [-1.28, 1.97, 4.75], target: [-2.6, 0.97, -0.7],  fov: 43 },
  { f: 186, pos: [-1.38, 1.98, 4.68], target: [-3.02, 0.99, -0.72], fov: 42.9 },
  { f: 188, pos: [-1.42, 1.99, 4.65], target: [-3.08, 1.0, -0.72],  fov: 42.8 },
  { f: 194, pos: [-1.55, 2.0, 4.55], target: [-3.18, 1.02, -0.72], fov: 42.5 },
  { f: 198, pos: [-1.7, 2.05, 4.0],   target: [-3.3, 1.05, -0.9],   fov: 40 },
  { f: 200, pos: [-1.8, 2.15, 3.75],  target: [-3.5, 1.3, -1.35], fov: 37.5 },
  { f: 204, pos: [-2.05, 2.7, 2.85],  target: [-4.0, 2.35, -3.0],    fov: 35.5 },
  { f: 206, pos: [-2.12, 2.98, 2.5], target: [-4.08, 2.85, -3.45], fov: 36.5 },
  { f: 210, pos: [-2.25, 3.35, 1.8], target: [-4.2, 3.45, -4.0],  fov: 38 },
  { f: 214, pos: [-2.38, 3.7, 1.35], target: [-4.32, 4.1, -4.5],  fov: 39.5 },
  { f: 218, pos: [-2.45, 3.9, 1.0],  target: [-4.35, 4.18, -4.55], fov: 39.5 },
  { f: 240, pos: [-2.48, 3.95, 0.85], target: [-4.35, 4.2, -4.55], fov: 40.5 },
  { f: 264, pos: [-2.45, 3.95, 0.9], target: [-4.35, 4.25, -4.6],  fov: 42 },
  { f: 282, pos: [-2.42, 3.62, 0.95], target: [-4.45, 4.62, -5.0], fov: 44 },
  { f: 299, pos: [-2.35, 3.45, 1.05], target: [-4.55, 4.78, -5.2], fov: 45.5 }, // akhir: corong kiri + subjek tengah kepala ~94px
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

