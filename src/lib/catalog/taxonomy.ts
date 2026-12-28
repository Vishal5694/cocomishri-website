export type CategorySlug = "baby" | "toddler" | "girls" | "boys";
export type AgeGroupId = "preemie" | "0-3m" | "3-6m" | "6-12m" | "1-5y" | "5-12y";
export type GenderFilter = "girl" | "boy";
export type SortOption = "featured" | "newest" | "price-asc" | "price-desc";

export interface AgeGroupDef {
  id: AgeGroupId;
  chipLabel: string;
  smallLabel: string;
  category: CategorySlug;
  hasGender: boolean;
}

export const AGE_GROUPS: readonly AgeGroupDef[] = [
  {
    id: "preemie",
    chipLabel: "Preemie",
    smallLabel: "Born early",
    category: "baby",
    hasGender: false,
  },
  {
    id: "0-3m",
    chipLabel: "0–3M",
    smallLabel: "Newborn",
    category: "baby",
    hasGender: false,
  },
  {
    id: "3-6m",
    chipLabel: "3–6M",
    smallLabel: "Infant",
    category: "baby",
    hasGender: false,
  },
  {
    id: "6-12m",
    chipLabel: "6–12M",
    smallLabel: "Baby girl · boy",
    category: "baby",
    hasGender: true,
  },
  {
    id: "1-5y",
    chipLabel: "1–5Y",
    smallLabel: "Toddler girl · boy",
    category: "toddler",
    hasGender: true,
  },
  {
    id: "5-12y",
    chipLabel: "5–12Y",
    smallLabel: "Girls · Boys",
    category: "girls",
    hasGender: true,
  },
] as const;

export const AGE_GROUP_BY_ID: Record<AgeGroupId, AgeGroupDef> = Object.fromEntries(
  AGE_GROUPS.map((a) => [a.id, a]),
) as Record<AgeGroupId, AgeGroupDef>;

export const SIZES_BY_AGE_GROUP: Record<AgeGroupId, readonly string[]> = {
  preemie: ["Preemie"],
  "0-3m": ["0–3M"],
  "3-6m": ["3–6M"],
  "6-12m": ["6–9M", "9–12M"],
  "1-5y": ["1–2Y", "2–3Y", "3–4Y", "4–5Y"],
  "5-12y": ["5–6Y", "6–7Y", "7–8Y", "8–10Y", "10–12Y"],
} as const;

export function getSizesForAges(ages: readonly AgeGroupId[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const ag of ages) {
    for (const s of SIZES_BY_AGE_GROUP[ag]) {
      if (!seen.has(s)) {
        seen.add(s);
        out.push(s);
      }
    }
  }
  return out;
}

export const CLOTHING_TYPES_BY_AGE: Record<AgeGroupId, readonly string[]> = {
  preemie: [
    "Side-snap bodysuits",
    "Side-snap tops",
    "Pull-on pants",
    "Sleepsuits",
    "Caps & mittens",
    "Swaddles",
    "Homecoming sets",
  ],
  "0-3m": ["Bodysuits", "Rompers", "Sleepsuits", "Jhablas & vests", "Swaddles"],
  "3-6m": ["Bodysuits", "Rompers", "Sleepsuits", "Jhablas & vests", "Swaddles"],
  "6-12m": [
    "Rompers",
    "Bodysuits",
    "Co-ord sets",
    "Dresses",
    "Vests",
    "T-shirts",
    "Shorts",
  ],
  "1-5y": [
    "Co-ord sets",
    "T-shirts",
    "Shorts",
    "Dresses",
    "Dungarees",
    "Ethnic wear",
    "Nightwear",
  ],
  "5-12y": [
    "T-shirts",
    "Shirts",
    "Co-ord sets",
    "Shorts",
    "Jeans",
    "Dresses",
    "Skirts",
    "Jumpsuits",
    "Ethnic wear",
    "Nightwear",
  ],
} as const;

export function slugifyType(label: string): string {
  return label
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export const ALL_TYPES: readonly string[] = (() => {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const age of AGE_GROUPS) {
    for (const t of CLOTHING_TYPES_BY_AGE[age.id]) {
      if (!seen.has(t)) {
        seen.add(t);
        out.push(t);
      }
    }
  }
  return out;
})();

export const TYPE_BY_SLUG: Record<string, string> = Object.fromEntries(
  ALL_TYPES.map((t) => [slugifyType(t), t]),
);

export interface CategoryDef {
  slug: CategorySlug;
  title: string;
  subtitle: string;
  ages: readonly AgeGroupId[];
  defaultGender?: GenderFilter;
}

