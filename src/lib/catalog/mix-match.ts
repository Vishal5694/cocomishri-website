import { asset } from "@/lib/asset";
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

// SAMPLE cut-outs from Unsplash (see public/images/mix-match/CREDITS.md). Replace with own flat-lay shoot.
export const SAMPLE_CUTOUTS: Record<
  string,
  { src: string; colourLabel: string; alt: string }
> = {
  "sample-girls-tee": {
    src: asset("/images/mix-match/top-white-tee.webp"),
    colourLabel: "White",
    alt: "White crew-neck t-shirt",
  },
  "sample-girls-shirt": {
    src: asset("/images/mix-match/top-blue-heart-shirt.webp"),
    colourLabel: "Blue hearts",
    alt: "Blue shirt with small white hearts",
  },
  "sample-boys-tee": {
    src: asset("/images/mix-match/top-grey-longsleeve.webp"),
    colourLabel: "Grey",
    alt: "Grey long-sleeve t-shirt",
  },
  "sample-boys-shirt": {
    src: asset("/images/mix-match/top-blue-heart-shirt.webp"),
    colourLabel: "Blue hearts",
    alt: "Blue shirt with small white hearts",
  },
  "sample-girls-shorts": {
    src: asset("/images/mix-match/bottom-denim-bloomers.webp"),
    colourLabel: "Light denim",
    alt: "Light denim bloomer shorts",
  },
  "sample-boys-shorts": {
    src: asset("/images/mix-match/bottom-denim-bloomers.webp"),
    colourLabel: "Light denim",
    alt: "Light denim bloomer shorts",
  },
  "sample-girls-jeans": {
    src: asset("/images/mix-match/bottom-blue-jeans.webp"),
    colourLabel: "Blue denim",
    alt: "Blue cuffed jeans",
  },
  "sample-boys-jeans": {
    src: asset("/images/mix-match/bottom-blue-jeans.webp"),
    colourLabel: "Blue denim",
    alt: "Blue cuffed jeans",
  },
  "sample-baby-boy-tee": {
    src: asset("/images/mix-match/top-white-tee.webp"),
    colourLabel: "White",
    alt: "White crew-neck t-shirt",
  },
  "sample-baby-heart-shirt": {
    src: asset("/images/mix-match/top-blue-heart-shirt.webp"),
    colourLabel: "Blue hearts",
    alt: "Blue shirt with small white hearts",
  },
  "sample-baby-shorts": {
    src: asset("/images/mix-match/bottom-denim-bloomers.webp"),
    colourLabel: "Light denim",
    alt: "Light denim bloomer shorts",
  },
  "sample-baby-soft-jeans": {
    src: asset("/images/mix-match/bottom-blue-jeans.webp"),
    colourLabel: "Blue denim",
    alt: "Blue cuffed jeans",
  },
  "sample-toddler-tee": {
    src: asset("/images/mix-match/top-grey-longsleeve.webp"),
    colourLabel: "Grey",
    alt: "Grey long-sleeve t-shirt",
  },
  "sample-toddler-heart-shirt": {
    src: asset("/images/mix-match/top-blue-heart-shirt.webp"),
    colourLabel: "Blue hearts",
    alt: "Blue shirt with small white hearts",
  },
  "sample-toddler-shorts": {
    src: asset("/images/mix-match/bottom-denim-bloomers.webp"),
    colourLabel: "Light denim",
    alt: "Light denim bloomer shorts",
  },
  "sample-toddler-jeans": {
    src: asset("/images/mix-match/bottom-blue-jeans.webp"),
    colourLabel: "Blue denim",
    alt: "Blue cuffed jeans",
  },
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
  cutout?: { src: string; colourLabel: string; alt: string };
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

    const cutout = showSample ? SAMPLE_CUTOUTS[p.slug] : undefined;

    pieces.push({
      productId: p.id,
      slug: p.slug,
      name: p.name,
      role,
      shape,
      colours: cutout
        ? [cutout.colourLabel]
        : p.colours.length > 0
          ? p.colours
          : ["Cream"],
      sizes: p.sizes,
      price,
      ageGroups: p.ageGroups,
      gender: p.gender,
      image: p.imageObj?.src ?? p.image ?? "",
      cutout,
    });
  }

  return pieces;
}
