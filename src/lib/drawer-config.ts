import type { DepartmentId, NavLink } from "@/lib/navigation";
import type { ImageKey } from "@/lib/images";
import type { DrawerImageKey } from "@/lib/drawer-images";

export interface DrawerTabItem {
  id: DepartmentId;
  label: string;
}

export interface DrawerPhotoTile {
  label: string;
  href: string;
  imageKey: DrawerImageKey;
}

export interface DrawerTabConfig {
  showHighlight: boolean;
  tiles: readonly DrawerPhotoTile[];
  ages: readonly NavLink[];
  categories: readonly NavLink[];
}

export interface DrawerOccasionCircle {
  label: string;
  href: string;
  imageKey: ImageKey;
}

export const DRAWER_TABS: readonly DrawerTabItem[] = [
  { id: "baby-toddler", label: "Baby + Toddler" },
  { id: "girls", label: "Girls" },
  { id: "boys", label: "Boys" },
  { id: "gifting", label: "Gifts" },
];

export const DRAWER_HIGHLIGHT: NavLink = {
  label: "Naming Ceremony Edit",
  href: "/collections/naming-ceremony",
};

export const DRAWER_TAB_CONTENT: Record<DepartmentId, DrawerTabConfig> = {
  "baby-toddler": {
    showHighlight: true,
    tiles: [
      {
        label: "Baby girls",
        href: "/collections/baby-girls",
        imageKey: "drawer-baby-girls",
      },
      {
        label: "Baby boys",
        href: "/collections/baby-boys",
        imageKey: "drawer-baby-boys",
      },
      {
        label: "New in",
        href: "/collections/baby-new-in",
        imageKey: "drawer-baby-new",
      },
      {
        label: "Best sellers",
        href: "/collections/baby-best-sellers",
        imageKey: "drawer-baby-best",
      },
    ],
    ages: [
      { label: "0–6 months", href: "/collections/age-0-6m" },
      { label: "6–12 months", href: "/collections/age-6-12m" },
      { label: "1–2 years", href: "/collections/age-1-2y" },
    ],
    categories: [
      { label: "Shop all", href: "/collections/baby-toddler" },
      { label: "Tops", href: "/collections/baby-girls-tops" },
      { label: "Bottoms", href: "/collections/baby-girls-bottoms" },
      { label: "One-pieces", href: "/collections/baby-girls-one-pieces" },
      { label: "Sets", href: "/collections/baby-girls-sets" },
      { label: "Dresses", href: "/collections/baby-girls-dresses" },
      { label: "Outerwear", href: "/collections/baby-girls-outerwear" },
      { label: "Nightwear", href: "/collections/baby-girls-nightwear" },
      { label: "Accessories", href: "/collections/baby-girls-accessories" },
      { label: "Sibling matching", href: "/collections/sibling-matching" },
    ],
  },
  girls: {
    showHighlight: false,
    tiles: [
      {
        label: "All girls",
        href: "/collections/girls",
        imageKey: "drawer-girls-all",
      },
      {
        label: "Dresses",
        href: "/collections/girls-dresses",
        imageKey: "drawer-girls-dresses",
      },
      {
        label: "Ethnic wear",
        href: "/collections/girls-ethnic-wear",
        imageKey: "drawer-girls-ethnic",
      },
      {
        label: "Sets",
        href: "/collections/girls-sets",
        imageKey: "drawer-girls-sets",
      },
    ],
    ages: [
      { label: "2–4 years", href: "/collections/girls-2-4y" },
      { label: "4–6 years", href: "/collections/girls-4-6y" },
      { label: "6–8 years", href: "/collections/girls-6-8y" },
      { label: "8–12 years", href: "/collections/girls-8-12y" },
    ],
    categories: [
      { label: "Shop all", href: "/collections/girls" },
      { label: "Tops", href: "/collections/girls-tops" },
      { label: "Bottoms", href: "/collections/girls-bottoms" },
      { label: "Dresses", href: "/collections/girls-dresses" },
      { label: "Sets", href: "/collections/girls-sets" },
      { label: "Ethnic wear", href: "/collections/girls-ethnic-wear" },
      { label: "Outerwear", href: "/collections/girls-outerwear" },
      { label: "Nightwear", href: "/collections/girls-nightwear" },
      { label: "Accessories", href: "/collections/girls-accessories" },
      { label: "Sibling matching", href: "/collections/sibling-matching" },
    ],
  },
  boys: {
    showHighlight: false,
    tiles: [
      {
        label: "All boys",
        href: "/collections/boys",
        imageKey: "drawer-boys-all",
      },
      {
        label: "Ethnic wear",
        href: "/collections/boys-ethnic-wear",
        imageKey: "drawer-boys-ethnic",
      },
      {
        label: "Sets",
        href: "/collections/boys-sets",
        imageKey: "drawer-boys-sets",
      },
      {
        label: "Tops",
        href: "/collections/boys-tops",
        imageKey: "drawer-boys-tops",
      },
    ],
    ages: [
      { label: "2–4 years", href: "/collections/boys-2-4y" },
      { label: "4–6 years", href: "/collections/boys-4-6y" },
      { label: "6–8 years", href: "/collections/boys-6-8y" },
      { label: "8–12 years", href: "/collections/boys-8-12y" },
    ],
    categories: [
      { label: "Shop all", href: "/collections/boys" },
      { label: "Tops", href: "/collections/boys-tops" },
      { label: "Bottoms", href: "/collections/boys-bottoms" },
      { label: "Sets", href: "/collections/boys-sets" },
      { label: "Ethnic wear", href: "/collections/boys-ethnic-wear" },
      { label: "Outerwear", href: "/collections/boys-outerwear" },
      { label: "Nightwear", href: "/collections/boys-nightwear" },
      { label: "Accessories", href: "/collections/boys-accessories" },
      { label: "Sibling matching", href: "/collections/sibling-matching" },
    ],
  },
  gifting: {
    showHighlight: true,
    tiles: [
      {
        label: "Naming ceremony gifts",
        href: "/collections/gifts-naming-ceremony",
        imageKey: "drawer-gift-naming",
      },
      {
        label: "Baby shower gifts",
        href: "/collections/gifts-baby-shower",
        imageKey: "drawer-gift-shower",
      },
      {
        label: "Gifts for girls",
        href: "/collections/gifts-girls",
        imageKey: "drawer-gift-girls",
      },
      {
        label: "Gifts for boys",
        href: "/collections/gifts-boys",
        imageKey: "drawer-gift-boys",
      },
    ],
    ages: [],
    categories: [
      { label: "Gift shop", href: "/gifting" },
      { label: "Gifting help", href: "/contact" },
    ],
  },
};

