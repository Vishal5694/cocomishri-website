// SAMPLE ONLY — replace with real catalogue data (Supabase) before launch. No real facts here.
import type { CareSymbolId } from "@/components/product/CareIcon";
import { siteConfig } from "@/lib/site-config";

export type AgeGroup = "newborn" | "infant" | "toddler" | "kids"; // 0–3M, 3–12M, 1–3Y, 4–12Y
export type Gender = "girls" | "boys" | "unisex";

export interface ProductImage {
  src: string;
  alt: string;
  focus?: { x: number; y: number };
  zoom?: number;
}

export interface ProductSizeOption {
  label: string;
  soldOut?: boolean;
}

export interface ColourSibling {
  slug: string;
  name: string;
  image: string;
}

export interface ProductLook {
  id: string;
  title: string;
  image: ProductImage;
  productSlugs: string[];
}

export interface WearItForItem {
  occasion: string;
  line: string;
  image: ProductImage;
}

export interface ProductDetailFeature {
  label: string;
  title: string;
  line: string;
  image: ProductImage;
}

export interface ProductSpec {
  label: string;
  value: string;
  isSample?: boolean;
}

export interface ProductDetail {
  slug: string;
  name: string;
  price: number;
  badge?: "New" | null;
  ageGroup: AgeGroup;
  gender: Gender;
  category: string;
  fabricLine: string;
  shortDescription: string;
  colour: { name: string; hex: string };
  fabric: string;
  ageLabel: string;
  collectionSlug: string | null;
  collections?: string[];
  images: ProductImage[];
  gallery?: ProductImage[];
  sizes?: ProductSizeOption[];
  loveIt?: string[];
  description?: string;
  longDescription?: string[];
  specs?: ProductSpec[];
  care?: string[];
  careSymbols?: CareSymbolId[];
  careIsSample?: boolean;
  colourSiblings?: ColourSibling[];
  looks?: ProductLook[];
  wearItFor?: WearItForItem[];
  details?: ProductDetailFeature[];
}

export const AGE_GROUP_LABELS: Record<AgeGroup, string> = {
  newborn: "Newborn",
  infant: "Infant",
  toddler: "Toddler",
  kids: "Kids",
};

export const GENDER_LABELS: Record<Gender, string> = {
  girls: "Girls",
  boys: "Boys",
  unisex: "Unisex",
};

