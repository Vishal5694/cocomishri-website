import { asset } from "@/lib/asset";

export type MixMoodPart = "head" | "top" | "bottom";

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

export type MixMoodStoryEntry =
  | {
      readonly step: number;
      readonly part: MixMoodPart;
      readonly to: string;
      readonly line: string;
    }
  | {
      readonly step: number;
      readonly part: "start";
      readonly to: "start";
      readonly line: string;
    };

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
  start: {
    head: "none",
    top: "white-tee",
    bottom: "shorts-sandals",
    line: "Start with the basics.",
    step: 1,
  },
  story: [
    { step: 1, part: "bottom", to: "jeans-sandals", line: "Flip the lower half." },
    { step: 1, part: "head", to: "bucket-hat", line: "Switch it up top." },
    { step: 2, part: "top", to: "tee-cardigan", line: "Layer it up." },
    { step: 2, part: "bottom", to: "shorts-sandals", line: "Flip the lower half." },
    { step: 3, part: "top", to: "heart-shirt", line: "Mix in a print." },
    { step: 3, part: "head", to: "none", line: "Keep it simple." },
    { step: 3, part: "bottom", to: "jeans-sandals", line: "Flip the lower half." },
    { step: 4, part: "head", to: "beanie", line: "Cap it off." },
    { step: 4, part: "top", to: "grey-cardigan", line: "Change the layer." },
    { step: 5, part: "bottom", to: "jeans-sneakers", line: "Swap the shoes." },
    { step: 5, part: "head", to: "bucket-hat", line: "Switch it up top." },
    { step: 6, part: "start", to: "start", line: "Put it on repeat." },
  ] as readonly MixMoodStoryEntry[],
  steps: [1, 2, 3, 4, 5, 6] as const,
  isSample: true,
} as const;