export const DRAWER_OCCASIONS: readonly DrawerOccasionCircle[] = [
  {
    label: "Naming",
    href: "/collections/naming-ceremony",
    imageKey: "occasion-naming-ceremony",
  },
  {
    label: "1st birthday",
    href: "/collections/first-birthday",
    imageKey: "occasion-first-birthday",
  },
  {
    label: "Festive",
    href: "/collections/festive",
    imageKey: "occasion-festive",
  },
  {
    label: "Everyday",
    href: "/collections/everyday-comfort",
    imageKey: "occasion-everyday-comfort",
  },
];

export interface DrawerHighlightCard {
  id: "customisation" | "size-finder";
  title: string;
  subtitle: string;
  href: string;
  tone: "caramel" | "sage";
}

export const DRAWER_HIGHLIGHT_CARDS: readonly DrawerHighlightCard[] = [
  {
    id: "customisation",
    title: "Need customisation?",
    subtitle: "Made to measure, name embroidery & matching sets",
    href: "/customisation",
    tone: "caramel",
  },
  {
    id: "size-finder",
    title: "Find their perfect size",
    subtitle: "Answer a few questions, we'll suggest the size",
    href: "/size-finder",
    tone: "sage",
  },
];

export const DRAWER_QUICK_BUTTONS = [
  { id: "track-order", label: "Track order", href: "/track-order" },
  { id: "returns", label: "Returns", href: "/returns" },
  { id: "wishlist", label: "Wishlist", href: "/wishlist" },
] as const;
