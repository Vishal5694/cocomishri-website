// SAMPLE ONLY — replace with real catalogue data (Supabase) before launch. No real facts here.

export type AgeGroup = "newborn" | "infant" | "toddler" | "kids"; // 0–3M, 3–12M, 1–3Y, 4–12Y
export type Gender = "girls" | "boys" | "unisex";

export interface WearItForItem {
  occasion: string;
  line: string;
  image: { src: string; alt: string };
}

export interface ProductDetailFeature {
  label: string;
  title: string;
  line: string;
  image: {
    src: string;
    alt: string;
    focus?: { x: number; y: number };
    zoom?: number;
  };
}

export interface ProductDetail {
  slug: string;
  name: string;
  price: number;
  ageGroup: AgeGroup;
  gender: Gender;
  category: string;
  fabricLine: string;
  shortDescription: string;
  colour: { name: string; hex: string };
  fabric: string;
  ageLabel: string;
  collectionSlug: string | null;
  images: {
    src: string;
    alt: string;
    focus?: { x: number; y: number };
    zoom?: number;
  }[];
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

const SAMPLE_PRODUCT_DETAILS: readonly ProductDetail[] = [
  {
    slug: "sample-product-1",
    name: "Sample cotton jhabla set",
    price: 799,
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
    images: [
      {
        src: u("1602863211758-e35574d21b22"),
        alt: "Baby in a soft teal cotton top sitting on a bed",
      },
    ],
    wearItFor: [
      {
        occasion: "Naming ceremony",
        line: "Breathable cotton with gentle front ties for blessings, cuddles and long family afternoons.",
        image: {
          src: u("1602863211758-e35574d21b22"),
          alt: "Baby in a soft teal cotton top sitting on a bed",
        },
      },
      {
        occasion: "Afternoon naps",
        line: "Light enough to layer under a soft muslin swaddle when it is time to rest.",
        image: {
          src: u("1578178107900-e8ef3855b9cf"),
          alt: "Baby girl in a white frock sitting on a rug",
        },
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
    images: [
      {
        src: u("1780329942969-eb17bf426e37"),
        alt: "Baby in a printed cotton romper lying on a blue sheet",
      },
    ],
    wearItFor: [
      {
        occasion: "Nap time",
        line: "Soft muslin and easy leg snaps so sleepy babies stay comfortable all afternoon.",
        image: {
          src: u("1780329942969-eb17bf426e37"),
          alt: "Baby in a printed cotton romper lying on a blue sheet",
        },
      },
      {
        occasion: "Morning strolls",
        line: "Add a light knit bonnet and pram blanket for crisp morning walks.",
        image: {
          src: u("1625132903377-2f57b75b8a85"),
          alt: "Little girl in an orange frock, hands on her cheeks",
        },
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
    images: [
      {
        src: u("1767796704735-f4bbd932c297"),
        alt: "Little boy in a maroon festive kurta",
      },
    ],
    wearItFor: [
      {
        occasion: "Family puja",
        line: "Traditional silhouettes in soft cotton so little ones sit comfortably through morning rituals.",
        image: {
          src: u("1767796704735-f4bbd932c297"),
          alt: "Little boy in a maroon festive kurta",
        },
      },
      {
        occasion: "Festive evenings",
        line: "Easy to pair with soft mojris or bare feet for Diwali and family dinners.",
        image: {
          src: u("1625132903377-2f57b75b8a85"),
          alt: "Little girl in an orange frock, hands on her cheeks",
        },
      },
    ],
  },
  {
    slug: "sample-product-4",
    name: "Sunshine twirl frock",
    price: 1099,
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
    images: [
      {
        src: u("1611003963492-7b2a5e79f7a8"),
        alt: "Toddler girl twirling in a yellow cotton frock",
        focus: { x: 46, y: 52 },
        zoom: 1.75,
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
          src: u("1625132903377-2f57b75b8a85"),
          alt: "Little girl in an orange frock, hands on her cheeks",
        },
      },
      {
        occasion: "Everyday play",
        line: "Easy enough for the park: add sandals and let them run.",
        image: {
          src: u("1578178107900-e8ef3855b9cf"),
          alt: "Baby girl in a white frock sitting on a rug",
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
    images: [
      {
        src: u("1738023924766-fdf74c30d5c0"),
        alt: "Baby in a long-sleeve bodysuit sitting on a white bed",
      },
    ],
    wearItFor: [
      {
        occasion: "Everyday layer",
        line: "An envelope neckline and flat seams that sit smoothly under cardigans or rompers.",
        image: {
          src: u("1738023924766-fdf74c30d5c0"),
          alt: "Baby in a long-sleeve bodysuit sitting on a white bed",
        },
      },
      {
        occasion: "Playtime at home",
        line: "Soft enough on its own for tummy time on a cotton rug.",
        image: {
          src: u("1578178107900-e8ef3855b9cf"),
          alt: "Baby girl in a white frock sitting on a rug",
        },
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
    images: [
      {
        src: u("1670577628542-e5ab31abe30b"),
        alt: "Baby in denim dungarees on a wooden floor",
      },
    ],
    wearItFor: [
      {
        occasion: "Park mornings",
        line: "Roomy legs and soft cotton straps built for climbing, crawling and exploring.",
        image: {
          src: u("1670577628542-e5ab31abe30b"),
          alt: "Baby in denim dungarees on a wooden floor",
        },
      },
      {
        occasion: "Playdates",
        line: "Layer over a simple cotton tee for an easy, put-together playdate outfit.",
        image: {
          src: u("1611003967145-fb3960072424"),
          alt: "Toddler girl in a yellow frock, arms up, laughing",
        },
      },
      {
        occasion: "Family outings",
        line: "Durable enough for travel days while staying gentle on active little knees.",
        image: {
          src: u("1578178107900-e8ef3855b9cf"),
          alt: "Baby girl in a white frock sitting on a rug",
        },
      },
    ],
  },
];

const ACTIVE_DETAILS: readonly ProductDetail[] =
  process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true"
    ? SAMPLE_PRODUCT_DETAILS
    : [];

export function getProductDetail(slug: string): ProductDetail | null {
  return ACTIVE_DETAILS.find((item) => item.slug === slug) ?? null;
}

export function allProductDetailSlugs(): string[] {
  return ACTIVE_DETAILS.map((item) => item.slug);
}
