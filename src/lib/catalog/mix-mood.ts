import { asset } from "@/lib/asset";

export interface MixMoodSlugRef {
  readonly slug: string;
}

export interface MixMoodHeadOption {
  readonly id: string;
  readonly layer: string;
  readonly item: MixMoodSlugRef | null;
}

export interface MixMoodTopOption {
  readonly id: string;
  readonly layer: string;
  readonly top: MixMoodSlugRef;
  readonly layer2: MixMoodSlugRef | null;
}

export interface MixMoodBottomOption {
  readonly id: string;
  readonly layer: string;
  readonly bottom: MixMoodSlugRef;
  readonly socks: MixMoodSlugRef | null;
  readonly shoes: { readonly styledWith: string };
}

export interface MixMoodPreset {
  readonly step: number;
  readonly head: string;
  readonly top: string;
  readonly bottom: string;
  readonly line: string;
}

export const MIX_MOOD = {
  zones: {
    head: [0, 0.29] as const,
    top: [0.29, 0.62] as const,
    bottom: [0.62, 1] as const,
  },
  head: [
    {
      id: "none",
      layer: asset("/images/mix-mood/sample/layers/head-none.webp"),
      item: null,
    },
    {
      id: "bucket-hat",
      layer: asset("/images/mix-mood/sample/layers/head-bucket-hat.webp"),
      item: { slug: "sample-toddler-bucket-hat" },
    },
    {
      id: "beanie",
      layer: asset("/images/mix-mood/sample/layers/head-beanie.webp"),
      item: { slug: "sample-toddler-beanie" },
    },
  ] as readonly MixMoodHeadOption[],
  top: [
    {
      id: "white-tee",
      layer: asset("/images/mix-mood/sample/layers/top-white-tee.webp"),
      top: { slug: "sample-toddler-white-tee" },
      layer2: null,
    },
    {
      id: "tee-cardigan",
      layer: asset("/images/mix-mood/sample/layers/top-tee-cardigan.webp"),
      top: { slug: "sample-toddler-white-tee" },
      layer2: { slug: "sample-toddler-cardigan" },
    },
    {
      id: "heart-shirt",
      layer: asset("/images/mix-mood/sample/layers/top-heart-shirt.webp"),
      top: { slug: "sample-toddler-heart-shirt" },
      layer2: null,
    },
    {
      id: "grey-cardigan",
      layer: asset("/images/mix-mood/sample/layers/top-grey-cardigan.webp"),
      top: { slug: "sample-toddler-tee" },
      layer2: { slug: "sample-toddler-cardigan" },
    },
  ] as readonly MixMoodTopOption[],
  bottom: [
    {
      id: "shorts-sandals",
      layer: asset("/images/mix-mood/sample/layers/bottom-shorts-sandals.webp"),
      bottom: { slug: "sample-toddler-shorts" },
      socks: null,
      shoes: { styledWith: "Brown sandals" },
    },
    {
      id: "jeans-sandals",
      layer: asset("/images/mix-mood/sample/layers/bottom-jeans-sandals.webp"),
      bottom: { slug: "sample-toddler-jeans" },
      socks: null,
      shoes: { styledWith: "Brown sandals" },
    },
    {
      id: "jeans-sneakers",
      layer: asset("/images/mix-mood/sample/layers/bottom-jeans-sneakers.webp"),
      bottom: { slug: "sample-toddler-jeans" },
      socks: { slug: "sample-toddler-socks" },
      shoes: { styledWith: "White canvas sneakers" },
    },
  ] as readonly MixMoodBottomOption[],
  presets: [
    {
      step: 1,
      head: "none",
      top: "white-tee",
      bottom: "shorts-sandals",
      line: "Start with the basics.",
    },
    {
      step: 2,
      head: "none",
      top: "white-tee",
      bottom: "jeans-sandals",
      line: "Flip the lower half.",
    },
    {
      step: 3,
      head: "none",
      top: "tee-cardigan",
      bottom: "jeans-sandals",
      line: "Add a layer.",
    },
    {
      step: 4,
      head: "bucket-hat",
      top: "tee-cardigan",
      bottom: "jeans-sandals",
      line: "Top it off.",
    },
    {
      step: 5,
      head: "bucket-hat",
      top: "heart-shirt",
      bottom: "shorts-sandals",
      line: "Change the top.",
    },
    {
      step: 6,
      head: "beanie",
      top: "grey-cardigan",
      bottom: "jeans-sneakers",
      line: "Ready for cooler days.",
    },
  ] as readonly MixMoodPreset[],
  isSample: true,
} as const;
