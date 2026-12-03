import { mainNav, type DepartmentId } from "@/lib/navigation";
import { DRAWER_TAB_CONTENT, DRAWER_OCCASIONS } from "@/lib/drawer-config";
import { visibleStoryLinks } from "@/lib/story/story-nav";
import type { ImageKey } from "@/lib/images";
import type { DrawerImageKey } from "@/lib/drawer-images";

export type SearchGroup = "category" | "age" | "occasion" | "help";

export interface SearchEntry {
  id: string;
  label: string;
  href: string;
  group: SearchGroup;
  department?: DepartmentId | "occasions";
  hint?: string;
  imageKey?: ImageKey | DrawerImageKey;
  keywords: string[];
}

const DEPT_LABELS: Record<DepartmentId, string> = {
  "baby-toddler": "Baby + Toddler",
  girls: "Girls",
  boys: "Boys",
  gifting: "Gifts",
};

const HELP_ENTRIES: SearchEntry[] = [
  {
    id: "help-size-finder",
    label: "Size finder",
    href: "/size-finder",
    group: "help",
    hint: "Help",
    keywords: ["size", "size finder", "size guide", "measure", "fit", "chart"],
  },
  {
    id: "help-customisation",
    label: "Customisation",
    href: "/customisation",
    group: "help",
    hint: "Help",
    keywords: [
      "customisation",
      "custom",
      "customise",
      "customize",
      "embroidery",
      "made to measure",
      "matching sets",
    ],
  },
  {
    id: "help-returns",
    label: "Returns & exchanges",
    href: "/returns",
    group: "help",
    hint: "Help",
    keywords: ["returns", "return", "exchange", "refund"],
  },
  {
    id: "help-returns-start",
    label: "Start a return",
    href: "/returns/start",
    group: "help",
    hint: "Help",
    keywords: ["start a return", "return request", "exchange"],
  },
  {
    id: "help-shipping",
    label: "Shipping",
    href: "/shipping",
    group: "help",
    hint: "Help",
    keywords: ["shipping", "delivery", "cod", "cash on delivery", "prepaid"],
  },
  {
    id: "help-track-order",
    label: "Track your order",
    href: "/track-order",
    group: "help",
    hint: "Help",
    keywords: ["track order", "track your order", "order status"],
  },
  {
    id: "help-contact",
    label: "Contact",
    href: "/contact",
    group: "help",
    hint: "Help",
    keywords: ["contact", "call", "whatsapp", "email", "help"],
  },
  {
    id: "help-faq",
    label: "FAQs",
    href: "/faq",
    group: "help",
    hint: "Help",
    keywords: ["faq", "faqs", "questions", "help"],
  },
  {
    id: "help-our-story",
    label: "Our story",
    href: "/our-story",
    group: "help",
    hint: "Help",
    keywords: ["our story", "about", "mishri", "brand"],
  },
  ...visibleStoryLinks()
    .filter(
      (item) =>
        item.href !== "/our-story" &&
        item.href !== "/our-story#made-under-our-watch"
    )
    .map((item) => {
      const extraKeywords: Record<string, string[]> = {
        "/our-story/family": ["family", "founders", "team", "people"],
        "/journal": ["journal", "stories", "little stories", "blog", "notes"],
        "/our-story/lullabies": ["lullabies", "music", "playlist", "playlists", "spotify"],
        "/our-story/press": ["press", "news", "media", "articles"],
        "/our-story/work-with-us": ["work with us", "careers", "jobs", "hiring"],
      };
      return {
        id: `story-${item.href.replace(/\W+/g, "-")}`,
        label: item.label,
        href: item.href,
        group: "help" as const,
        hint: "Our story",
        keywords: [item.label.toLowerCase(), ...(extraKeywords[item.href] ?? [])],
      };
    }),
  {
    id: "help-fabric-care",
    label: "Fabric & care",
    href: "/fabric-care",
    group: "help",
    hint: "Help",
    keywords: [
      "fabric",
      "care",
      "fabric & care",
      "fabric care",
      "wash",
      "washing",
      "cotton",
      "muslin",
    ],
  },
];

function buildTileImageLookup(): Map<string, DrawerImageKey> {
  const map = new Map<string, DrawerImageKey>();
  (Object.keys(DRAWER_TAB_CONTENT) as DepartmentId[]).forEach((deptId) => {
    for (const tile of DRAWER_TAB_CONTENT[deptId].tiles) {
      map.set(tile.href, tile.imageKey);
    }
  });
  return map;
}

