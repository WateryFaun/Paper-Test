// Kapal Pesiar v4 · CAST — data gaya saja; bentuk/ekspresi sistem karakter kit Wink utuh.
// Tiap karakter 2-4 bentuk warna besar terbaca di ukuran HP: topi/rambut + pakaian.
import type { Style3 } from "../../kit/character/build";

const SKIN = "#FFF3E3";
const base = (seed: number): Style3 => ({
  stripeA: "#3a3f52", stripeB: "#f6ecd8", bandana: "#8a5a33", dots: "#f6ecd8",
  skin: SKIN, skinShade: [0.92, 0.86, 0.95], seed,
});
const dress = (color: string, band: string): Style3["clothes"] => [
  { t: "plain", color }, { t: "band", s0: 0.3, s1: 0.5, color: band },
];
const shirt = (color: string, inner = "#f6ecd8"): Style3["clothes"] => [
  { t: "plain", color }, { t: "open", s0: 0.5, s1: 1.28, a0: 0.1, a1: 0.3, inner },
];

export interface CastMember { id: string; style: Style3 }
export const CAST: CastMember[] = [
  { id: "perempuan-makan", style: { ...base(501), width: 1.0, clothes: dress("#e85d4a", "#f6ecd8"),
    hat: { t: "straw", color: "#eed9a8", band: "#e85d4a" }, hair: { color: "#5a3a22", theta: 0.78 } } },
  { id: "pria-makan", style: { ...base(502), width: 1.08, clothes: shirt("#1f7a8c"), hat: null,
    hair: { color: "#241a12", theta: 0.68 } } },
  { id: "pria-santai", style: { ...base(503), width: 1.1, clothes: shirt("#f2b92e", "#fff6e2"),
    hat: { t: "straw", color: "#f2e2b8", band: "#1f7a8c" }, hair: { color: "#3a2c20", theta: 0.7 } } },
  { id: "perempuan-baca", style: { ...base(504), width: 0.98, clothes: dress("#7a4a9e", "#f2b92e"), hat: null,
    hair: { color: "#2c1e14", theta: 0.74 }, ponytail: { color: "#2c1e14", band: "#f2b92e" } } },
  { id: "pelayan", style: { ...base(505), width: 1.02, clothes: dress("#f6ecd8", "#d92b20"), hat: null,
    hair: { color: "#1c1410", theta: 0.66 } } },
  { id: "anak-pagar", style: { ...base(506), width: 0.9, size: 0.78, clothes: shirt("#2e9e5b"), hat: null,
    hair: { color: "#241a12", theta: 0.72 } } },
  { id: "perempuan-pagar", style: { ...base(507), width: 1.0, clothes: dress("#2f62c9", "#ffffff"),
    hat: { t: "straw", color: "#f6ecd8", band: "#2f62c9" }, hair: { color: "#6e4526", theta: 0.8 } } },
  { id: "perempuan-balkon", style: { ...base(508), width: 1.0, clothes: dress("#e83e8c", "#ffffff"), hat: null,
    hair: { color: "#3a2418", theta: 0.76 }, ponytail: { color: "#3a2418", band: "#ffffff" } } },
  { id: "pria-balkon", style: { ...base(509), width: 1.12, clothes: shirt("#27409a"), hat: null,
    hair: { color: "#4a4a4a", theta: 0.68 }, mark: { t: "mustache" } } },
  { id: "anak-balkon", style: { ...base(510), width: 0.9, size: 0.8, clothes: shirt("#f2762e"), hat: null,
    hair: { color: "#241a12", theta: 0.72 } } },
  { id: "perempuan-kafe", style: { ...base(511), width: 1.0, clothes: dress("#2e9e5b", "#ffffff"), hat: null,
    hair: { color: "#1c1410", theta: 0.76 } } },
  { id: "pria-kafe", style: { ...base(512), width: 1.06, clothes: shirt("#e85d4a"),
    hat: { t: "straw", color: "#eed9a8", band: "#27409a" }, hair: { color: "#3a2c20", theta: 0.7 } } },
  { id: "perempuan-atas", style: { ...base(513), width: 0.98, clothes: dress("#f2b92e", "#e85d4a"), hat: null,
    hair: { color: "#5a3a22", theta: 0.78 } } },
  { id: "pria-atas", style: { ...base(514), width: 1.08, clothes: shirt("#ffffff", "#1f7a8c"), hat: null,
    hair: { color: "#241a12", theta: 0.68 } } },
];
export const styleOf = (id: string) => CAST.find((c) => c.id === id)!.style;
