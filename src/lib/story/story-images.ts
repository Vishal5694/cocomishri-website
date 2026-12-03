import { images } from "@/lib/images";
import { asset } from "@/lib/asset";

export type StoryImageKey =
  | "hero"
  | "mosaic-1"
  | "mosaic-2"
  | "mosaic-3"
  | "mosaic-4"
  | "mosaic-5"
  | "mosaic-6"
  | "mosaic-7"
  | "mosaic-8"
  | "founders"
  | "watch-1"
  | "watch-2"
  | "watch-3"
  | "watch-4"
  | "soft-1"
  | "soft-2"
  | "soft-3"
  | "soft-4"
  | "work-1"
  | "work-2"
  | "work-3";

export interface StoryImageEntry {
  src: string | null;
  sampleSrc: string;
  alt: string;
}

const u = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

export const STORY_IMAGES: Record<StoryImageKey, StoryImageEntry> = {
  hero: {
    src: images["story-hero"].src,
    sampleSrc: images["story-hero"].sampleSrc ?? u("1581952976057-3a95405e28b0"),
    alt: "A parent holding a baby in soft natural light",
  },
  "mosaic-1": {
    src: images["story-ch2"].src,
    sampleSrc: images["story-ch2"].sampleSrc ?? u("1769259362622-e8d3a13dc7ec"),
    alt: "Sugar crystals in a glass jar",
  },
  "mosaic-2": {
    src: null,
    sampleSrc: u("1600377202759-e783ff47dff7"),
    alt: "A mother cuddling her baby wrapped in soft cotton",
  },
  "mosaic-3": {
    src: null,
    sampleSrc: u("1515563562861-4d2514edb3e3"),
    alt: "A newborn resting in a soft cotton sleepsuit",
  },
  "mosaic-4": {
    src: null,
    sampleSrc: u("1595762336539-66770550bcad"),
    alt: "A baby sleeping beside their mother on a cream blanket",
  },
  "mosaic-5": {
    src: null,
    sampleSrc: u("1530047625168-4b29bfbbe1fc"),
    alt: "A parent holding their baby gently",
  },
  "mosaic-6": {
    src: null,
    sampleSrc: u("1621198059871-0d5f9b449233"),
    alt: "A baby wearing a breathable cotton outfit",
  },
  "mosaic-7": {
    src: null,
    sampleSrc: u("1751450236048-aa1981f7bc2d"),
    alt: "A folded cotton outfit ready for gifting",
  },
  "mosaic-8": {
    src: null,
    sampleSrc: u("1560707857-b897819e06fb"),
    alt: "A smiling baby in soft everyday clothes",
  },
  founders: {
    src: images["story-ch1"].src,
    sampleSrc: images["story-ch1"].sampleSrc ?? u("1686668108595-3c2171a8fc78"),
    alt: "A parent holding a baby at home",
  },
  "watch-1": {
    src: images["story-ch3"].src,
    sampleSrc: images["story-ch3"].sampleSrc ?? u("1773511237767-0e324389922a"),
    alt: "Hands checking fabric and stitching",
  },
  "watch-2": {
    src: null,
    sampleSrc: u("1621198059871-0d5f9b449233"),
    alt: "Soft cotton fabric being inspected by hand",
  },
  "watch-3": {
    src: null,
    sampleSrc: u("1751450236048-aa1981f7bc2d"),
    alt: "Carefully finished seams and folded garments",
  },
  "watch-4": {
    src: null,
    sampleSrc: u("1515563562861-4d2514edb3e3"),
    alt: "A finished newborn outfit checked for softness",
  },
  "soft-1": {
    src: images["story-ch4"].src,
    sampleSrc: images["story-ch4"].sampleSrc ?? u("1795151943972-395447a66568"),
    alt: "A baby crawling in a soft cotton dress",
  },
  "soft-2": {
    src: null,
    sampleSrc: u("1600377202759-e783ff47dff7"),
    alt: "A baby wrapped in a breathable cotton swaddle",
  },
  "soft-3": {
    src: null,
    sampleSrc: u("1595762336539-66770550bcad"),
    alt: "A baby napping comfortably on a soft blanket",
  },
  "soft-4": {
    src: null,
    sampleSrc: u("1560707857-b897819e06fb"),
    alt: "A toddler playing freely in comfortable clothes",
  },
  "work-1": {
    src: null,
    sampleSrc: u("1530047625168-4b29bfbbe1fc"),
    alt: "Inside the Cocomishri studio",
  },
  "work-2": {
    src: null,
    sampleSrc: u("1621198059871-0d5f9b449233"),
    alt: "Hands preparing natural cotton garments",
  },
  "work-3": {
    src: null,
    sampleSrc: u("1751450236048-aa1981f7bc2d"),
    alt: "Team folding and packing finished pieces",
  },
};

export function resolveStoryImage(key: StoryImageKey): {
  src: string | null;
  alt: string;
  isSample: boolean;
} {
  const entry = STORY_IMAGES[key];
  if (entry.src) {
    return {
      src: entry.src.startsWith("http") ? entry.src : asset(entry.src),
      alt: entry.alt,
      isSample: false,
    };
  }
  if (process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true") {
    return {
      src: entry.sampleSrc,
      alt: entry.alt,
      isSample: true,
    };
  }
  return {
    src: null,
    alt: entry.alt,
    isSample: false,
  };
}
