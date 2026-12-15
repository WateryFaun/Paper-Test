// Menara Jam · LAYOUT: posisi dan waktu sebagai angka murni (meter, y=0 plaza).
// Scene dan trace membaca angka yang sama.
export const FPS = 30, FRAMES = 300, WIDTH = 540, HEIGHT = 960;
export const D_SCALE = 0.5;
export type V3 = [number, number, number];

export const TOWER: [number, number] = [0, -10];       // hero di belakang
export const KEEPER: [number, number] = [-0.35, 0.4];  // penjaga menara, subjek beat
export const KID: [number, number] = [1.05, 1.0];     // anak penonton
export const ROPE_TOP: V3 = [0, 10.35, -7.75];       // tali dari lengkung lonceng menara
export const LAMP_FG: [number, number] = [-3.4, 4.6];
export const CRATES: [number, number] = [3.1, 3.4];

export const BEATS = { pullEnd: 96, ring: 96, proud: 196 };
/** caption 1 kata paten alex-shorts (frame) */
export const WORDS = [
  { t: "Tarik...", f0: 8, f1: 34 }, { t: "tarik...", f0: 40, f1: 66 },
  { t: "Sekali", f0: 68, f1: 84 }, { t: "lagi!", f0: 84, f1: 100 },
  { t: "Loncengnya", f0: 104, f1: 130 }, { t: "bunyi!", f0: 130, f1: 152 },
  { t: "Jarumnya", f0: 158, f1: 182 }, { t: "berputar!", f0: 182, f1: 206 },
  { t: "Jamnya", f0: 210, f1: 234 }, { t: "jalan", f0: 234, f1: 258 },
  { t: "lagi!", f0: 258, f1: 284 },
];

// ---------- kamera Wink pola tunjuk Rick (Watery 2026-12-15) ----------
// Satu gerakan kontinu tidak pernah berhenti. Tiap beat zoom in sampai
// tepat ke tempat/benda yang dibahas (tengah, cukup besar terbaca), lalu
// perlahan zoom out sambil berpindah ke orang yang melakukan kegiatannya.
// Caption bukan pengganti penunjukan kamera.
export type Shot = { pos: V3; target: V3; fov: number; roll: number };
type CamKey = { f: number; pos: V3; target: V3; fov: number; tunjuk: string };
export const CAM_KEYS: CamKey[] = [
  { f: 0,   pos: [-3.2, 2.0, 8.4],  target: [-0.25, 1.9, -1.2],   fov: 58, tunjuk: "lebar plaza dan menara" },
  { f: 45,  pos: [1.7, 1.75, 4.3],  target: [-0.27, 1.15, 0.75], fov: 42, tunjuk: "zoom in tepat tali di tangan penjaga" },
  { f: 70,  pos: [1.58, 1.68, 4.1], target: [-0.27, 1.1, 0.78],  fov: 41, tunjuk: "tahan di tali, dorong sangat pelan" },
  { f: 96,  pos: [1.45, 1.6, 3.9],  target: [-0.27, 1.05, 0.8],  fov: 40, tunjuk: "tarikan ketiga" },
  { f: 140, pos: [2.7, 8.4, -0.8],  target: [0, 10.65, -7.75],   fov: 26, tunjuk: "zoom in tepat lonceng bunyi" },
  { f: 156, pos: [2.55, 8.6, -1.1], target: [0, 10.65, -7.75],   fov: 25, tunjuk: "tahan di lonceng selama kata bunyi" },
  { f: 188, pos: [2.9, 6.8, 0.6],   target: [0, 8.85, -8.25],    fov: 26, tunjuk: "turun pendek di menara, zoom in tepat muka jam" },
  { f: 202, pos: [2.8, 6.9, 0.3],   target: [0, 8.85, -8.25],    fov: 25, tunjuk: "tahan di muka jam selama kata berputar" },
  { f: 228, pos: [2.7, 4.6, 3.2],   target: [0.15, 4.6, -3.4],   fov: 36, tunjuk: "zoom out turun perlahan ke plaza" },
  { f: 252, pos: [2.4, 2.0, 5.7],   target: [0.3, 1.2, 0.7],     fov: 46, tunjuk: "zoom out perlahan berpindah ke penjaga bangga dan anak" },
  { f: 299, pos: [2.9, 2.4, 6.2],   target: [0.1, 1.6, -0.2],    fov: 50, tunjuk: "zoom out perlahan penutup" },
];
// Catmull-Rom antar kunci: kecepatan dan arah kontinu di titik kunci,
// tidak ada berhenti/berangkat mendadak; drift kecil menjaga paralaks.
const cr = (p0: number, p1: number, p2: number, p3: number, t: number) => {
  const m1 = 0.2 * (p2 - p0), m2 = 0.2 * (p3 - p1), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p1 + (t3 - 2 * t2 + t) * m1 +
    (-2 * t3 + 3 * t2) * p2 + (t3 - t2) * m2;
};
export const camAt = (F: number): Shot => {
  const keys = CAM_KEYS;
  let i = 0;
  while (i < keys.length - 2 && F > keys[i + 1].f) i++;
  const a = keys[Math.max(0, i - 1)], b = keys[i], c = keys[i + 1],
    d = keys[Math.min(keys.length - 1, i + 2)];
  const t = Math.min(1, Math.max(0, (F - b.f) / (c.f - b.f)));
  const mix3 = (get: (k: CamKey) => V3): V3 =>
    [0, 1, 2].map((j) => cr(get(a)[j], get(b)[j], get(c)[j], get(d)[j], t)) as V3;
  const pos = mix3((k) => k.pos), target = mix3((k) => k.target);
  pos[0] += 0.22 * Math.sin(F * 0.021);   // lengkung samping halus untuk paralaks
  pos[1] += 0.08 * Math.sin(F * 0.017 + 1.3);
  const fov = cr(a.fov, b.fov, c.fov, d.fov, t);
  return { pos, target, fov, roll: 0.6 * Math.sin((F / (FRAMES - 1)) * Math.PI) };
};
