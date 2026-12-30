import { asset } from "@/lib/asset";

export interface MixMoodPiece {
  readonly id: string;
  readonly productSlug: string;
  readonly name: string;
  readonly colour: string;
}

export interface MixMoodLook {
  readonly step: number;
  readonly top: string;
  readonly bottom: string;
  readonly src: string;
  readonly line: string;
}

export const MIX_MOOD = {
  splitAt: 0.6, // waistline: tap above 60% of the photo height = top, below = bottom
  tops: [
    {
      id: "white-tee",
      productSlug: "sample-toddler-white-tee",
      name: "Everyday white tee",
      colour: "White",
    },
    {
      id: "heart-shirt",
      productSlug: "sample-toddler-heart-shirt",
      name: "Heart print shirt",
      colour: "Blue hearts",
    },
    {
      id: "grey-long",
      productSlug: "sample-toddler-tee",
      name: "Soft long-sleeve tee",
      colour: "Grey",
    },
  ] as readonly MixMoodPiece[],
  bottoms: [
    {
      id: "bloomers",
      productSlug: "sample-toddler-shorts",
      name: "Comfy play shorts",
      colour: "Light denim",
    },
    {
      id: "jeans",
      productSlug: "sample-toddler-jeans",
      name: "Easy-waist jeans",
      colour: "Blue denim",
    },
  ] as readonly MixMoodPiece[],
  // one photo per combination, in step order
  looks: [
    {
      step: 1,
      top: "white-tee",
      bottom: "bloomers",
      src: asset("/images/mix-mood/sample/look-01.webp"),
      line: "Start simple.",
    },
    {
      step: 2,
      top: "white-tee",
      bottom: "jeans",
      src: asset("/images/mix-mood/sample/look-02.webp"),
      line: "Swap the bottoms.",
    },
    {
      step: 3,
      top: "heart-shirt",
      bottom: "bloomers",
      src: asset("/images/mix-mood/sample/look-03.webp"),
      line: "Change the top.",
    },
    {
      step: 4,
      top: "heart-shirt",
      bottom: "jeans",
      src: asset("/images/mix-mood/sample/look-04.webp"),
      line: "Keep the shirt. Flip the rest.",
    },
    {
      step: 5,
      top: "grey-long",
      bottom: "bloomers",
      src: asset("/images/mix-mood/sample/look-05.webp"),
      line: "Try long sleeves.",
    },
    {
      step: 6,
      top: "grey-long",
      bottom: "jeans",
      src: asset("/images/mix-mood/sample/look-06.webp"),
      line: "Ready for cooler days.",
    },
  ] as readonly MixMoodLook[],
  isSample: true,
} as const;
