import { mainNav, type DepartmentId } from "@/lib/navigation";
import { DRAWER_TAB_CONTENT, DRAWER_OCCASIONS } from "@/lib/drawer-config";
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
  {
    id: "help-fabric-care",
    label: "Fabric & care",
    href: "/fabric-care",
    group: "help",
    hint: "Help",
    keywords: ["fabric", "care", "wash", "washing", "cotton"],
  },
];

function buildSearchIndex(): SearchEntry[] {
  const entries: SearchEntry[] = [];
  const seen = new Set<string>();

  const pushUnique = (entry: SearchEntry) => {
    const key = `${entry.group}:${entry.href}`;
    if (seen.has(key)) return;
    seen.add(key);
    entries.push(entry);
  };

  // 1. Drawer tab tiles, ages, categories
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

    for (const age of tab.ages) {
      pushUnique({
        id: `age-${deptId}-${age.href}`,
        label: `${deptHint} · ${age.label}`,
        href: age.href,
        group: "age",
        department: deptId,
        hint: "Shop by age",
        keywords: [age.label, deptHint],
      });
    }

    for (const cat of tab.categories) {
      if (cat.href === "/contact") continue;
      const isGiftingPage = cat.href === "/gifting";
      const displayLabel =
        cat.label === "Shop all"
          ? deptHint
          : deptId === "baby-toddler" || deptId === "gifting" || isGiftingPage
            ? cat.label
            : `${deptHint} ${cat.label.toLowerCase()}`;
      const extraKeywords =
        cat.label.toLowerCase() === "one-pieces" ? ["rompers"] : [];
      pushUnique({
        id: `cat-${deptId}-${cat.href}`,
        label: displayLabel,
        href: cat.href,
        group: "category",
        department: deptId,
        hint: deptHint,
        keywords: [cat.label, deptHint, displayLabel, ...extraKeywords],
      });
    }
  });

  // 2. Main navigation groups (picks up baby-boys-*, best sellers, festive, gift shop, etc.)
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
        if (link.href === "/collections/naming-ceremony" || link.href === "/collections/first-birthday" || link.href === "/collections/festive") {
          continue;
        }
        const label =
          grp.title === "Baby girls" || grp.title === "Baby boys"
            ? `${grp.title} · ${link.label}`
            : link.label;
        pushUnique({
          id: `nav-${dept ?? "shop"}-${link.href}`,
          label,
          href: link.href,
          group: isAge ? "age" : "category",
          department: dept,
          hint: item.label,
          keywords: [link.label, grp.title, item.label],
        });
      }
    }
  }

  // 3. Occasion circles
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
