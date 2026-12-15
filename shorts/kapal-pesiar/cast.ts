// Kapal Pesiar Santai · THE CAST: data saja, bentuk karakter sistem kit Wink.
// 2-4 bentuk warna besar per karakter, terbaca dari topi/rambut dan pakaian.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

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

export interface CastMember { id: string; style: Style3; face: Face }

/** perempuan makan: gaun koral, topi jerami, rambut cokelat */
export const EATER_W: CastMember = { id: "perempuan-makan",
  style: { ...base(401), width: 1.0, clothes: dress("#e85d4a", "#f6ecd8"),
    hat: { t: "straw", color: "#eed9a8", band: "#e85d4a" }, hair: { color: "#5a3a22", theta: 0.78 } },
  face: { eyes: "O", mouth: "smile", brows: { ang: 0.1, height: 0.04 }, eyesY: 0.02 } };
/** pria makan: kemeja teal, rambut hitam */
export const EATER_M: CastMember = { id: "pria-makan",
  style: { ...base(402), width: 1.08, clothes: shirt("#1f7a8c"), hat: null, hair: { color: "#241a12", theta: 0.68 } },
  face: { eyes: "moon", lid: 0.4, mouth: "smile", brows: { ang: 0.08, height: 0.03 }, eyesY: 0.03 } };
/** pria santai bangku: kemeja kuning, topi jerami */
export const LOUNGER_M: CastMember = { id: "pria-santai",
  style: { ...base(403), width: 1.1, clothes: shirt("#f2b92e", "#fff6e2"),
    hat: { t: "straw", color: "#f2e2b8", band: "#1f7a8c" }, hair: { color: "#3a2c20", theta: 0.7 } },
  face: { eyes: "arc", mouth: "smile", brows: null, eyesY: 0.02 } };
/** perempuan membaca: gaun ungu, kuncir */
export const READER_W: CastMember = { id: "perempuan-baca",
  style: { ...base(404), width: 0.98, clothes: dress("#7a4a9e", "#f2b92e"), hat: null,
    hair: { color: "#2c1e14", theta: 0.74 }, ponytail: { color: "#2c1e14", band: "#f2b92e" } },
  face: { eyes: "moon", lid: 0.55, mouth: "smile", mouthScale: 0.85, brows: { ang: 0.06, height: 0.02 }, eyesY: 0.05 } };
/** pelayan: putih band merah, rambut rapi */
export const WAITER: CastMember = { id: "pelayan",
  style: { ...base(405), width: 1.02, clothes: dress("#f6ecd8", "#d92b20"), hat: null, hair: { color: "#1c1410", theta: 0.66 } },
  face: { eyes: "O", mouth: "smile", brows: { ang: 0.1, height: 0.04 }, eyesY: 0.02 } };
/** anak pagar: hijau, kecil */
export const KID: CastMember = { id: "anak-pagar",
  style: { ...base(406), width: 0.9, size: 0.78, clothes: shirt("#2e9e5b"), hat: null, hair: { color: "#241a12", theta: 0.72 } },
  face: { eyes: "O", mouth: "o", mouthOpen: 0.45, brows: { ang: 0.16, height: 0.08 }, eyesY: 0.02 } };
/** perempuan pagar: gaun biru laut, topi jerami lebar */
export const RAIL_W: CastMember = { id: "perempuan-pagar",
  style: { ...base(407), width: 1.0, clothes: dress("#2f62c9", "#ffffff"),
    hat: { t: "straw", color: "#f6ecd8", band: "#2f62c9" }, hair: { color: "#6e4526", theta: 0.8 } },
  face: { eyes: "arc", mouth: "smile", brows: null, eyesY: 0.02 } };
/** perempuan balkon: gaun merah muda cerah, kuncir, melambai */
export const BALC_W: CastMember = { id: "perempuan-balkon",
  style: { ...base(408), width: 1.0, clothes: dress("#e83e8c", "#ffffff"), hat: null,
    hair: { color: "#3a2418", theta: 0.76 }, ponytail: { color: "#3a2418", band: "#ffffff" } },
  face: { eyes: "O", mouth: "smile", brows: { ang: 0.12, height: 0.05 }, eyesY: 0.02 } };
/** pria balkon: kemeja navy, kumis */
export const BALC_M: CastMember = { id: "pria-balkon",
  style: { ...base(409), width: 1.12, clothes: shirt("#27409a"), hat: null,
    hair: { color: "#4a4a4a", theta: 0.68 }, mark: { t: "mustache" } },
  face: { eyes: "moon", lid: 0.42, mouth: "smile", brows: { ang: 0.06, height: 0.02 }, eyesY: 0.03 } };
/** anak balkon: oranye, kecil, makan es */
export const BALC_KID: CastMember = { id: "anak-balkon",
  style: { ...base(410), width: 0.9, size: 0.8, clothes: shirt("#f2762e"), hat: null, hair: { color: "#241a12", theta: 0.72 } },
  face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.6, brows: { ang: 0.14, height: 0.07 }, eyesY: 0.02 } };

export const TABLE2_W: CastMember = { id: "perempuan-meja2",
  style: { ...base(411), width: 1.0, clothes: dress("#2e9e5b", "#ffffff"), hat: null, hair: { color: "#1c1410", theta: 0.76 } },
  face: { eyes: "arc", mouth: "laugh", mouthOpen: 0.6, brows: { ang: 0.14, height: 0.06 }, eyesY: 0.02 } };
export const TABLE2_M: CastMember = { id: "pria-meja2",
  style: { ...base(412), width: 1.06, clothes: shirt("#e85d4a"), hat: { t: "straw", color: "#eed9a8", band: "#27409a" }, hair: { color: "#3a2c20", theta: 0.7 } },
  face: { eyes: "O", mouth: "smile", brows: { ang: 0.1, height: 0.04 }, eyesY: 0.02 } };
export const BALC2_W: CastMember = { id: "perempuan-balkon2",
  style: { ...base(413), width: 0.98, clothes: dress("#f2b92e", "#e85d4a"), hat: null, hair: { color: "#5a3a22", theta: 0.78 } },
  face: { eyes: "arc", mouth: "smile", brows: null, eyesY: 0.02 } };
export const BALC2_M: CastMember = { id: "pria-balkon2",
  style: { ...base(414), width: 1.08, clothes: shirt("#ffffff", "#1f7a8c"), hat: null, hair: { color: "#241a12", theta: 0.68 } },
  face: { eyes: "moon", lid: 0.45, mouth: "smile", brows: { ang: 0.07, height: 0.03 }, eyesY: 0.03 } };
export const CAST = [EATER_W, EATER_M, LOUNGER_M, READER_W, WAITER, KID, RAIL_W, BALC_W, BALC_M, BALC_KID, TABLE2_W, TABLE2_M, BALC2_W, BALC2_M];
