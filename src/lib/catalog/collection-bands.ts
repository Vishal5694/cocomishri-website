import { allCollectionSlugs } from "@/lib/navigation";

export type BandTone = "blush" | "caramel" | "sage" | "cocoa";

export interface CollectionBand {
  slug: string;
  title: string;
  line: string;
  tone: BandTone;
}

const VALID_SLUGS = new Set(allCollectionSlugs);

const RAW_BANDS: readonly CollectionBand[] = [
  {
    slug: "first-birthday",
    title: "The birthday edit",
    line: "Twirly frocks and soft little sets for the day they blow out their first candle.",
    tone: "blush",
  },
  {
    slug: "naming-ceremony",
    title: "The naming ceremony edit",
    line: "Gentle, soft outfits for the day the whole family says their name out loud.",
    tone: "cocoa",
  },
  {
    slug: "festive",
    title: "The festive edit",
    line: "Soft festive outfits for pujas, weddings and long family days.",
    tone: "caramel",
  },
  {
    slug: "everyday-comfort",
    title: "Everyday comfort",
    line: "Easy, soft pieces for naps, play and everything in between.",
    tone: "sage",
  },
];

export const COLLECTION_BANDS: readonly CollectionBand[] = RAW_BANDS.filter(
  (band) => VALID_SLUGS.has(band.slug)
);

export function getCollectionBand(slug: string): CollectionBand | null {
  return COLLECTION_BANDS.find((band) => band.slug === slug) ?? null;
}
