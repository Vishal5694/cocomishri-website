import { asset } from "@/lib/asset";

export interface MixMoodSlotRef {
  readonly slug: string;
}

export interface MixMoodShoesRef {
  readonly styledWith: string;
}

export interface MixMoodLook {
  readonly step: number;
  readonly src: string;
  readonly line: string;
  readonly head: MixMoodSlotRef | null;
  readonly top: MixMoodSlotRef;
  readonly layer: MixMoodSlotRef | null;
  readonly bottom: MixMoodSlotRef;
  readonly socks: MixMoodSlotRef | null;
  readonly shoes: MixMoodShoesRef;
}

export const MIX_MOOD = {
  zones: {
    head: [0, 0.2] as const,
    top: [0.2, 0.58] as const,
    bottom: [0.58, 1] as const,
  },
  looks: [
    {
      step: 1,
      src: asset("/images/mix-mood/sample/cut/look-01.webp"),
      line: "Start with the basics.",
      head: null,
      top: { slug: "sample-toddler-white-tee" },
      layer: null,
      bottom: { slug: "sample-toddler-shorts" },
      socks: null,
      shoes: { styledWith: "Brown sandals" },
    },
    {
      step: 2,
      src: asset("/images/mix-mood/sample/cut/look-02.webp"),
      line: "Flip the lower half.",
      head: null,
      top: { slug: "sample-toddler-white-tee" },
      layer: null,
      bottom: { slug: "sample-toddler-jeans" },
      socks: null,
      shoes: { styledWith: "Brown sandals" },
    },
    {
      step: 3,
      src: asset("/images/mix-mood/sample/cut/look-03.webp"),
      line: "Add a layer.",
      head: null,
      top: { slug: "sample-toddler-white-tee" },
      layer: { slug: "sample-toddler-cardigan" },
      bottom: { slug: "sample-toddler-jeans" },
      socks: null,
      shoes: { styledWith: "Brown sandals" },
    },
    {
      step: 4,
      src: asset("/images/mix-mood/sample/cut/look-04.webp"),
      line: "Top it off.",
      head: { slug: "sample-toddler-bucket-hat" },
      top: { slug: "sample-toddler-white-tee" },
      layer: { slug: "sample-toddler-cardigan" },
      bottom: { slug: "sample-toddler-jeans" },
      socks: null,
      shoes: { styledWith: "Brown sandals" },
    },
    {
      step: 5,
      src: asset("/images/mix-mood/sample/cut/look-05.webp"),
      line: "Change the top.",
      head: { slug: "sample-toddler-bucket-hat" },
      top: { slug: "sample-toddler-heart-shirt" },
      layer: null,
      bottom: { slug: "sample-toddler-shorts" },
      socks: null,
      shoes: { styledWith: "Brown sandals" },
    },
    {
      step: 6,
      src: asset("/images/mix-mood/sample/cut/look-06.webp"),
      line: "Ready for cooler days.",
      head: { slug: "sample-toddler-beanie" },
      top: { slug: "sample-toddler-tee" },
      layer: { slug: "sample-toddler-cardigan" },
      bottom: { slug: "sample-toddler-jeans" },
      socks: { slug: "sample-toddler-socks" },
      shoes: { styledWith: "White canvas sneakers" },
    },
  ] as readonly MixMoodLook[],
  isSample: true,
} as const;
