import { getContent } from "@/content";
import {
  GIFT_GUIDE_BY_SLUG,
  OCCASION_BY_SLUG,
  getCategoryTypes,
  slugifyType,
  type CategorySlug,
} from "@/lib/catalog/taxonomy";
import type { DepartmentId, NavLink } from "@/lib/navigation";
import type { ImageKey } from "@/lib/images";
import type { DrawerImageKey } from "@/lib/drawer-images";

export type MenuDrawerTabId =
  | "baby"
  | "toddler"
  | "girls"
  | "boys"
  | "occasions"
  | "gifting";

export interface DrawerTabItem {
  id: DepartmentId;
  label: string;
}

export interface MenuDrawerTabItem {
  id: MenuDrawerTabId;
  label: string;
}

export interface DrawerPhotoTile {
  label: string;
  href: string;
  imageKey: DrawerImageKey;
}

export interface MenuDrawerPhotoTile {
  label: string;
  href: string;
  imageKey?: DrawerImageKey;
}

export interface MenuDrawerTabConfig {
  showHighlight: boolean;
  tiles: readonly MenuDrawerPhotoTile[];
  ages: readonly NavLink[];
  categories: readonly NavLink[];
  chipGroups?: readonly { title: string; links: readonly NavLink[] }[];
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

export interface DrawerHighlightCard {
  id: "customisation" | "size-finder";
  title: string;
  subtitle: string;
  href: string;
  tone: "caramel" | "sage";
}

const drawerContent = getContent("siteChrome").drawer;

export const DRAWER_TABS: readonly DrawerTabItem[] = drawerContent.tabs;

export const DRAWER_HIGHLIGHT: NavLink = drawerContent.highlight;

export const DRAWER_TAB_CONTENT: Record<DepartmentId, DrawerTabConfig> =
  drawerContent.tabContent;

export const DRAWER_OCCASIONS: readonly DrawerOccasionCircle[] =
  drawerContent.occasions;

export const DRAWER_HIGHLIGHT_CARDS: readonly DrawerHighlightCard[] =
  drawerContent.highlightCards;

export const DRAWER_QUICK_BUTTONS = drawerContent.quickButtons;

function typePill(cat: CategorySlug, label: string): NavLink {
  return {
    label,
    href: `/collections/${cat}?type=${slugifyType(label)}`,
  };
}

const BABY_TYPE_ORDER = [
  "Side-snap bodysuits",
  "Bodysuits",
  "Rompers",
  "Sleepsuits",
  "Jhablas & vests",
  "Swaddles",
  "Caps & mittens",
  "Homecoming sets",
  "Co-ord sets",
  "Dresses",
  "T-shirts",
  "Shorts",
] as const;

const babyTypesAvailable = new Set(getCategoryTypes("baby"));
const babyTypePills = BABY_TYPE_ORDER.filter((t) =>
  babyTypesAvailable.has(t),
).map((t) => typePill("baby", t));

function occasionLink(slug: string): NavLink {
  const occ = OCCASION_BY_SLUG[slug];
  return { label: occ?.title ?? slug, href: `/collections/${slug}` };
}

export const MENU_DRAWER_TABS: readonly MenuDrawerTabItem[] = [
  { id: "baby", label: "Baby" },
  { id: "toddler", label: "Toddler" },
  { id: "girls", label: "Girls" },
  { id: "boys", label: "Boys" },
  { id: "occasions", label: "Occasions" },
  { id: "gifting", label: "Gift Shop" },
];

export const MENU_DRAWER_TAB_CONTENT: Record<
  MenuDrawerTabId,
  MenuDrawerTabConfig
> = {
  baby: {
    showHighlight: true,
    tiles: [
      {
        label: "6–12M Baby girl",
        href: "/collections/baby?age=6-12m&gender=girl",
        imageKey: "drawer-baby-girls",
      },
      {
        label: "6–12M Baby boy",
        href: "/collections/baby?age=6-12m&gender=boy",
        imageKey: "drawer-baby-boys",
      },
      {
        label: "New in",
        href: "/collections/baby?sort=newest",
        imageKey: "drawer-baby-new",
      },
      {
        label: "Best sellers",
        href: "/collections/baby?sort=featured",
        imageKey: "drawer-baby-best",
      },
    ],
    ages: [
      { label: "Preemie", href: "/collections/baby?age=preemie" },
      { label: "0–3M Newborn", href: "/collections/baby?age=0-3m" },
      { label: "3–6M Infant", href: "/collections/baby?age=3-6m" },
      {
        label: "6–12M Baby girl",
        href: "/collections/baby?age=6-12m&gender=girl",
      },
      {
        label: "6–12M Baby boy",
        href: "/collections/baby?age=6-12m&gender=boy",
      },
    ],
    categories: [
      { label: "Shop all", href: "/collections/baby" },
      ...babyTypePills,
    ],
  },
  toddler: {
    showHighlight: true,
    tiles: [
      {
        label: "Toddler girl",
        href: "/collections/toddler?gender=girl",
        imageKey: "drawer-girls-all",
      },
      {
        label: "Toddler boy",
        href: "/collections/toddler?gender=boy",
        imageKey: "drawer-boys-all",
      },
      {
        label: "New in",
        href: "/collections/toddler?sort=newest",
        imageKey: "drawer-girls-sets",
      },
      {
        label: "Best sellers",
        href: "/collections/toddler?sort=featured",
        imageKey: "drawer-baby-new",
      },
    ],
    ages: [
      { label: "Toddler girl", href: "/collections/toddler?gender=girl" },
      { label: "Toddler boy", href: "/collections/toddler?gender=boy" },
    ],
    categories: [
      { label: "Shop all", href: "/collections/toddler" },
      ...getCategoryTypes("toddler").map((t) => typePill("toddler", t)),
    ],
  },
  girls: {
    showHighlight: false,
    tiles: [
      {
        label: "Shop all girls",
        href: "/collections/girls",
      },
      {
        label: "Dresses",
        href: "/collections/girls?type=dresses",
        imageKey: "drawer-girls-dresses",
      },
      {
        label: "Ethnic wear",
        href: "/collections/girls?type=ethnic-wear",
        imageKey: "drawer-girls-ethnic",
      },
      {
        label: "Co-ord sets",
        href: "/collections/girls?type=co-ord-sets",
      },
    ],
    ages: [{ label: "5–12 years", href: "/collections/girls" }],
    categories: [
      { label: "Shop all", href: "/collections/girls" },
      ...getCategoryTypes("girls").map((t) => typePill("girls", t)),
    ],
  },
  boys: {
    showHighlight: false,
    tiles: [
      {
        label: "Shop all boys",
        href: "/collections/boys",
      },
      {
        label: "Ethnic wear",
        href: "/collections/boys?type=ethnic-wear",
        imageKey: "drawer-boys-ethnic",
      },
      {
        label: "Co-ord sets",
        href: "/collections/boys?type=co-ord-sets",
      },
      {
        label: "T-shirts",
        href: "/collections/boys?type=t-shirts",
      },
    ],
    ages: [{ label: "5–12 years", href: "/collections/boys" }],
    categories: [
      { label: "Shop all", href: "/collections/boys" },
      ...getCategoryTypes("boys").map((t) => typePill("boys", t)),
    ],
  },
  occasions: {
    showHighlight: false,
    tiles: [
      {
        label: OCCASION_BY_SLUG["naming-ceremony"].title,
        href: "/collections/naming-ceremony",
        imageKey: "drawer-gift-naming",
      },
      {
        label: OCCASION_BY_SLUG["first-birthday"].title,
        href: "/collections/first-birthday",
        imageKey: "drawer-girls-dresses",
      },
      {
        label: OCCASION_BY_SLUG["diwali"].title,
        href: "/collections/diwali",
        imageKey: "drawer-boys-ethnic",
      },
      {
        label: OCCASION_BY_SLUG["family-matching"].title,
        href: "/collections/family-matching",
        imageKey: "drawer-baby-best",
      },
    ],
    ages: [],
    categories: [],
    chipGroups: [
      {
        title: "Celebrate",
        links: [
          occasionLink("naming-ceremony"),
          occasionLink("first-birthday"),
          occasionLink("baby-rituals"),
          occasionLink("weddings"),
          occasionLink("family-matching"),
        ],
      },
      {
        title: "Festivals",
        links: [
          occasionLink("diwali"),
          occasionLink("raksha-bandhan"),
          occasionLink("eid"),
          occasionLink("janmashtami"),
          occasionLink("navratri-durga-puja"),
        ],
      },
      {
        title: "Every day",
        links: [
          occasionLink("everyday-comfort"),
          { label: "All occasions", href: "/collections/occasions" },
        ],
      },
    ],
  },
  gifting: {
    showHighlight: true,
    tiles: [
      {
        label: GIFT_GUIDE_BY_SLUG["gifts-newborn-visit"].title,
        href: "/collections/gifts-newborn-visit",
        imageKey: "drawer-gift-naming",
      },
      {
        label: GIFT_GUIDE_BY_SLUG["gifts-first-birthday"].title,
        href: "/collections/gifts-first-birthday",
        imageKey: "drawer-gift-shower",
      },
      {
        label: GIFT_GUIDE_BY_SLUG["gifts-grandparents-festive"].title,
        href: "/collections/gifts-grandparents-festive",
        imageKey: "drawer-gift-girls",
      },
      {
        label: GIFT_GUIDE_BY_SLUG["gifts-sibling-matching"].title,
        href: "/collections/gifts-sibling-matching",
        imageKey: "drawer-gift-boys",
      },
    ],
    ages: [],
    categories: [
      { label: "Don't know the size?", href: "/collections/gifts-unsure-size" },
      { label: "Gift card", href: "/gifting#gift-card" },
      { label: "Gift wrap & notes", href: "/gifting" },
    ],
  },
};

export const MENU_DRAWER_OCCASIONS: readonly DrawerOccasionCircle[] = [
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
    label: "Diwali",
    href: "/collections/diwali",
    imageKey: "occasion-festive",
  },
  {
    label: "All occasions",
    href: "/collections/occasions",
    imageKey: "occasion-everyday-comfort",
  },
];