export const CATEGORIES: readonly CategoryDef[] = [
  {
    slug: "baby",
    title: "Baby",
    subtitle: "Preemie to 12 months",
    ages: ["preemie", "0-3m", "3-6m", "6-12m"],
  },
  {
    slug: "toddler",
    title: "Toddler",
    subtitle: "1 to 5 years",
    ages: ["1-5y"],
  },
  {
    slug: "girls",
    title: "Girls",
    subtitle: "5 to 12 years",
    ages: ["5-12y"],
    defaultGender: "girl",
  },
  {
    slug: "boys",
    title: "Boys",
    subtitle: "5 to 12 years",
    ages: ["5-12y"],
    defaultGender: "boy",
  },
] as const;

export const CATEGORY_BY_SLUG: Record<CategorySlug, CategoryDef> =
  Object.fromEntries(
    CATEGORIES.map((c) => [c.slug, c]),
  ) as Record<CategorySlug, CategoryDef>;

const BOYS_HIDDEN_TYPES = new Set(["Dresses", "Skirts"]);

export function getTypesForAges(
  ages: readonly AgeGroupId[],
  gender?: GenderFilter | null,
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const age of ages) {
    for (const t of CLOTHING_TYPES_BY_AGE[age]) {
      if (gender === "boy" && BOYS_HIDDEN_TYPES.has(t)) continue;
      if (!seen.has(t)) {
        seen.add(t);
        out.push(t);
      }
    }
  }
  return out;
}

export function getCategoryTypes(categorySlug: CategorySlug): string[] {
  const cat = CATEGORY_BY_SLUG[categorySlug];
  return getTypesForAges(cat.ages, cat.defaultGender);
}

export interface OccasionDef {
  slug: string;
  title: string;
  line: string;
}

export const OCCASIONS: readonly OccasionDef[] = [
  {
    slug: "naming-ceremony",
    title: "Naming ceremony",
    line: "Naamkaran, 0–3M",
  },
  {
    slug: "first-birthday",
    title: "First birthday",
    line: "Cake-smash ready",
  },
  {
    slug: "baby-rituals",
    title: "Baby rituals",
    line: "Annaprashan, Mundan",
  },
  {
    slug: "diwali",
    title: "Diwali",
    line: "Festive sets",
  },
  {
    slug: "raksha-bandhan",
    title: "Raksha Bandhan",
    line: "Sibling sets",
  },
  {
    slug: "eid",
    title: "Eid",
    line: "Festive sets",
  },
  {
    slug: "weddings",
    title: "Weddings",
    line: "Family functions",
  },
  {
    slug: "everyday-comfort",
    title: "Everyday comfort",
    line: "Play, nap, repeat",
  },
  {
    slug: "janmashtami",
    title: "Janmashtami",
    line: "Little Krishna looks",
  },
  {
    slug: "navratri-durga-puja",
    title: "Navratri & Durga Puja",
    line: "Festive sets",
  },
  {
    slug: "family-matching",
    title: "Family matching",
    line: "Mom & me, dad & me",
  },
] as const;

export const OCCASION_BY_SLUG: Record<string, OccasionDef> = Object.fromEntries(
  OCCASIONS.map((o) => [o.slug, o]),
);

export interface GiftGuideDef {
  slug: string;
  title: string;
  line: string;
}

export const GIFT_GUIDES: readonly GiftGuideDef[] = [
  {
    slug: "gifts-newborn-visit",
    title: "Gifts for a newborn visit",
    line: "Soft first pieces for the first weeks.",
  },
  {
    slug: "gifts-first-birthday",
    title: "Gifts for a first birthday",
    line: "Comfy enough for the cake, pretty enough for the photos.",
  },
  {
    slug: "gifts-grandparents-festive",
    title: "Festive outfits grandparents love to gift",
    line: "For pujas, festivals and family visits.",
  },
  {
    slug: "gifts-sibling-matching",
    title: "Matching sibling gifts",
    line: "Two little ones, one sweet look.",
  },
  {
    slug: "gifts-unsure-size",
    title: "What to gift when you don't know the size",
    line: "Easy picks that fit a growing child, or let the parents choose.",
  },
] as const;

export const GIFT_GUIDE_BY_SLUG: Record<string, GiftGuideDef> =
  Object.fromEntries(GIFT_GUIDES.map((g) => [g.slug, g]));

export interface OldSlugMapping {
  targetSlug: string;
  defaultAges?: readonly AgeGroupId[];
  defaultGender?: GenderFilter;
  defaultType?: string;
  defaultSort?: SortOption;
}

