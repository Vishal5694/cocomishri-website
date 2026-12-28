import {
  COLOUR_SWATCHES,
  type AgeGroupId,
} from "@/lib/catalog/taxonomy";
import type { SampleProduct } from "@/lib/mock/sample-products";

export type PieceRole = "top" | "bottom";

export type GarmentShape =
  | "tee"
  | "shirt"
  | "snap-top"
  | "frock-top"
  | "shorts"
  | "pants"
  | "jeans"
  | "skirt";

export const TOP_TYPES: Record<string, GarmentShape> = {
  "T-shirts": "tee",
  "Shirts": "shirt",
  "Side-snap tops": "snap-top",
};

export const BOTTOM_TYPES: Record<string, GarmentShape> = {
  "Shorts": "shorts",
  "Pull-on pants": "pants",
  "Jeans": "jeans",
  "Skirts": "skirt",
};

export interface MixPiece {
  productId: string;
  slug: string;
  name: string;
  role: PieceRole;
  shape: GarmentShape;
  colours: readonly string[];
  sizes: readonly string[];
  price: number | null;
  ageGroups: readonly AgeGroupId[];
  gender: "girl" | "boy" | "unisex";
  image: string;
  cutoutByColour?: Record<string, string>;
}

const SWATCH_HEX_BY_NAME: Record<string, string> = Object.fromEntries(
  COLOUR_SWATCHES.map((s) => [s.name.toLowerCase(), s.hex]),
);

const SAND_300_FALLBACK = "#D9C3AE";

export function getColourHex(colourName: string): string {
  return SWATCH_HEX_BY_NAME[colourName.toLowerCase()] ?? SAND_300_FALLBACK;
}

export function buildMixPieces(products: readonly SampleProduct[]): MixPiece[] {
  const showSample = process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true";
  const pieces: MixPiece[] = [];

  for (const p of products) {
    if (!p.inStock) continue;
    if (p.isSample && !showSample) continue;

    const topShape = TOP_TYPES[p.type];
    const bottomShape = BOTTOM_TYPES[p.type];
    if (!topShape && !bottomShape) continue;

    const role: PieceRole = topShape ? "top" : "bottom";
    const shape: GarmentShape = topShape ?? bottomShape;

    const realPrice = typeof p.price === "number" && p.price > 0 ? p.price : null;
    const samplePrice =
      showSample && typeof p.priceSample === "number" ? p.priceSample : null;
    const price = realPrice ?? samplePrice;

    pieces.push({
      productId: p.id,
      slug: p.slug,
      name: p.name,
      role,
      shape,
      colours: p.colours.length > 0 ? p.colours : ["Cream"],
      sizes: p.sizes,
      price,
      ageGroups: p.ageGroups,
      gender: p.gender,
      image: p.imageObj?.src ?? p.image ?? "",
    });
  }

  return pieces;
}