function buildSearchIndex(): SearchEntry[] {
  const entries: SearchEntry[] = [];
  const seenHref = new Set<string>();
  const seenLabel = new Set<string>();
  const tileImages = buildTileImageLookup();

  const pushUnique = (entry: SearchEntry) => {
    const hrefKey = `${entry.group}:${entry.href}`;
    const labelKey = `${entry.group}:${entry.label.toLowerCase()}`;
    if (seenHref.has(hrefKey) || seenLabel.has(labelKey)) return;
    seenHref.add(hrefKey);
    seenLabel.add(labelKey);
    entries.push(entry);
  };

  // 1. Main navigation groups (canonical department-prefixed labels)
  const navDeptMap: Record<string, DepartmentId | "occasions"> = {
    "Baby + Toddler": "baby-toddler",
    Girls: "girls",
    Boys: "boys",
    Occasions: "occasions",
    "Gift Shop": "gifting",
  };

  for (const item of mainNav) {
    const dept = navDeptMap[item.label];
    if (dept === "occasions") {
      for (const grp of item.groups ?? []) {
        for (const link of grp.links) {
          const circle = DRAWER_OCCASIONS.find((o) => o.href === link.href);
          pushUnique({
            id: `occ-${link.href}`,
            label: link.label,
            href: link.href,
            group: "occasion",
            department: "occasions",
            hint: "Occasion",
            imageKey: circle?.imageKey,
            keywords: [link.label, grp.title, "occasion"],
          });
        }
      }
      continue;
    }

    for (const grp of item.groups ?? []) {
      const isAge = grp.title.toLowerCase().includes("age");
      for (const link of grp.links) {
        // Occasion links live under the Occasions group
        if (
          link.href === "/collections/naming-ceremony" ||
          link.href === "/collections/first-birthday" ||
          link.href === "/collections/festive"
        ) {
          continue;
        }

        if (isAge) {
          if (link.href === "/collections/baby-toddler") {
            pushUnique({
              id: `cat-baby-toddler-all`,
              label: "Baby + Toddler",
              href: link.href,
              group: "category",
              department: "baby-toddler",
              hint: "Shop all",
              keywords: ["Baby + Toddler", "Shop all baby", "baby", "toddler"],
            });
            continue;
          }
          const ageLabel =
            dept === "girls" || dept === "boys"
              ? `${DEPT_LABELS[dept]} · ${link.label}`
              : link.label;
          pushUnique({
            id: `age-${dept ?? "shop"}-${link.href}`,
            label: ageLabel,
            href: link.href,
            group: "age",
            department: dept,
            hint: "Shop by age",
            keywords: [link.label, item.label],
          });
          continue;
        }

        let label = link.label;
        if (grp.title === "Baby girls" || grp.title === "Baby boys") {
          label =
            link.label === "All"
              ? grp.title
              : `${grp.title} · ${link.label}`;
        } else if (grp.title === "Girls" || grp.title === "Boys") {
          label =
            link.label === "All"
              ? `All ${grp.title.toLowerCase()}`
              : `${grp.title} · ${link.label}`;
        } else if (grp.title === "New + featured") {
          if (link.href === "/collections/baby-girl-best-sellers") {
            label = "Baby girls · Best sellers";
          } else if (link.href === "/collections/baby-boy-best-sellers") {
            label = "Baby boys · Best sellers";
          } else if (link.href === "/collections/girls-best-sellers") {
            label = "Girls · Best sellers";
          } else if (link.href === "/collections/boys-best-sellers") {
            label = "Boys · Best sellers";
          } else if (link.label === "New in") {
            label = `${item.label} · New in`;
          }
        }

        const extraKeywords =
          link.label.toLowerCase() === "one-pieces" ? ["rompers"] : [];

        pushUnique({
          id: `nav-${dept ?? "shop"}-${link.href}`,
          label,
          href: link.href,
          group: "category",
          department: dept,
          hint: item.label,
          imageKey: tileImages.get(link.href),
          keywords: [link.label, grp.title, item.label, ...extraKeywords],
        });
      }
    }
  }

  // 2. Drawer tab tiles & categories not yet in index (e.g. Best sellers, Gift shop)
  (Object.keys(DRAWER_TAB_CONTENT) as DepartmentId[]).forEach((deptId) => {
    const tab = DRAWER_TAB_CONTENT[deptId];
    const deptHint = DEPT_LABELS[deptId];

    for (const tile of tab.tiles) {
      pushUnique({
        id: `tile-${deptId}-${tile.href}`,
        label: tile.label,
        href: tile.href,
        group: "category",
        department: deptId,
        hint: deptHint,
        imageKey: tile.imageKey,
        keywords: [tile.label, deptHint],
      });
    }

    for (const cat of tab.categories) {
      if (cat.href === "/contact") continue;
      const label =
        cat.label === "Shop all"
          ? deptId === "girls"
            ? "All girls"
            : deptId === "boys"
              ? "All boys"
              : "Baby + Toddler"
          : deptId === "gifting"
            ? cat.label
            : `${deptHint} · ${cat.label}`;
      pushUnique({
        id: `cat-${deptId}-${cat.href}`,
        label,
        href: cat.href,
        group: "category",
        department: deptId,
        hint: deptHint,
        imageKey: tileImages.get(cat.href),
        keywords: [cat.label, deptHint],
      });
    }
  });

  // 3. Occasion circles fallback
  for (const occ of DRAWER_OCCASIONS) {
    pushUnique({
      id: `occ-circle-${occ.href}`,
      label: occ.label,
      href: occ.href,
      group: "occasion",
      department: "occasions",
      hint: "Occasion",
      imageKey: occ.imageKey,
      keywords: [occ.label, "occasion"],
    });
  }

  // 4. Help pages
  for (const help of HELP_ENTRIES) {
    pushUnique(help);
  }

  return entries;
}

export const SEARCH_INDEX: readonly SearchEntry[] = buildSearchIndex();