export const OLD_SLUG_MAP: Record<string, OldSlugMapping> = {
  "baby-toddler": { targetSlug: "baby" },
  "age-0-6m": { targetSlug: "baby", defaultAges: ["0-3m", "3-6m"] },
  "age-6-12m": { targetSlug: "baby", defaultAges: ["6-12m"] },
  "age-1-2y": { targetSlug: "toddler", defaultAges: ["1-5y"] },
  "age-2-4y": { targetSlug: "toddler", defaultAges: ["1-5y"] },
  "age-4-6y": { targetSlug: "toddler", defaultAges: ["1-5y"] },
  "age-6-8y": { targetSlug: "girls", defaultAges: ["5-12y"] },
  "age-8-12y": { targetSlug: "girls", defaultAges: ["5-12y"] },
  "baby-new-in": { targetSlug: "baby", defaultSort: "newest" },
  "baby-best-sellers": { targetSlug: "baby", defaultSort: "featured" },
  "baby-girl-best-sellers": {
    targetSlug: "baby",
    defaultGender: "girl",
    defaultSort: "featured",
  },
  "baby-boy-best-sellers": {
    targetSlug: "baby",
    defaultGender: "boy",
    defaultSort: "featured",
  },
  "sibling-matching": { targetSlug: "gifts-sibling-matching" },
  "baby-girls": { targetSlug: "baby", defaultGender: "girl" },
  "baby-girls-tops": {
    targetSlug: "baby",
    defaultGender: "girl",
    defaultType: "T-shirts",
  },
  "baby-girls-bottoms": {
    targetSlug: "baby",
    defaultGender: "girl",
    defaultType: "Shorts",
  },
  "baby-girls-one-pieces": {
    targetSlug: "baby",
    defaultGender: "girl",
    defaultType: "Rompers",
  },
  "baby-girls-sets": {
    targetSlug: "baby",
    defaultGender: "girl",
    defaultType: "Co-ord sets",
  },
  "baby-girls-dresses": {
    targetSlug: "baby",
    defaultGender: "girl",
    defaultType: "Dresses",
  },
  "baby-girls-outerwear": {
    targetSlug: "baby",
    defaultGender: "girl",
    defaultType: "Homecoming sets",
  },
  "baby-girls-nightwear": {
    targetSlug: "baby",
    defaultGender: "girl",
    defaultType: "Sleepsuits",
  },
  "baby-girls-accessories": {
    targetSlug: "baby",
    defaultGender: "girl",
    defaultType: "Caps & mittens",
  },
  "baby-boys": { targetSlug: "baby", defaultGender: "boy" },
  "baby-boys-tops": {
    targetSlug: "baby",
    defaultGender: "boy",
    defaultType: "T-shirts",
  },
  "baby-boys-bottoms": {
    targetSlug: "baby",
    defaultGender: "boy",
    defaultType: "Shorts",
  },
  "baby-boys-one-pieces": {
    targetSlug: "baby",
    defaultGender: "boy",
    defaultType: "Rompers",
  },
  "baby-boys-sets": {
    targetSlug: "baby",
    defaultGender: "boy",
    defaultType: "Co-ord sets",
  },
  "baby-boys-outerwear": {
    targetSlug: "baby",
    defaultGender: "boy",
    defaultType: "Homecoming sets",
  },
  "baby-boys-nightwear": {
    targetSlug: "baby",
    defaultGender: "boy",
    defaultType: "Sleepsuits",
  },
  "baby-boys-accessories": {
    targetSlug: "baby",
    defaultGender: "boy",
    defaultType: "Caps & mittens",
  },
  "girls-2-4y": { targetSlug: "toddler", defaultGender: "girl" },
  "girls-4-6y": { targetSlug: "toddler", defaultGender: "girl" },
  "girls-6-8y": { targetSlug: "girls", defaultGender: "girl" },
  "girls-8-12y": { targetSlug: "girls", defaultGender: "girl" },
  "girls-new-in": { targetSlug: "girls", defaultSort: "newest" },
  "girls-best-sellers": { targetSlug: "girls", defaultSort: "featured" },
  festive: { targetSlug: "occasions" },
  "girls-tops": { targetSlug: "girls", defaultType: "T-shirts" },
  "girls-bottoms": { targetSlug: "girls", defaultType: "Shorts" },
  "girls-dresses": { targetSlug: "girls", defaultType: "Dresses" },
  "girls-sets": { targetSlug: "girls", defaultType: "Co-ord sets" },
  "girls-ethnic-wear": { targetSlug: "girls", defaultType: "Ethnic wear" },
  "girls-outerwear": { targetSlug: "girls", defaultType: "Jumpsuits" },
  "girls-nightwear": { targetSlug: "girls", defaultType: "Nightwear" },
  "girls-accessories": { targetSlug: "girls" },
  "boys-2-4y": { targetSlug: "toddler", defaultGender: "boy" },
  "boys-4-6y": { targetSlug: "toddler", defaultGender: "boy" },
  "boys-6-8y": { targetSlug: "boys", defaultGender: "boy" },
  "boys-8-12y": { targetSlug: "boys", defaultGender: "boy" },
  "boys-new-in": { targetSlug: "boys", defaultSort: "newest" },
  "boys-best-sellers": { targetSlug: "boys", defaultSort: "featured" },
  "boys-tops": { targetSlug: "boys", defaultType: "T-shirts" },
  "boys-bottoms": { targetSlug: "boys", defaultType: "Shorts" },
  "boys-sets": { targetSlug: "boys", defaultType: "Co-ord sets" },
  "boys-ethnic-wear": { targetSlug: "boys", defaultType: "Ethnic wear" },
  "boys-outerwear": { targetSlug: "boys", defaultType: "Shirts" },
  "boys-nightwear": { targetSlug: "boys", defaultType: "Nightwear" },
  "boys-accessories": { targetSlug: "boys" },
  "family-functions": { targetSlug: "weddings" },
  nightwear: { targetSlug: "toddler", defaultType: "Nightwear" },
  "gifts-naming-ceremony": { targetSlug: "naming-ceremony" },
  "gifts-baby-shower": { targetSlug: "gifts-newborn-visit" },
  "gifts-girls": {
    targetSlug: "gifts-first-birthday",
    defaultGender: "girl",
  },
  "gifts-boys": {
    targetSlug: "gifts-first-birthday",
    defaultGender: "boy",
  },
};

