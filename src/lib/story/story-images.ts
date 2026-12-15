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
  | "work-3"
  | "work-band"
  | "collab-photo";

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
  // TODO: replace with the new hero image (wide, calm, mid-tones, empty centre).
  hero: {
    src: null,
    sampleSrc: u("1796691444920-30906e59c6fb"),
    alt: "A calm, sunlit nursery with a wooden crib",
  },
  "mosaic-1": {
    src: null,
    sampleSrc: u("1596433904500-97b901c5d274"),
    alt: "Soft folded clothes stacked on a wooden stool",
  },
  "mosaic-2": {
    src: null,
    sampleSrc: u("1661966893793-33e6af441f45"),
    alt: "A toddler in a smocked denim dress looking up",
  },
  "mosaic-3": {
    src: null,
    sampleSrc: u("1575304180743-49fb3fba066e"),
    alt: "A baby's bare feet on soft white sheets",
  },
  "mosaic-4": {
    src: null,
    sampleSrc: u("1568288796918-03e7d93306bd"),
    alt: "Hands stitching fabric with a needle and thread",
  },
  "mosaic-5": {
    src: null,
    sampleSrc: u("1721150643106-ac9f24ca84c1"),
    alt: "A baby in a printed romper lying on a peach sheet",
  },
  "mosaic-6": {
    src: null,
    sampleSrc: u("1637110276019-df15ad496674"),
    alt: "A hand holding soft, light linen fabric",
  },
  "mosaic-7": {
    src: null,
    sampleSrc: u("1596433904493-c7ae3d6d179f"),
    alt: "Folded soft clothes on a wooden crate beside a plant",
  },
  "mosaic-8": {
    src: null,
    sampleSrc: u("1588497883177-f82b883ad0af"),
    alt: "Hands guiding cream fabric through a sewing machine",
  },
  // owner will replace this photo later.
  founders: {
    src: "/images/story/founders-family.webp",
    sampleSrc: null,
    alt: "The Cocomishri family together, holding a newborn baby",
  },
  "watch-1": {
    src: null,
    sampleSrc: u("1753162658094-86e570c6a707"),
    alt: "A designer working on paper sewing patterns in a studio",
  },
  "watch-2": {
    src: null,
    sampleSrc: u("1758221213140-f45ab78d0478"),
    alt: "Two wooden spools of white thread on a table",
  },
  "watch-3": {
    src: null,
    sampleSrc: u("1517677208171-0bc6725a3e60"),
    alt: "Hands holding a stack of soft knitted fabrics",
  },
  "watch-4": {
    src: null,
    sampleSrc: u("1764298493253-e49696c110e7"),
    alt: "Hands stitching soft white fabric",
  },
  "soft-1": {
    src: null,
    sampleSrc: u("1773243086679-20c427d28092"),
    alt: "A newborn asleep on a soft knitted blanket",
  },
  "soft-2": {
    src: null,
    sampleSrc: u("1508883006770-5e013e5e6f73"),
    alt: "A toddler crawling on a wooden floor",
  },
  "soft-3": {
    src: null,
    sampleSrc: u("1758570183728-cac33ef2e943"),
    alt: "A baby's hand resting on a soft sheet",
  },
  "soft-4": {
    src: null,
    sampleSrc: u("1744424705155-6865edddfb74"),
    alt: "A baby in a soft muslin romper lying on a blanket",
  },
  // TODO: replace with real workshop photos.
  "work-band": {
    src: null,
    sampleSrc: u("1521401415461-83e7162b8e64"),
    alt: "A tailor stitching fabric at a sewing machine",
  },
  "work-1": {
    src: null,
    sampleSrc: u("1626784579980-db39c1a13aa9"),
    alt: "Sewing at a sunlit worktable",
  },
  "work-2": {
    src: null,
    sampleSrc: u("1767968037382-8eb9c564339f"),
    alt: "Clothes hanging on a rail in soft daylight",
  },
  "work-3": {
    src: null,
    sampleSrc: u("1630748662359-40a2105640c7"),
    alt: "A cup of chai for the afternoon tea break",
  },
  "collab-photo": {
    src: null,
    sampleSrc: u("1748762930327-162abaad6854"),
    alt: "Rolls of colourful patterned fabric",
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
