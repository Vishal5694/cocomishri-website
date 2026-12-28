// TODO: register in src/content/index.ts when unlocked
import type { CategorySlug, SortOption } from "@/lib/catalog/taxonomy";

export interface CollectionFaqItem {
  question: string;
  answer: string;
}

export const collectionsPageContent = {
  breadcrumbHome: "Home",
  breadcrumbShop: "Shop",
  allChipLabel: "All",
  babyGirl6to12Label: "6–12M Baby girl",
  babyBoy6to12Label: "6–12M Baby boy",
  hideFiltersLabel: "Hide filters",
  showFiltersLabel: "Show filters",
  gridLabel: "Grid",
  filterButtonLabel: "Filter",
  sortButtonPrefix: "Sort:",
  clearAllLabel: "Clear all",
  showPiecesPrefix: "Show",
  piecesUnitSingular: "piece",
  piecesUnitPlural: "pieces",
  showMoreLabel: "Show more",
  emptyHeading: "Nothing here yet. Try removing a filter.",
  inStockLabel: "In stock only",
  chooseAmountLabel: "Choose an amount",
  newBadgeLabel: "New",
  giftPickBadgeLabel: "Gift pick",
  quickAddLabel: "Quick add",
  chooseSizeLabel: "Choose a size",
  addedToBagLabel: "Added to bag",
  sidebarGroups: {
    age: "Age",
    gender: "Gender",
    genderBaby: "Gender (6M+)",
    type: "Type",
    occasion: "Occasion",
    colour: "Colour",
    sort: "Sort by",
    price: "Price",
    availability: "Availability",
  },
  genderOptions: [
    { id: "girl" as const, label: "Girl" },
    { id: "boy" as const, label: "Boy" },
    { id: "all" as const, label: "For everyone" },
  ],
  sortOptions: [
    { id: "featured" as SortOption, label: "Featured" },
    { id: "newest" as SortOption, label: "Newest" },
    { id: "price-asc" as SortOption, label: "Price low to high" },
    { id: "price-desc" as SortOption, label: "Price high to low" },
  ],
  categoryIntros: {
    baby: "Preemie to 12 months. Gentle on new skin, easy for tired hands.",
    toddler: "1 to 5 years. Made for climbing, napping and everything between.",
    girls: "5 to 12 years. Easy to move in, lovely to look at.",
    boys: "5 to 12 years. Soft enough for all-day play.",
  } satisfies Record<CategorySlug, string>,
  occasionsIndex: {
    title: "Occasions",
    intro: "Dressed for the little moments.",
    occasionsHeading: "Occasions",
    guidesHeading: "Gift guides",
  },
  faqHeadingPrefix: "Little ",
  faqHeadingItalic: "questions",
  // Empty for now — FAQ section stays hidden until real answers are added.
  faqItems: [] as readonly CollectionFaqItem[],
  bandImageOverrides: {} as Record<
    string,
    { src: string; alt: string; focus?: { x: number; y: number } }
  >,
  heroPhotoOverrides: {} as Record<
    string,
    readonly {
      src: string;
      alt: string;
      focus?: { x: number; y: number };
      tint?: number;
    }[]
  >,
  heroTestLine:
    "Every piece passes one test: would we put this on our Mishri?",
  placeholderNote: "This page is coming soon.",
} as const;