export interface PriceBucket {
  id: string;
  label: string;
  min: number;
  max: number | null;
}

// Empty for now — Price filter group stays hidden until real price buckets are decided.
export const PRICE_BUCKETS: readonly PriceBucket[] = [] as const;

export const COLOUR_SWATCHES: readonly { name: string; hex: string }[] = [
  { name: "Cream", hex: "#FCF8F2" },
  { name: "Sand", hex: "#E3CFB6" },
  { name: "Rose", hex: "#E6A998" },
  { name: "Sage", hex: "#94A372" },
  { name: "Caramel", hex: "#D18F5A" },
  { name: "Sunshine yellow", hex: "#F2C94C" },
  { name: "Cocoa", hex: "#6B4A35" },
] as const;

export function getAllTaxonomySlugs(): string[] {
  const slugs = new Set<string>([
    ...CATEGORIES.map((c) => c.slug),
    ...OCCASIONS.map((o) => o.slug),
    ...GIFT_GUIDES.map((g) => g.slug),
    "occasions",
    ...Object.keys(OLD_SLUG_MAP),
  ]);
  return [...slugs];
}

export type ResolvedCollectionKind =
  | "category"
  | "occasion"
  | "guide"
  | "occasions-index";

export interface ResolvedCollection {
  requestedSlug: string;
  canonicalSlug: string;
  kind: ResolvedCollectionKind;
  title: string;
  subtitle?: string;
  category?: CategoryDef;
  occasion?: OccasionDef;
  guide?: GiftGuideDef;
  defaults: {
    ages: readonly AgeGroupId[];
    gender: GenderFilter | null;
    type: string | null;
    sort: SortOption;
  };
}

export function resolveCollectionSlug(slug: string): ResolvedCollection | null {
  const mapped = OLD_SLUG_MAP[slug];
  const canonical = mapped ? mapped.targetSlug : slug;

  const defaults = {
    ages: mapped?.defaultAges ?? ([] as AgeGroupId[]),
    gender: mapped?.defaultGender ?? null,
    type: mapped?.defaultType ?? null,
    sort: mapped?.defaultSort ?? ("featured" as SortOption),
  };

  if (canonical === "occasions") {
    return {
      requestedSlug: slug,
      canonicalSlug: "occasions",
      kind: "occasions-index",
      title: "Occasions",
      defaults,
    };
  }

  if (canonical in CATEGORY_BY_SLUG) {
    const cat = CATEGORY_BY_SLUG[canonical as CategorySlug];
    return {
      requestedSlug: slug,
      canonicalSlug: cat.slug,
      kind: "category",
      title: cat.title,
      subtitle: cat.subtitle,
      category: cat,
      defaults: {
        ...defaults,
        gender: defaults.gender ?? cat.defaultGender ?? null,
      },
    };
  }

  if (canonical in OCCASION_BY_SLUG) {
    const occ = OCCASION_BY_SLUG[canonical];
    return {
      requestedSlug: slug,
      canonicalSlug: occ.slug,
      kind: "occasion",
      title: occ.title,
      subtitle: occ.line,
      occasion: occ,
      defaults,
    };
  }

  if (canonical in GIFT_GUIDE_BY_SLUG) {
    const guide = GIFT_GUIDE_BY_SLUG[canonical];
    return {
      requestedSlug: slug,
      canonicalSlug: guide.slug,
      kind: "guide",
      title: guide.title,
      subtitle: guide.line,
      guide,
      defaults,
    };
  }

  return null;
}
