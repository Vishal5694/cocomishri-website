import { siteConfig } from "@/lib/site-config";

export interface SampleProduct {
  id: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  sizes: readonly string[];
  colours: readonly string[];
}

const u = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;

const ALL_SAMPLE_PRODUCTS: readonly SampleProduct[] = [
  {
    id: "sample-product-1",
    slug: "sample-product-1",
    name: "Sample cotton jhabla set",
    price: 799,
    image: u("1600377202759-e783ff47dff7"),
    sizes: siteConfig.ageGroups.slice(0, 3),
    colours: ["Cream", "Rose"],
  },
  {
    id: "sample-product-2",
    slug: "sample-product-2",
    name: "Sample muslin romper",
    price: 899,
    image: u("1515563562861-4d2514edb3e3"),
    sizes: siteConfig.ageGroups.slice(0, 4),
    colours: ["Sage", "Cream"],
  },
  {
    id: "sample-product-3",
    slug: "sample-product-3",
    name: "Sample kurta set",
    price: 1299,
    image: u("1751450236048-aa1981f7bc2d"),
    sizes: siteConfig.ageGroups.slice(2, 6),
    colours: ["Caramel", "Cream"],
  },
  {
    id: "sample-product-4",
    slug: "sample-product-4",
    name: "Sample frock",
    price: 1099,
    image: u("1595762336539-66770550bcad"),
    sizes: siteConfig.ageGroups.slice(1, 5),
    colours: ["Rose", "Cream"],
  },
  {
    id: "sample-product-5",
    slug: "sample-product-5",
    name: "Sample bodysuit",
    price: 699,
    image: u("1530047625168-4b29bfbbe1fc"),
    sizes: siteConfig.ageGroups.slice(0, 3),
    colours: ["Cream", "Sage"],
  },
  {
    id: "sample-product-6",
    slug: "sample-product-6",
    name: "Sample dungaree",
    price: 1199,
    image: u("1621198059871-0d5f9b449233"),
    sizes: siteConfig.ageGroups.slice(2, 6),
    colours: ["Sage", "Caramel"],
  },
  {
    id: "sample-product-7",
    slug: "sample-product-7",
    name: "Sample orange frock",
    price: 1049,
    image: u("1625132903377-2f57b75b8a85"),
    sizes: siteConfig.ageGroups.slice(1, 5),
    colours: ["Caramel", "Cream"],
  },
  {
    id: "sample-product-8",
    slug: "sample-product-8",
    name: "Sample festive lehenga",
    price: 1499,
    image: u("1597294151491-1d22b38698d6"),
    sizes: siteConfig.ageGroups.slice(1, 5),
    colours: ["Rose", "Cream"],
  },
  {
    id: "sample-product-9",
    slug: "sample-product-9",
    name: "Sample white frock",
    price: 999,
    image: u("1578178107900-e8ef3855b9cf"),
    sizes: siteConfig.ageGroups.slice(0, 4),
    colours: ["Cream"],
  },
  {
    id: "sample-product-10",
    slug: "sample-product-10",
    name: "Sample twirl frock",
    price: 1099,
    image: u("1611003963492-7b2a5e79f7a8"),
    sizes: siteConfig.ageGroups.slice(1, 5),
    colours: ["Sunshine yellow", "Cream"],
  },
];

export const SAMPLE_PRODUCTS: readonly SampleProduct[] =
  process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true"
    ? ALL_SAMPLE_PRODUCTS
    : [];