const u = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&q=85`;

const SAMPLE_CARE: string[] = [
  "Sample care text — replace: Machine wash cold on a gentle cycle with mild detergent.",
  "Sample care text — replace: Dry in shade; warm iron on reverse if needed.",
  "Sample care text — replace: Do not bleach or wring.",
];

const SAMPLE_CARE_SYMBOLS: CareSymbolId[] = [
  "machine-wash-cold",
  "gentle-cycle",
  "dry-in-shade",
  "iron-low-reverse",
  "do-not-bleach",
  "do-not-wring",
];

function sampleSpecs(
  fabric: string,
  ageLabel: string,
  closure = "Front ties",
): ProductSpec[] {
  return [
    { label: "Fabric", value: fabric },
    { label: "Fit", value: "Relaxed fit", isSample: true },
    { label: "Fabric weight", value: "140 GSM", isSample: true },
    { label: "Closure", value: closure, isSample: true },
    { label: "Finish", value: "Soft-washed, no print", isSample: true },
    { label: "Age", value: ageLabel },
  ];
}

function ownGallery(base: ProductImage): ProductImage[] {
  return [
    base,
    {
      src: base.src,
      alt: `${base.alt} — neckline view`,
      focus: { x: 50, y: 32 },
      zoom: 2.2,
    },
    {
      src: base.src,
      alt: `${base.alt} — fabric close-up`,
      focus: { x: 50, y: 52 },
      zoom: 2.0,
    },
    {
      src: base.src,
      alt: `${base.alt} — left detail`,
      focus: { x: 38, y: 44 },
      zoom: 2.6,
    },
    {
      src: base.src,
      alt: `${base.alt} — right detail`,
      focus: { x: 62, y: 44 },
      zoom: 2.6,
    },
    {
      src: base.src,
      alt: `${base.alt} — hem view`,
      focus: { x: 50, y: 68 },
      zoom: 2.2,
    },
  ];
}

function ownDetails(base: ProductImage): ProductDetailFeature[] {
  return [
    {
      label: "Neckline",
      title: "Gentle round finish",
      line: "SAMPLE ONLY: Softly bound neckline with neat stitching inside and out.",
      image: {
        src: base.src,
        alt: `${base.alt} — neckline close-up`,
        focus: { x: 50, y: 34 },
        zoom: 2.6,
      },
    },
    {
      label: "Fabric",
      title: "Breathable natural cotton",
      line: "SAMPLE ONLY: Light woven cotton that softens with every wash.",
      image: {
        src: base.src,
        alt: `${base.alt} — fabric close-up`,
        focus: { x: 50, y: 52 },
        zoom: 2.4,
      },
    },
    {
      label: "Hem",
      title: "Easy everyday movement",
      line: "SAMPLE ONLY: Roomy cut and clean hem built for play and naps.",
      image: {
        src: base.src,
        alt: `${base.alt} — hem close-up`,
        focus: { x: 50, y: 68 },
        zoom: 2.4,
      },
    },
  ];
}

function ownWearItFor(
  base: ProductImage,
  occasions: readonly [string, string, string],
  lines: readonly [string, string, string]
): WearItForItem[] {
  return [
    {
      occasion: occasions[0],
      line: lines[0],
      image: {
        src: base.src,
        alt: base.alt,
        focus: { x: 50, y: 40 },
        zoom: 1,
      },
    },
    {
      occasion: occasions[1],
      line: lines[1],
      image: {
        src: base.src,
        alt: `${base.alt} — closer view`,
        focus: { x: 46, y: 48 },
        zoom: 1.25,
      },
    },
    {
      occasion: occasions[2],
      line: lines[2],
      image: {
        src: base.src,
        alt: `${base.alt} — detail view`,
        focus: { x: 54, y: 52 },
        zoom: 1.35,
      },
    },
  ];
}

const p1Img: ProductImage = {
  src: u("1602863211758-e35574d21b22"),
  alt: "Baby in a soft teal cotton top sitting on a bed",
};
const p2Img: ProductImage = {
  src: u("1780329942969-eb17bf426e37"),
  alt: "Baby in a printed cotton romper lying on a blue sheet",
};
const p3Img: ProductImage = {
  src: u("1767796704735-f4bbd932c297"),
  alt: "Little boy in a maroon festive kurta",
};
const p5Img: ProductImage = {
  src: u("1738023924766-fdf74c30d5c0"),
  alt: "Baby in a long-sleeve bodysuit sitting on a white bed",
};
const p6Img: ProductImage = {
  src: u("1670577628542-e5ab31abe30b"),
  alt: "Baby in denim dungarees on a wooden floor",
};
const p7Img: ProductImage = {
  src: u("1625132903377-2f57b75b8a85"),
  alt: "Little girl in an orange frock, hands on her cheeks",
};
const p8Img: ProductImage = {
  src: u("1597294151491-1d22b38698d6"),
  alt: "Sample festive lehenga",
};
const p9Img: ProductImage = {
  src: u("1578178107900-e8ef3855b9cf"),
  alt: "Baby girl in a white frock sitting on a rug",
};
const p10Img: ProductImage = {
  src: u("1611003963492-7b2a5e79f7a8"),
  alt: "Toddler girl twirling in a yellow cotton frock",
  focus: { x: 46, y: 52 },
  zoom: 1.5,
};

const SAMPLE_PRODUCT_DETAILS: readonly ProductDetail[] = [
  {
    slug: "sample-product-1",
    name: "Sample cotton jhabla set",
    price: 799,
    badge: "New",
    ageGroup: "infant",
    gender: "unisex",
    category: "Jhablas",
    fabricLine: "Soft cotton",
    shortDescription:
      "An airy cotton jhabla set with gentle front ties, made for warm afternoons and easy changes.",
    colour: { name: "Cream", hex: "#F4EADD" },
    fabric: "100% cotton",
    ageLabel: "3–12 months",
    collectionSlug: "naming-ceremony",
    collections: [
      "naming-ceremony",
      "first-birthday",
      "festive",
      "everyday-comfort",
    ],
    images: [
      p1Img,
      {
        src: p1Img.src,
        alt: "Close-up of teal cotton top",
        focus: { x: 50, y: 45 },
        zoom: 1.6,
      },
    ],
    wearItFor: ownWearItFor(
      p1Img,
      ["Naming ceremony", "Afternoon naps", "Family visits"],
      [
        "SAMPLE ONLY: Breathable cotton with gentle front ties for blessings and cuddles.",
        "SAMPLE ONLY: Light enough to layer under a soft muslin swaddle during naps.",
        "SAMPLE ONLY: Easy front ties make changes calm and quick at grandparents' home.",
      ]
    ),
    details: ownDetails(p1Img),
    gallery: ownGallery(p1Img),
    sizes: siteConfig.ageGroups.slice(0, 3).map((label) => ({ label })),
    loveIt: [
      "Airy cotton weave keeps little ones cool all afternoon.",
      "Soft front ties make dressing gentle and quick.",
      "No scratchy inner tags against delicate skin.",
    ],
    description:
      "SAMPLE ONLY: An airy cotton jhabla set with gentle front ties, made for warm afternoons, naming ceremonies, and easy changes.",
    longDescription: [
      "SAMPLE ONLY: An airy cotton jhabla set with gentle front ties, made for warm afternoons, naming ceremonies, and easy changes.",
      "SAMPLE ONLY: Cut with a relaxed silhouette and soft enclosed seams so little ones stay comfortable through naps and family visits.",
    ],
    specs: sampleSpecs("100% cotton", "3–12 months", "Front ties"),
    care: SAMPLE_CARE,
    careSymbols: SAMPLE_CARE_SYMBOLS,
    careIsSample: true,
    // SAMPLE looks — replace with real styled shoots
    looks: [
      {
        id: "jhabla-naming-look",
        title: "Naming ceremony look",
        image: p1Img,
        productSlugs: ["sample-product-1", "sample-product-2"],
      },
    ],
  },
  {
    slug: "sample-product-2",
    name: "Sample muslin romper",
    price: 899,
    ageGroup: "newborn",
    gender: "unisex",
    category: "Rompers",
    fabricLine: "Breathable muslin",
    shortDescription:
      "A light muslin romper with soft leg snaps for peaceful naps and gentle newborn skin.",
    colour: { name: "Sage", hex: "#98A865" },
    fabric: "100% cotton muslin",
    ageLabel: "0–3 months",
    collectionSlug: "everyday-comfort",
    collections: ["everyday-comfort", "first-birthday", "naming-ceremony"],
    images: [
      p2Img,
      {
        src: p2Img.src,
        alt: "Close-up of printed cotton romper",
        focus: { x: 50, y: 45 },
        zoom: 1.6,
      },
    ],
    wearItFor: ownWearItFor(
      p2Img,
      ["Nap time", "Morning strolls", "Tummy time"],
      [
        "SAMPLE ONLY: Soft muslin and easy leg snaps so sleepy babies stay comfortable.",
        "SAMPLE ONLY: Pair with a light knit bonnet for crisp morning walks.",
        "SAMPLE ONLY: Roomy fit leaves plenty of space for stretching and kicking.",
      ]
    ),
    details: ownDetails(p2Img),
    gallery: ownGallery(p2Img),
    sizes: siteConfig.ageGroups.slice(0, 4).map((label) => ({ label })),
    loveIt: [
      "Breathable cotton muslin softens with every wash.",
      "Nickel-free leg snaps for quick nappy changes.",
      "Relaxed fit leaves room for stretching and kicking.",
    ],
    description:
      "SAMPLE ONLY: A light muslin romper with soft leg snaps for peaceful naps and gentle newborn skin.",
    care: SAMPLE_CARE,
    // SAMPLE looks — replace with real styled shoots
    looks: [
      {
        id: "romper-nap-look",
        title: "Nap time look",
        image: p2Img,
        productSlugs: ["sample-product-2", "sample-product-5"],
      },
    ],
  },
  {
    slug: "sample-product-3",
    name: "Sample kurta set",
    price: 1299,
    ageGroup: "kids",
    gender: "boys",
    category: "Kurta sets",
    fabricLine: "Festive cotton",
    shortDescription:
      "A soft cotton kurta and pyjama set designed for family celebrations without any scratchy seams.",
    colour: { name: "Caramel", hex: "#D18F5A" },
    fabric: "100% cotton",
    ageLabel: "4–12 years",
    collectionSlug: "festive",
    collections: ["festive", "first-birthday"],
    images: [
      p3Img,
      {
        src: p3Img.src,
        alt: "Close-up of maroon festive kurta",
        focus: { x: 50, y: 45 },
        zoom: 1.6,
      },
    ],
    wearItFor: ownWearItFor(
      p3Img,
      ["Family puja", "Festive evenings", "Wedding mornings"],
      [
        "SAMPLE ONLY: Traditional silhouettes in soft cotton for comfortable morning rituals.",
        "SAMPLE ONLY: Easy to pair with soft mojris or bare feet for family dinners.",
        "SAMPLE ONLY: Breathable weave keeps kids cool through long celebrations.",
      ]
    ),
    details: ownDetails(p3Img),
    gallery: ownGallery(p3Img),
    sizes: siteConfig.ageGroups.slice(2, 6).map((label) => ({ label })),
    loveIt: [
      "Soft cotton keeps festive days comfortable from morning to night.",
      "Clean, fuss-free seams with no stiff embroidery.",
      "Relaxed pyjama waist stays gentle after big family meals.",
    ],
    description:
      "SAMPLE ONLY: A soft cotton kurta and pyjama set designed for family celebrations without any scratchy seams.",
    care: SAMPLE_CARE,
    // SAMPLE looks — replace with real styled shoots
    looks: [
      {
        id: "kurta-festive-look",
        title: "Festive look",
        image: p3Img,
        productSlugs: ["sample-product-3", "sample-product-6"],
      },
    ],
  },
  {
    slug: "sample-product-4",
    name: "Sunshine twirl frock",
    price: 1099,
    badge: "New",
    ageGroup: "toddler",
    gender: "girls",
    category: "Frocks",
    fabricLine: "Soft cotton",
    shortDescription:
      "A twirly sunshine-yellow frock with a soft round neck and tiny buttons at the back, made for first birthdays and garden play.",
    colour: { name: "Sunshine yellow", hex: "#E9B949" },
    fabric: "100% cotton",
    ageLabel: "1–3 years",
    collectionSlug: "first-birthday",
    collections: ["first-birthday", "festive", "naming-ceremony"],
    images: [
      {
        src: u("1611003963492-7b2a5e79f7a8"),
        alt: "Toddler girl twirling in a yellow cotton frock",
        focus: { x: 46, y: 52 },
        zoom: 1.75,
      },
      {
        src: u("1611003967145-fb3960072424"),
        alt: "Toddler girl in a yellow cotton frock, arms raised, laughing",
        focus: { x: 50, y: 40 },
        zoom: 1.25,
      },
    ],
    wearItFor: [
      {
        occasion: "Birthday party",
        line: "With a soft hair bow and bare feet, for cake, candles and a lot of twirling.",
        image: {
          src: u("1611003967145-fb3960072424"),
          alt: "Toddler girl in a yellow frock, arms up, laughing",
        },
      },
      {
        occasion: "Family photos",
        line: "Pair it with a cream cardigan for a soft, warm look in every family picture.",
        image: {
          src: u("1611003963492-7b2a5e79f7a8"),
          alt: "Toddler girl twirling in a yellow cotton frock",
          focus: { x: 46, y: 52 },
          zoom: 1.4,
        },
      },
      {
        occasion: "Everyday play",
        line: "Easy enough for the park: add sandals and let them run.",
        image: {
          src: u("1611003967145-fb3960072424"),
          alt: "Gathered skirt of a yellow cotton frock",
          focus: { x: 50, y: 56 },
          zoom: 1.8,
        },
      },
    ],
    details: [
      {
        label: "Front",
        title: "Little buttons, soft lace",
        line: "A strip of cream lace and three tiny buttons down the front.",
        image: {
          src: u("1611003967145-fb3960072424"),
          focus: { x: 49, y: 38.5 },
          zoom: 5.2,
          alt: "Close-up of lace trim and buttons on a yellow frock",
        },
      },
      {
        label: "Skirt",
        title: "Gathered for twirls",
        line: "Soft gathers at the waist so the skirt flares out when they spin.",
        image: {
          src: u("1611003967145-fb3960072424"),
          focus: { x: 50, y: 54 },
          zoom: 2.6,
          alt: "Gathered skirt of a yellow cotton frock",
        },
      },
      {
        label: "Shoulders",
        title: "Sleeveless and breezy",
        line: "Neat, soft-edged armholes that keep little arms free on warm days.",
        image: {
          src: u("1611003963492-7b2a5e79f7a8"),
          focus: { x: 62, y: 47 },
          zoom: 6,
          alt: "Sleeveless shoulder of a yellow frock",
        },
      },
    ],
    gallery: [
      {
        src: u("1611003963492-7b2a5e79f7a8"),
        alt: "Toddler girl twirling in a yellow cotton frock",
        focus: { x: 46, y: 52 },
        zoom: 1.5,
      },
      {
        src: u("1611003967145-fb3960072424"),
        alt: "Toddler girl in a yellow cotton frock, arms raised, laughing",
        focus: { x: 50, y: 40 },
        zoom: 1.25,
      },
      {
        src: u("1611003967145-fb3960072424"),
        alt: "Close-up of lace trim and buttons on a yellow frock",
        focus: { x: 49, y: 38.5 },
        zoom: 5.2,
      },
      {
        src: u("1611003967145-fb3960072424"),
        alt: "Sleeveless shoulder detail on a yellow frock",
        focus: { x: 63, y: 52 },
        zoom: 4.2,
      },
      {
        src: u("1611003963492-7b2a5e79f7a8"),
        alt: "Gathered skirt of a yellow cotton frock",
        focus: { x: 50, y: 54 },
        zoom: 2.4,
      },
      {
        src: u("1611003967145-fb3960072424"),
        alt: "Full twirl skirt of a yellow cotton frock",
        focus: { x: 47, y: 60 },
        zoom: 2.6,
      },
      {
        src: u("1611003963492-7b2a5e79f7a8"),
        alt: "Soft hem of a yellow cotton frock",
        focus: { x: 47, y: 68 },
        zoom: 2.6,
      },
      {
        src: u("1611003963492-7b2a5e79f7a8"),
        alt: "Soft cotton skirt hem",
        focus: { x: 50, y: 66 },
        zoom: 2.4,
      },
    ],
    sizes: siteConfig.ageGroups
      .slice(1, 5)
      .map((label, idx, arr) => ({ label, soldOut: idx === arr.length - 1 })),
    loveIt: [
      "Twirls beautifully for birthday photos and parties.",
      "Soft cotton that feels gentle on little skin all day.",
      "Buttons at the front make dressing quick and easy.",
    ],
    description:
      "SAMPLE ONLY: A breezy sunshine-yellow frock cut from soft breathable cotton with gentle gathers at the waist, delicate lace trim, and easy front buttons—made for first birthdays, family photos, and warm afternoons.",
    care: SAMPLE_CARE,
    colourSiblings: [],
    // SAMPLE looks — replace with real styled shoots
    looks: [
      {
        id: "birthday-look",
        title: "Birthday look",
        image: {
          src: u("1611003967145-fb3960072424"),
          alt: "Birthday look with yellow cotton frock",
          focus: { x: 50, y: 40 },
        },
        productSlugs: ["sample-product-4", "sample-product-5"],
      },
      {
        id: "family-photos-look",
        title: "Family photos look",
        image: {
          src: u("1625132903377-2f57b75b8a85"),
          alt: "Family photos look",
        },
        productSlugs: ["sample-product-4", "sample-product-6"],
      },
    ],
  },
  {
    slug: "sample-product-5",
    name: "Sample bodysuit",
    price: 699,
    ageGroup: "newborn",
    gender: "unisex",
    category: "Bodysuits",
    fabricLine: "Combed cotton",
    shortDescription:
      "An everyday envelope-neck bodysuit with flat seams that stays cosy under swaddles or on its own.",
    colour: { name: "Cream", hex: "#F4EADD" },
    fabric: "100% combed cotton",
    ageLabel: "0–3 months",
    collectionSlug: "everyday-comfort",
    collections: ["everyday-comfort", "naming-ceremony"],
    images: [
      p5Img,
      {
        src: p5Img.src,
        alt: "Close-up of long-sleeve bodysuit",
        focus: { x: 50, y: 45 },
        zoom: 1.6,
      },
    ],
    wearItFor: ownWearItFor(
      p5Img,
      ["Everyday layer", "Playtime at home", "Bedtime"],
      [
        "SAMPLE ONLY: An envelope neckline and flat seams that sit smoothly under rompers.",
        "SAMPLE ONLY: Soft enough on its own for tummy time on a cotton rug.",
        "SAMPLE ONLY: Cosy under a sleep sack or light swaddle at night.",
      ]
    ),
    details: ownDetails(p5Img),
    gallery: ownGallery(p5Img),
    sizes: siteConfig.ageGroups.slice(0, 3).map((label) => ({ label })),
    loveIt: [
      "Envelope shoulders glide gently over baby's head.",
      "Flatlock seams prevent rubbing during tummy time.",
      "100% combed cotton stays soft wash after wash.",
    ],
    description:
      "SAMPLE ONLY: An everyday envelope-neck bodysuit with flat seams that stays cosy under swaddles or on its own.",
    care: SAMPLE_CARE,
    // SAMPLE looks — replace with real styled shoots
    looks: [
      {
        id: "bodysuit-everyday-look",
        title: "Everyday look",
        image: p5Img,
        productSlugs: ["sample-product-5", "sample-product-1"],
      },
    ],
  },
  {
    slug: "sample-product-6",
    name: "Sample dungaree",
    price: 1199,
    ageGroup: "toddler",
    gender: "boys",
    category: "Dungarees",
    fabricLine: "Soft woven cotton",
    shortDescription:
      "Roomy cotton dungarees with adjustable straps and soft cuffs built for crawling and playground adventures.",
    colour: { name: "Sage", hex: "#98A865" },
    fabric: "100% cotton",
    ageLabel: "1–3 years",
    collectionSlug: "everyday-comfort",
    collections: ["everyday-comfort"],
    images: [
      p6Img,
      {
        src: p6Img.src,
        alt: "Close-up of denim dungarees",
        focus: { x: 50, y: 45 },
        zoom: 1.6,
      },
    ],
    wearItFor: ownWearItFor(
      p6Img,
      ["Park mornings", "Playdates", "Family outings"],
      [
        "SAMPLE ONLY: Roomy legs and soft cotton straps built for climbing and crawling.",
        "SAMPLE ONLY: Layer over a simple cotton tee for an easy playdate outfit.",
        "SAMPLE ONLY: Durable enough for travel days while staying gentle on little knees.",
      ]
    ),
    details: ownDetails(p6Img),
    gallery: ownGallery(p6Img),
    sizes: siteConfig.ageGroups.slice(2, 6).map((label) => ({ label })),
    loveIt: [
      "Adjustable shoulder straps grow with your little one.",
      "Soft woven cotton moves easily on active days.",
      "Deep front pocket for little treasures found at the park.",
    ],
    description:
      "SAMPLE ONLY: Roomy cotton dungarees with adjustable straps and soft cuffs built for crawling and playground adventures.",
    care: SAMPLE_CARE,
    // SAMPLE looks — replace with real styled shoots
    looks: [
      {
        id: "dungaree-play-look",
        title: "Playdate look",
        image: p6Img,
        productSlugs: ["sample-product-6", "sample-product-3"],
      },
    ],
  },
  {
    slug: "sample-product-7",
    name: "Sample orange frock",
    price: 1049,
    badge: "New",
    ageGroup: "toddler",
    gender: "girls",
    category: "Frocks",
    fabricLine: "Soft cotton",
    shortDescription:
      "A bright orange cotton frock with gentle gathers and an easy back closure for birthday afternoons.",
    colour: { name: "Caramel", hex: "#D18F5A" },
    fabric: "100% cotton",
    ageLabel: "1–3 years",
    collectionSlug: "first-birthday",
    collections: ["first-birthday", "festive", "everyday-comfort"],
    images: [
      p7Img,
      {
        src: p7Img.src,
        alt: "Close-up of orange cotton frock",
        focus: { x: 50, y: 45 },
        zoom: 1.6,
      },
    ],
    wearItFor: ownWearItFor(
      p7Img,
      ["Birthday mornings", "Garden play", "Family lunches"],
      [
        "SAMPLE ONLY: Cheerful warm-toned cotton that stands out in sunlit party photos.",
        "SAMPLE ONLY: Breezy sleeveless cut keeps toddlers cool outdoors.",
        "SAMPLE ONLY: Softly gathered waist moves comfortably through big lunches.",
      ]
    ),
    details: ownDetails(p7Img),
    gallery: ownGallery(p7Img),
    sizes: siteConfig.ageGroups
      .slice(1, 5)
      .map((label, idx, arr) => ({ label, soldOut: idx === arr.length - 1 })),
    loveIt: [
      "Warm orange cotton brightens everyday and festive photos.",
      "Gentle gathers give plenty of room to spin and play.",
      "Smooth inside seams protect delicate skin.",
    ],
    description:
      "SAMPLE ONLY: A soft orange cotton frock tailored for comfortable movement and joyful celebrations.",
    care: SAMPLE_CARE,
    // SAMPLE looks — replace with real styled shoots
    looks: [
      {
        id: "orange-frock-look",
        title: "Garden party look",
        image: p7Img,
        productSlugs: ["sample-product-7", "sample-product-9"],
      },
    ],
  },
  {
    slug: "sample-product-8",
    name: "Sample festive lehenga",
    price: 1499,
    ageGroup: "toddler",
    gender: "girls",
    category: "Kurta sets",
    fabricLine: "Festive cotton",
    shortDescription:
      "A lightweight cotton festive lehenga set crafted without stiff linings or scratchy borders.",
    colour: { name: "Rose", hex: "#D4917F" },
    fabric: "100% cotton",
    ageLabel: "1–3 years",
    collectionSlug: "festive",
    collections: ["festive", "first-birthday"],
    images: [
      p8Img,
      {
        src: p8Img.src,
        alt: "Close-up of festive lehenga",
        focus: { x: 50, y: 45 },
        zoom: 1.6,
      },
    ],
    wearItFor: ownWearItFor(
      p8Img,
      ["Diwali evenings", "Family weddings", "Birthday pujas"],
      [
        "SAMPLE ONLY: Festive silhouette without heavy sequins or stiff can-can.",
        "SAMPLE ONLY: Soft elastic waist lets little ones dance comfortably.",
        "SAMPLE ONLY: Breathable cotton lining keeps skin happy indoors and out.",
      ]
    ),
    details: ownDetails(p8Img),
    gallery: ownGallery(p8Img),
    sizes: siteConfig.ageGroups.slice(1, 5).map((label) => ({ label })),
    loveIt: [
      "Zero scratchy borders or stiff metallic trims.",
      "Lightweight cotton skirt twirls easily for celebrations.",
      "Gentle elasticated waist for fuss-free dressing.",
    ],
    description:
      "SAMPLE ONLY: A lightweight cotton festive lehenga set made for first birthdays and family celebrations.",
    care: SAMPLE_CARE,
    // SAMPLE looks — replace with real styled shoots
    looks: [
      {
        id: "lehenga-festive-look",
        title: "Festive celebration look",
        image: p8Img,
        productSlugs: ["sample-product-8", "sample-product-3"],
      },
    ],
  },
  {
    slug: "sample-product-9",
    name: "Sample white frock",
    price: 999,
    ageGroup: "infant",
    gender: "unisex",
    category: "Frocks",
    fabricLine: "Soft cotton",
    shortDescription:
      "A gentle cream-white cotton frock soft enough for floor play and quiet family gatherings.",
    colour: { name: "Cream", hex: "#F4EADD" },
    fabric: "100% cotton",
    ageLabel: "3–12 months",
    collectionSlug: "naming-ceremony",
    collections: [
      "naming-ceremony",
      "first-birthday",
      "festive",
      "everyday-comfort",
    ],
    images: [
      p9Img,
      {
        src: p9Img.src,
        alt: "Close-up of white cotton frock",
        focus: { x: 50, y: 45 },
        zoom: 1.6,
      },
    ],
    wearItFor: ownWearItFor(
      p9Img,
      ["Naming ceremony", "Morning blessings", "Quiet playtime"],
      [
        "SAMPLE ONLY: Pure, calm cream-white cotton for blessings and family hugs.",
        "SAMPLE ONLY: Easy to layer with a soft knit cardigan on cooler mornings.",
        "SAMPLE ONLY: Relaxed A-line shape keeps little legs free on play mats.",
      ]
    ),
    details: ownDetails(p9Img),
    gallery: ownGallery(p9Img),
    sizes: siteConfig.ageGroups.slice(0, 4).map((label) => ({ label })),
    loveIt: [
      "Timeless cream-white shade for ceremonies and portraits.",
      "Breathable 100% cotton feels cool on infant skin.",
      "Easy back opening for quick, calm changes.",
    ],
    description:
      "SAMPLE ONLY: A gentle white cotton frock designed for delicate skin and effortless comfort.",
    care: SAMPLE_CARE,
    // SAMPLE looks — replace with real styled shoots
    looks: [
      {
        id: "white-frock-naming-look",
        title: "Ceremony look",
        image: p9Img,
        productSlugs: ["sample-product-9", "sample-product-1"],
      },
    ],
  },
  {
    slug: "sample-product-10",
    name: "Sample twirl frock",
    price: 1099,
    badge: "New",
    ageGroup: "toddler",
    gender: "girls",
    category: "Frocks",
    fabricLine: "Soft cotton",
    shortDescription:
      "A classic twirl-ready frock in soft breathable cotton, finished with neat seams inside and out.",
    colour: { name: "Sunshine yellow", hex: "#E9B949" },
    fabric: "100% cotton",
    ageLabel: "1–3 years",
    collectionSlug: "first-birthday",
    collections: ["first-birthday", "naming-ceremony"],
    images: [
      p10Img,
      {
        src: u("1611003967145-fb3960072424"),
        alt: "Toddler girl in a yellow cotton frock, arms raised, laughing",
        focus: { x: 50, y: 40 },
        zoom: 1.25,
      },
    ],
    wearItFor: ownWearItFor(
      p10Img,
      ["First birthdays", "Park afternoons", "Family albums"],
      [
        "SAMPLE ONLY: Full-circle skirt flares gently with every spin.",
        "SAMPLE ONLY: Cool, breathable cotton made for sunny afternoons.",
        "SAMPLE ONLY: Cheerful yellow shade that stays bright wash after wash.",
      ]
    ),
    details: ownDetails(p10Img),
    gallery: ownGallery(p10Img),
    sizes: siteConfig.ageGroups.slice(1, 5).map((label) => ({ label })),
    loveIt: [
      "Cut with extra fullness for effortless twirls.",
      "Soft cotton keeps active toddlers comfortable.",
      "Neat enclosed seams prevent any irritation.",
    ],
    description:
      "SAMPLE ONLY: A classic twirl-ready cotton frock made for active toddlers.",
    care: SAMPLE_CARE,
    // SAMPLE looks — replace with real styled shoots
    looks: [
      {
        id: "twirl-frock-look",
        title: "Birthday twirl look",
        image: p10Img,
        productSlugs: ["sample-product-10", "sample-product-5"],
      },
    ],
  },
];

const ENRICHED_SAMPLE_DETAILS: readonly ProductDetail[] =
  SAMPLE_PRODUCT_DETAILS.map((item) => ({
    ...item,
    specs: item.specs ?? sampleSpecs(item.fabric, item.ageLabel, "Easy-wear"),
    longDescription:
      item.longDescription ??
      [
        item.description ?? item.shortDescription,
        item.loveIt && item.loveIt.length > 0
          ? `SAMPLE ONLY: ${item.loveIt.join(" ")}`
          : "",
      ].filter(Boolean),
    careSymbols: item.careSymbols ?? SAMPLE_CARE_SYMBOLS,
    careIsSample: item.careIsSample ?? true,
  }));

const ACTIVE_DETAILS: readonly ProductDetail[] =
  process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true"
    ? ENRICHED_SAMPLE_DETAILS
    : [];

export function getProductDetail(slug: string): ProductDetail | null {
  return ACTIVE_DETAILS.find((item) => item.slug === slug) ?? null;
}

export function allProductDetailSlugs(): string[] {
  return ACTIVE_DETAILS.map((item) => item.slug);
}

export function getAllProductDetails(): readonly ProductDetail[] {
  return ACTIVE_DETAILS;
}
