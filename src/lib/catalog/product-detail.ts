// SAMPLE ONLY — replace with real catalogue data (Supabase) before launch. No real facts here.

export type AgeGroup = "newborn" | "infant" | "toddler" | "kids"; // 0–3M, 3–12M, 1–3Y, 4–12Y
export type Gender = "girls" | "boys" | "unisex";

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
  images: { src: string; alt: string }[];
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
        src: u("1611003967145-fb3960072424"),
        alt: "Toddler girl in a yellow cotton frock, arms raised, laughing",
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
