// TODO: register in src/content/index.ts when unlocked
import { asset } from "@/lib/asset";
import type { CategorySlug } from "@/lib/catalog/taxonomy";
import { formatINR, siteConfig } from "@/lib/site-config";

export const shopPageContent = {
  metaTitle: "Shop",
  metaDescription:
    "Soft clothes for every little age, from their first days to twelve years.",
  breadcrumbHome: "Home",
  breadcrumbShop: "Shop",
  titlePrefix: "Shop ",
  titleItalic: "all",
  lead: "Soft clothes for every little age, from their first days to twelve years.",

  band: {
    image: {
      src: asset("/images/home/hero/hero-dreams.webp"),
      alt: "Child sleeping peacefully in soft cotton",
      focus: { x: 60, y: 35 },
    },
  },

  hero: {
    title: "Shop all",
    photos: [
      {
        src: asset("/images/shop/cloth-all.avif"),
        bgSrc: asset("/images/shop/cloth-all-bg.avif"),
        alt: "A wall of colourful kids' tees and frocks",
        focus: { x: 50, y: 45 },
        tint: 0.26,
      },
      {
        src: asset("/images/shop/cloth-baby.avif"),
        bgSrc: asset("/images/shop/cloth-baby-bg.avif"),
        alt: "Pastel baby rompers and bodysuits on wooden hangers",
        focus: { x: 50, y: 45 },
        tint: 0.26,
      },
      {
        src: asset("/images/shop/cloth-toddler-girls.avif"),
        bgSrc: asset("/images/shop/cloth-toddler-girls-bg.avif"),
        alt: "Yellow polka-dot jackets and a printed frock on a rack",
        focus: { x: 50, y: 40 },
        tint: 0.26,
      },
      {
        src: asset("/images/shop/cloth-boys.avif"),
        bgSrc: asset("/images/shop/cloth-boys-bg.avif"),
        alt: "White shirt, jeans, striped tee and red sandals laid flat",
        focus: { x: 50, y: 50 },
        tint: 0.26,
      },
    ],
    credits: [
      {
        file: "cloth-all.avif",
        credit: "Zayed Ahmed Zadu / Unsplash",
        id: "COgVvJ_CG_I",
      },
      {
        file: "cloth-baby.avif",
        credit: "jackson kondili / Unsplash",
        id: "5juo633uIEc",
      },
      {
        file: "cloth-toddler-girls.avif",
        credit: "Baby Natur / Unsplash",
        id: "aNGHqUAITYc",
      },
      {
        file: "cloth-boys.avif",
        credit: "Junko Nakase / Unsplash",
        id: "Q-72wa9-7Dg",
      },
    ],
    searchPlaceholder: "Search rompers, dresses, gifts…",
    searchSrLabel: "Search the shop",
    introLine1: "Soft clothes for every little age.",
    introLine2:
      "Every piece passes one test: would we put this on our Mishri?",
    quickLinks: {
      newIn: "New in",
      giftGuides: "Gift guides",
      findSize: "Find their size",
      occasions: "Occasions",
    },
    scrollToShop: "Scroll to shop ↓",
  },

  marqueeItems: [
    "Free shipping on all prepaid orders",
    `Easy ${siteConfig.returns.windowDays}-day returns and exchanges`,
    `Cash on delivery up to ${formatINR(siteConfig.shipping.codMaxOrderValue)}`,
    "Free gift wrap",
  ],

  strip: {
    promisesAria: "Our promises",
    linesAria: "Our story",
    promises: [
      { icon: "truck" as const, text: "Free shipping on all prepaid orders" },
      {
        icon: "return" as const,
        text: `Easy ${siteConfig.returns.windowDays}-day returns and exchanges`,
      },
      {
        icon: "cash" as const,
        text: `Cash on delivery up to ${formatINR(siteConfig.shipping.codMaxOrderValue)}`,
      },
      { icon: "gift" as const, text: "Free gift wrap" },
    ],
    lines: [
      { prefix: "Sweet like ", italic: "Mishri." },
      { prefix: "Soft like a ", italic: "hug." },
      { prefix: "Made under our ", italic: "own watch." },
      { prefix: "From preemie to ", italic: "twelve." },
    ],
  },

  categories: {
    eyebrow: "Shop by category",
    headingPrefix: "They grow fast. ",
    headingItalic: "We grow with them.",
    phoneCaption: "Panel heights follow a child's average height at each age.",
    piecesSingular: "piece",
    piecesPlural: "pieces",
    rulerMarks: [
      { label: "Birth", note: "≈ 50 cm", cm: 50 },
      { label: "12M", note: "≈ 75 cm", cm: 75 },
      { label: "5Y", note: "≈ 110 cm", cm: 110 },
      { label: "12Y", note: "≈ 150 cm", cm: 150 },
    ] as const,
    panels: [
      {
        slug: "baby" as CategorySlug,
        name: "Baby",
        ageLine: "Preemie – 12M",
        badge: "Up to 12M",
        cm: 75,
        photo: asset("/images/shop/cloth-baby.avif"),
        alt: "Pastel baby rompers and bodysuits on wooden hangers",
        chips: ["Rompers", "Jhablas & vests", "Swaddles", "Sleepsuits"],
      },
      {
        slug: "toddler" as CategorySlug,
        name: "Toddler",
        ageLine: "1 – 5 years",
        badge: "Up to 5Y",
        cm: 110,
        photo: asset("/images/shop/cloth-toddler-girls.avif"),
        alt: "Yellow polka-dot jackets and a printed frock on a rack",
        chips: ["Co-ord sets", "Dresses", "Dungarees", "Ethnic wear"],
      },
      {
        slug: "girls" as CategorySlug,
        name: "Girls",
        ageLine: "5 – 12 years",
        badge: "Up to 12Y",
        cm: 150,
        photo: asset("/images/shop/cloth-all.avif"),
        alt: "A wall of colourful kids' tees and frocks",
        chips: ["Dresses", "Skirts", "Co-ord sets", "Ethnic wear"],
      },
      {
        slug: "boys" as CategorySlug,
        name: "Boys",
        ageLine: "5 – 12 years",
        badge: "Up to 12Y",
        cm: 150,
        photo: asset("/images/shop/cloth-boys.avif"),
        alt: "White shirt, jeans, striped tee and red sandals laid flat",
        chips: ["Shirts", "T-shirts", "Shorts", "Ethnic wear"],
      },
    ] as const,
  },

  categoryPanels: [
    {
      slug: "baby" as CategorySlug,
      title: "Baby",
      line: "Preemie–12M",
      href: "/collections/baby",
      photo: asset("/images/home/hero/hero-sweet.webp"),
      alt: "Baby in soft cream cotton clothing",
      bgClass: "",
    },
    {
      slug: "toddler" as CategorySlug,
      title: "Toddler",
      line: "1–5Y",
      href: "/collections/toddler",
      photo: asset("/images/home/hero/hero-thread.webp"),
      alt: "Toddler in soft woven cotton outfit",
      bgClass: "",
    },
    {
      slug: "girls" as CategorySlug,
      title: "Girls",
      line: "5–12Y",
      href: "/collections/girls",
      photo: "",
      alt: "Girls collection 5 to 12 years",
      bgClass: "bg-blush-700",
    },
    {
      slug: "boys" as CategorySlug,
      title: "Boys",
      line: "5–12Y",
      href: "/collections/boys",
      photo: "",
      alt: "Boys collection 5 to 12 years",
      bgClass: "bg-sage-700",
    },
  ] as const,

  lifestyleTile: {
    photo: asset("/images/home/hero/hero-sweet.webp"),
    alt: "Baby in soft cream cotton clothing",
    quote: "“Would we put this on our Mishri?”",
  },

  sizeWall: {
    eyebrow: "Little help",
    headingPrefix: "Mark their height ",
    headingItalic: "on our wall.",
    bodyAge:
      "Pick their age, or drag the line on our wall. We'll show you the size to choose.",
    bodyHeight: "Drag the line to their height. We'll show the size that fits.",
    modeHeightLabel: "By height",
    modeAgeLabel: "By age",
    girlLabel: "Girl",
    boyLabel: "Boy",
    babyNote: "Babies are measured lying down",
    dragHint: "Drag the line",
    resultPrefix: "Try size",
    resultApproxPrefix: "≈",
    noMatchLabel: "Talk to us",
    noMatchHref: "/contact",
    primaryCtaLabel: "Shop size {size}",
    secondaryCta: { label: "Mix & match", href: "#mix-match" },
    footnote:
      "The child drawing shows an average height. Always check the size guide.",
    sizeGuideHref: "/size-guide",
    sliderAriaLabel: "Child's height in centimetres",
    sliderAgeAriaLabel: "Child's age on the height wall",
    sizeGuideVariant: {
      secondaryCta: { label: "Shop all", href: "/shop" },
      footnote:
        "The child drawing shows an average height. Each product page shows its own size chart.",
    },
  },

  mixMood: {
    brandLabel: "COCOMISHRI",
    seriesLabel: "STYLE SERIES / VOL. 01",
    headingPrefix: "MIX THEIR ",
    headingItalic: "MOOD.",
    sub: "SAME SMILE. SAME SANDALS. KEEP SWITCHING.",
    headLabel: "01 / HEAD",
    topLabel: "02 / TOP",
    layerLabel: "LAYER",
    bottomLabel: "03 / BOTTOM + SHOES",
    socksLabel: "SOCKS",
    shoesLabel: "SHOES",
    noHeadwear: "NO HEADWEAR",
    styledWithPrefix: "STYLED WITH",
    brandLine: "COCOMISHRI",
    sampleTag: "Sample photo",
    nextHead: "Next head",
    nextTop: "Next top",
    nextBottom: "Next bottom",
    headBtn: "Head",
    topBtn: "Top",
    bottomBtn: "Bottom",
    playLabel: "Play the looks",
    pauseLabel: "Pause",
    sizeLabel: "Size",
    addLabel: "Add this look",
    addDisabledLabel: "Pick a size",
    stickerText: "SOFT LIKE A HUG · SWEET LIKE MISHRI · ",
    ownMixLine: "Your own mix.",
  },

  mixMatch: {
    eyebrow: "Make an outfit",
    headingPrefix: "Mix it, ",
    headingItalic: "match it.",
    body: "Pick a top, pick a bottom, choose the colours. See them together before you buy.",
    ageLabel: "Age",
    ageChips: [
      { id: "6-12m" as const, label: "Baby · 6–12M" },
      { id: "1-5y" as const, label: "Toddler · 1–5Y" },
      { id: "5-12y" as const, label: "Big kid · 5–12Y" },
    ],
    girlLabel: "Girl",
    boyLabel: "Boy",
    topsLabel: "Tops",
    bottomsLabel: "Bottoms",
    shuffleLabel: "Shuffle",
    colourPrefix: "Colour:",
    sizeLabel: "Size",
    noSharedSize: "These two don't share a size. Try another bottom.",
    totalLabel: "Outfit total",
    addLabel: "Add outfit to bag",
    addDisabledLabel: "Pick a size",
    addedToastLabel: "Added to bag",
    viewBagLabel: "View bag",
    viewTopLabel: "View top",
    viewBottomLabel: "View bottom",
    prevTopAria: "Previous top",
    nextTopAria: "Next top",
    prevBottomAria: "Previous bottom",
    nextBottomAria: "Next bottom",
  },

  trustRow: [
    { title: "Free shipping", line: "On all prepaid orders" },
    {
      title: `Easy ${siteConfig.returns.windowDays}-day returns`,
      line: "Returns and exchanges",
    },
    {
      title: "Cash on delivery",
      line: `On orders up to ${formatINR(siteConfig.shipping.codMaxOrderValue)}`,
    },
  ] as const,

  giftsEyebrow: "Gift guides",
  giftsHeadingPrefix: "Gifting, ",
  giftsHeadingItalic: "made easy.",
  giftTabs: [
    { slug: "gifts-newborn-visit", label: "Newborn visit" },
    { slug: "gifts-first-birthday", label: "First birthday" },
    { slug: "gifts-grandparents-festive", label: "Grandparents' festive picks" },
    { slug: "gifts-sibling-matching", label: "Matching siblings" },
    { slug: "gifts-unsure-size", label: "Don't know the size?" },
  ] as const,
  viewAllLabel: "View all",
  prevRailAria: "Previous products",
  nextRailAria: "Next products",

  unsureSizeHelpers: [
    {
      title: "Gift card",
      line: "They choose the size later",
      href: "/gifting#gift-card",
    },
    {
      title: "Adjustable fits",
      line: "Wraps, ties and free sizes",
      href: "/collections/gifts-unsure-size",
    },
    {
      title: "Easy size exchange",
      line: `Within ${siteConfig.returns.windowDays} days of delivery`,
      href: "/returns",
    },
  ],

  occasionsEyebrow: "Occasions",
  occasionsHeadingPrefix: "Dressed for ",
  occasionsHeadingItalic: "the little moments.",
  allOccasionsCard: {
    slug: "occasions",
    title: "All occasions",
    line: "Every celebration & everyday",
    href: "/collections/occasions",
  },
  occasionPhotos: {
    "naming-ceremony": {
      src: asset("/images/home/hero/hero-sweet.webp"),
      alt: "Baby in naming ceremony cotton outfit",
    },
    "family-matching": {
      src: asset("/images/story/founders-family.webp"),
      alt: "Family matching outfits",
    },
  } as Record<string, { src: string; alt: string }>,

  firsts: {
    eyebrow: "Occasions",
    headingPrefix: "All their ",
    headingItalic: "firsts.",
    body: "From the day you bring them home to their first Diwali. An outfit for every little first.",
    allLabel: "All occasions",
    allHref: "/collections/occasions",
    shopPrefix: "Shop",
    shopAllLabel: "Shop all",
    prevAria: "Previous products",
    nextAria: "Next products",
    emptyLine: "New pieces for this are on the way.",
    defaultId: "first-birthday",
    items: [
      {
        id: "coming-home",
        title: "Coming home",
        when: "Day 1",
        line: "Soft, easy-on pieces for the very first ride home.",
        icon: "home",
        match: {
          types: ["Homecoming sets", "Sleepsuits", "Swaddles", "Caps & mittens"],
        },
        href: "/shop?type=homecoming-sets",
      },
      {
        id: "naming-ceremony",
        title: "Naming ceremony",
        when: "Around day 12",
        line: "Gentle festive pieces for a day full of cuddles.",
        icon: "naming-ceremony",
        match: { occasion: "naming-ceremony" },
        href: "/collections/naming-ceremony",
      },
      {
        id: "first-rice",
        title: "First rice",
        when: "Around 6 months",
        line: "Comfy festive wear for their very first bite.",
        icon: "baby-rituals",
        match: { occasion: "baby-rituals" },
        href: "/collections/baby-rituals",
      },
      {
        id: "first-birthday",
        title: "First birthday",
        when: "1 year",
        line: "Comfy enough to crawl, cute enough for the cake.",
        icon: "first-birthday",
        match: { occasion: "first-birthday" },
        href: "/collections/first-birthday",
      },
      {
        id: "first-diwali",
        title: "First Diwali",
        when: "Their first one",
        line: "Festive sets that stay soft through a long puja.",
        icon: "diwali",
        match: { occasion: "diwali" },
        href: "/collections/diwali",
      },
      {
        id: "first-rakhi",
        title: "First Rakhi",
        when: "With their siblings",
        line: "Matching looks for brothers and sisters.",
        icon: "raksha-bandhan",
        match: { occasion: "raksha-bandhan" },
        href: "/collections/raksha-bandhan",
      },
    ],
  },

  looks:
    process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true"
      ? [
          {
            id: "sunny-days-soft-layers",
            eyebrow: "Shop the look",
            titlePrefix: "Sunny days, ",
            titleItalic: "soft layers.",
            photo: {
              src: asset("/images/shop/cloth-toddler-girls.avif"),
              alt: "Yellow polka-dot jackets and a printed frock on a rack",
            },
            hotspots: [
              { x: 32, y: 42, productId: "sample-toddler-coord-girl" },
              { x: 56, y: 54, productId: "sample-product-4" },
              { x: 74, y: 38, productId: "sample-toddler-tee" },
            ],
          },
        ]
      : ([] as ReadonlyArray<{
          id: string;
          eyebrow: string;
          titlePrefix: string;
          titleItalic: string;
          photo: { src: string; alt: string };
          hotspots: ReadonlyArray<{ x: number; y: number; productId: string }>;
        }>),
} as const;
