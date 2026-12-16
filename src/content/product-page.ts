import { asset } from "@/lib/asset";
import { allCollectionSlugs } from "@/lib/navigation";

export type BandTone = "blush" | "caramel" | "sage" | "cocoa";

export interface CollectionBand {
  slug: string;
  title: string;
  line: string;
  tone: BandTone;
}

export interface CustomStoryQuote {
  text: string;
  name: string;
  role?: string;
}

export interface CustomStoryConfig {
  title: string;
  paragraphs: string[];
  quote: CustomStoryQuote | null;
  link: { label: string; href: string };
  photo: { src: string | null; alt: string };
  background: { src: string | null; alt: string };
}

export interface PdpCategoryTile {
  label: string;
  href: string;
  image: string | null;
}

const u = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

const SHOW_SAMPLES = process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true";

function resolveImage(
  realSrc: string | null,
  sampleSrc: string | null
): string | null {
  if (realSrc) {
    return realSrc.startsWith("http") ? realSrc : asset(realSrc);
  }
  if (sampleSrc && SHOW_SAMPLES) {
    return sampleSrc;
  }
  return null;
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

// Real founder quote goes here later: { text, name, role }
const REAL_QUOTE: CustomStoryQuote | null = null;

// SAMPLE — shown only when NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true"
const SAMPLE_QUOTE: CustomStoryQuote = {
  text: "Sample quote — your words will go here.",
  name: "Name, Co-founder, Cocomishri",
};

export const productPageContent = {
  deliveryBox: {
    prepaidFreeText: "Free delivery on all prepaid orders.",
    prepaidStandardText: "Prepaid delivery available across India.",
    codTemplate:
      "Cash on delivery available on orders up to {codLimit} ( {codFee} extra).",
  },

  accordions: {
    shipping: {
      title: "Shipping & payment",
      prepaidFreeText: "Free shipping on all prepaid orders.",
      prepaidStandardText: "Standard shipping applies on prepaid orders.",
      codTemplate:
        "Cash on delivery is {codFee} extra, available on orders up to {codLimit}.",
      paymentLine: "Pay by UPI, cards, and netbanking.",
      linkLabel: "Shipping policy",
      linkHref: "/shipping",
    },
    returns: {
      title: "Returns & exchange",
      line1Template:
        "{windowDays}-day returns and exchanges. Items must be unworn, unwashed, with tags on and packaging intact. Sale, innerwear and personalised items can't be returned.",
      line2:
        "Free return pickup. “Changed my mind” returns receive store credit. An unboxing video is needed for every return or exchange.",
      linkLabel: "Returns policy",
      linkHref: "/returns",
    },
    personalise: {
      title: "Make it personal",
      body: "Name or initials embroidery, made-to-measure sizing and matching family or sibling sets. Prices and timelines are confirmed for each request.",
      customLinkLabel: "Customise",
      customLinkHref: "/customisation",
      whatsappLinkLabel: "Ask on WhatsApp",
    },
  },

  helpCard: {
    headingLines: ["Need any help?", "Talk to us, we're", "parents too."] as const,
    availabilityLines: [
      "We're available Mon \u2013 Sat",
      "9 AM to 6 PM (IST)",
    ] as const,
    callLabel: "CALL",
    whatsappLabel: "WHATSAPP",
    emailLabel: "Email:",
    addressLabel: "Address:",
  },

  collectionBands: RAW_BANDS.filter((band) => VALID_SLUGS.has(band.slug)),

  customStory: {
    title: "Made just for\nyour little one",
    paragraphs: [
      "Add their name or initials in soft embroidery, ask for made-to-measure sizing, or plan matching outfits for siblings and the whole family.",
      "Every request is stitched in our Faridabad workshop. We confirm the price and timeline with you before we begin.",
    ],
    quote: REAL_QUOTE ?? (SHOW_SAMPLES ? SAMPLE_QUOTE : null),
    link: { label: "Start a custom order", href: "/customisation" },
    photo: {
      src: resolveImage(null, u("1735269270590-d3eed08d3454")),
      alt: "Hand-embroidered name and flowers on a cream top",
    },
    background: {
      src: resolveImage(null, u("1640767760729-7bfb6ce43ad4")),
      alt: "",
    },
  } satisfies CustomStoryConfig,

  categories: [
    {
      label: "Newborn",
      href: "/shop?age=newborn",
      image: resolveImage(null, u("1738023924766-fdf74c30d5c0")),
    },
    {
      label: "Infant",
      href: "/shop?age=infant",
      image: resolveImage(null, u("1602863211758-e35574d21b22")),
    },
    {
      label: "Toddler",
      href: "/shop?age=toddler",
      image: resolveImage(null, u("1611003963492-7b2a5e79f7a8")),
    },
    {
      label: "Girls",
      href: "/shop?gender=girls",
      image: resolveImage(null, u("1625132903377-2f57b75b8a85")),
    },
    {
      label: "Boys",
      href: "/shop?gender=boys",
      image: resolveImage(null, u("1767796704735-f4bbd932c297")),
    },
    {
      label: "Festive",
      href: "/collections/festive",
      image: resolveImage(null, u("1597294151491-1d22b38698d6")),
    },
    {
      label: "Naming ceremony",
      href: "/collections/naming-ceremony",
      image: resolveImage(null, u("1578178107900-e8ef3855b9cf")),
    },
    {
      label: "Gifting",
      href: "/gifting",
      image: resolveImage(null, u("1602863211758-e35574d21b22")),
    },
  ] satisfies PdpCategoryTile[],
} as const;

export type ProductPageContent = typeof productPageContent;
