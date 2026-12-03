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
  sampleSrc: string | null;
  alt: string;
}

const u = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

// Tiny cocoa-900 (#452104) SVG blur placeholder so hero never flashes a flat beige block
export const HERO_BLUR_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNiIgaGVpZ2h0PSI5Ij48cmVjdCB3aWR0aD0iMTYiIGhlaWdodD0iOSIgZmlsbD0iIzQ1MjEwNCIvPjwvc3ZnPg==";

export const STORY_IMAGES: Record<StoryImageKey, StoryImageEntry> = {
  // Owner's real photos (locked in public/images/home/hero/*.webp — never marked as sample)
  hero: {
    src: "/images/home/hero/hero-sweet.webp",
    sampleSrc: null,
    alt: "A mother cuddling her newborn wrapped in a teddy-print swaddle",
  },
  "mosaic-1": {
    src: "/images/home/hero/hero-moments.webp",
    sampleSrc: null,
    alt: "A newborn in a printed sleepsuit and bonnet yawning on a green blanket",
  },
  "mosaic-4": {
    src: "/images/home/hero/hero-dreams.webp",
    sampleSrc: null,
    alt: "A baby sleeping cheek to cheek with their mother on a cream blanket",
  },
  "mosaic-6": {
    src: "/images/home/hero/hero-thread.webp",
    sampleSrc: null,
    alt: "A smiling baby in an orange cap and floral top on a cream knit blanket",
  },

  // Unique sample photos (preview only, babies/toddlers/fabric/sewing/folding)
  "mosaic-2": {
    src: null,
    sampleSrc: u("1569974641446-22542de88536"),
    alt: "A baby dressed in a soft everyday cotton outfit",
  },
  "mosaic-3": {
    src: null,
    sampleSrc: u("1777462985111-9da64fb2e6e6"),
    alt: "A baby resting comfortably in breathable cotton",
  },
  "mosaic-5": {
    src: null,
    sampleSrc: u("1549588974-98aae09c3845"),
    alt: "A toddler wearing soft cotton kidswear",
  },
  "mosaic-7": {
    src: null,
    sampleSrc: u("1724891793770-49b41a5c9731"),
    alt: "A baby in comfortable natural-fibre clothing",
  },
  "mosaic-8": {
    src: null,
    sampleSrc: u("1777397660834-67c6d0eabe15"),
    alt: "A little one playing in a soft cotton piece",
  },
  founders: {
    src: images["story-ch1"].src,
    sampleSrc: images["story-ch1"].sampleSrc ?? u("1686668108595-3c2171a8fc78"),
    alt: "A parent holding their baby at home in calm natural light",
  },
  "watch-1": {
    src: images["story-ch3"].src,
    sampleSrc: images["story-ch3"].sampleSrc ?? u("1773511237767-0e324389922a"),
    alt: "Hands sewing and checking fabric stitching",
  },
  "watch-2": {
    src: null,
    sampleSrc: u("1621198059871-0d5f9b449233"),
    alt: "Close-up of soft cotton fabric",
  },
  "watch-3": {
    src: null,
    sampleSrc: u("1608365151231-7dbed3034787"),
    alt: "Baby in a softly stitched cotton garment",
  },
  "watch-4": {
    src: null,
    sampleSrc: u("1578178107900-e8ef3855b9cf"),
    alt: "Toddler wearing a finished cotton outfit",
  },
  "soft-1": {
    src: images["story-ch4"].src,
    sampleSrc: images["story-ch4"].sampleSrc ?? u("1795151943972-395447a66568"),
    alt: "A baby crawling freely in a soft cotton dress",
  },
  "soft-2": {
    src: null,
    sampleSrc: u("1599624427857-461fd60c23e5"),
    alt: "A baby wrapped in breathable cotton",
  },
  "soft-3": {
    src: null,
    sampleSrc: u("1661600500531-aa1e8bd7cc11"),
    alt: "A baby sleeping in a plain soft onesie",
  },
  "soft-4": {
    src: null,
    sampleSrc: u("1504437484202-613bb51ce359"),
    alt: "Close-up of soft cotton muslin fabric with a baby's hand",
  },
  "work-1": {
    src: null,
    sampleSrc: u("1530047625168-4b29bfbbe1fc"),
    alt: "A parent holding a baby in soft cotton",
  },
  "work-2": {
    src: null,
    sampleSrc: u("1662916269397-3c1a71515735"),
    alt: "Soft cotton babywear prepared by hand",
  },
  "work-3": {
    src: null,
    sampleSrc: u("1700751616070-f7ed13448630"),
    alt: "Finished baby garments ready for families",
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
  if (entry.sampleSrc && process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true") {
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
