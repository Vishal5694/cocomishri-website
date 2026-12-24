// TODO: register in src/content/index.ts when unlocked
import { asset } from "@/lib/asset";
import type { CategorySlug } from "@/lib/catalog/taxonomy";

export const shopPageContent = {
  metaTitle: "Shop",
  metaDescription:
    "Soft clothes for every little age. From their very first days to twelve years.",
  eyebrow: "Shop",
  titlePrefix: "Soft clothes for ",
  titleItalic: "every little age.",
  lead: "From their very first days to twelve years.",
  ageHeadingPrefix: "Shop by ",
  ageHeadingItalic: "age",
  giftsEyebrow: "Gift guides",
  giftsHeadingPrefix: "Not sure what to gift? ",
  giftsHeadingItalic: "Start here.",
  occasionsEyebrow: "Occasions",
  occasionsHeadingPrefix: "Dressed for ",
  occasionsHeadingItalic: "the little moments.",
  allOccasionsLabel: "All occasions",
  allOccasionsHref: "/collections/occasions",
  viewAllLabel: "View all",
  prevRailAria: "Previous products",
  nextRailAria: "Next products",
  emptySectionFallback: "Sample outfits appear here when sample products are enabled.",
  categoryImages: {
    baby: {
      src: asset("/images/home/hero/hero-sweet.webp"),
      alt: "Baby in soft cream cotton clothing",
      placeholderTone: "sand" as const,
      isPhoto: true,
    },
    toddler: {
      src: asset("/images/home/hero/hero-thread.webp"),
      alt: "Toddler in soft woven cotton outfit",
      placeholderTone: "sand" as const,
      isPhoto: true,
    },
    girls: {
      src: "",
      alt: "Girls collection 5 to 12 years",
      placeholderTone: "blush" as const,
      isPhoto: false,
    },
    boys: {
      src: "",
      alt: "Boys collection 5 to 12 years",
      placeholderTone: "sage" as const,
      isPhoto: false,
    },
  } satisfies Record<
    CategorySlug,
    {
      src: string;
      alt: string;
      placeholderTone: "sand" | "blush" | "sage";
      isPhoto: boolean;
    }
  >,
  unsureSizeHelpers: [
    {
      title: "Gift card",
      line: "They choose the size later",
      href: "/gifting#gift-card",
    },
    {
      title: "Adjustable fits",
      line: "Wraps, ties and free sizes",
      href: "/collections/gifts-unsure-size",
    },
    {
      title: "Easy size exchange",
      line: "Within 7 days of delivery",
      href: "/returns",
    },
  ],
} as const;
