import type { DepartmentId, NavLink } from "@/lib/navigation";

const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

const OFFER_PERCENT = 10; // TODO: must match a real working code before launch

export interface SiteChromeDrawerImageEntry {
  readonly src: string;
  readonly sampleSrc: string;
  readonly alt: string;
  readonly ratio: "1/1";
}

export const siteChromeContent = {
  header: {
    menuText: "Menu",
    searchLabel: "Search",
    accountLabel: "Account",
    signInLabel: "Sign in",
    myAccountLabel: "My account",
    bagLabel: "Bag",
    openMenuAriaLabel: "Open menu",
    shoppingBagAriaLabel: "Shopping bag",
    topBarPrevAriaLabel: "Previous message",
    topBarNextAriaLabel: "Next message",
  },

  drawer: {
    images: {
      "drawer-baby-girls": {
        src: "",
        sampleSrc: u("1578178107900-e8ef3855b9cf"),
        alt: "Baby girl in a soft pastel cotton outfit",
        ratio: "1/1",
      },
      "drawer-baby-boys": {
        src: "",
        sampleSrc: u("1662916269397-3c1a71515735"),
        alt: "Baby boy in a comfortable cotton romper",
        ratio: "1/1",
      },
      "drawer-baby-new": {
        src: "",
        sampleSrc: u("1661600500531-aa1e8bd7cc11"),
        alt: "Toddler resting cosily under a soft blanket",
        ratio: "1/1",
      },
      "drawer-baby-best": {
        src: "",
        sampleSrc: u("1641867943064-51eb03c560b8"),
        alt: "Mother smiling with her baby in soft everyday wear",
        ratio: "1/1",
      },
      "drawer-girls-all": {
        src: "",
        sampleSrc: u("1663050006423-4cb1dc19ff7f"),
        alt: "Toddler girl in a pink tulle dress outdoors",
        ratio: "1/1",
      },
      "drawer-girls-dresses": {
        src: "",
        sampleSrc: u("1757693075207-32944391b4de"),
        alt: "Little girl in a celebration dress",
        ratio: "1/1",
      },
      "drawer-girls-ethnic": {
        src: "",
        sampleSrc: u("1597294150753-b6e790b68d1c"),
        alt: "Child in festive ethnic wear in warm light",
        ratio: "1/1",
      },
      "drawer-girls-sets": {
        src: "",
        sampleSrc: u("1610674632272-2d3e9a345453"),
        alt: "Child playing at home in a soft co-ord set",
        ratio: "1/1",
      },
      "drawer-boys-all": {
        src: "",
        sampleSrc: u("1515215676803-119c88d493cf"),
        alt: "Toddler boy running through tall golden grass",
        ratio: "1/1",
      },
      "drawer-boys-ethnic": {
        src: "",
        sampleSrc: u("1627297713549-4a630282c760"),
        alt: "Boy in festive Indian ethnic wear",
        ratio: "1/1",
      },
      "drawer-boys-sets": {
        src: "",
        sampleSrc: u("1610674632272-2d3e9a345453"),
        alt: "Boy in a comfortable everyday co-ord set",
        ratio: "1/1",
      },
      "drawer-boys-tops": {
        src: "",
        sampleSrc: u("1662916269397-3c1a71515735"),
        alt: "Boy in a soft breathable cotton top",
        ratio: "1/1",
      },
      "drawer-gift-naming": {
        src: "",
        sampleSrc: u("1604917621956-10dfa7cce2e7"),
        alt: "Baby in a naming ceremony outfit held by a parent",
        ratio: "1/1",
      },
      "drawer-gift-shower": {
        src: "",
        sampleSrc: u("1751450236048-aa1981f7bc2d"),
        alt: "Wrapped gift box tied with a soft ribbon",
        ratio: "1/1",
      },
      "drawer-gift-girls": {
        src: "",
        sampleSrc: u("1663050006423-4cb1dc19ff7f"),
        alt: "Gift-ready dress for girls",
        ratio: "1/1",
      },
      "drawer-gift-boys": {
        src: "",
        sampleSrc: u("1515215676803-119c88d493cf"),
        alt: "Gift-ready outfit for boys",
        ratio: "1/1",
      },
    } as const satisfies Record<string, SiteChromeDrawerImageEntry>,

    tabs: [
      { id: "baby-toddler" as DepartmentId, label: "Baby + Toddler" },
      { id: "girls" as DepartmentId, label: "Girls" },
      { id: "boys" as DepartmentId, label: "Boys" },
      { id: "gifting" as DepartmentId, label: "Gifts" },
    ],

    highlight: {
      label: "Naming Ceremony Edit",
      href: "/collections/naming-ceremony",
    } satisfies NavLink,

    tabContent: {
      "baby-toddler": {
        showHighlight: true,
        tiles: [
          {
            label: "Baby girls",
            href: "/collections/baby-girls",
            imageKey: "drawer-baby-girls" as const,
          },
          {
            label: "Baby boys",
            href: "/collections/baby-boys",
            imageKey: "drawer-baby-boys" as const,
          },
          {
            label: "New in",
            href: "/collections/baby-new-in",
            imageKey: "drawer-baby-new" as const,
          },
          {
            label: "Best sellers",
            href: "/collections/baby-best-sellers",
            imageKey: "drawer-baby-best" as const,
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
            imageKey: "drawer-girls-all" as const,
          },
          {
            label: "Dresses",
            href: "/collections/girls-dresses",
            imageKey: "drawer-girls-dresses" as const,
          },
          {
            label: "Ethnic wear",
            href: "/collections/girls-ethnic-wear",
            imageKey: "drawer-girls-ethnic" as const,
          },
          {
            label: "Sets",
            href: "/collections/girls-sets",
            imageKey: "drawer-girls-sets" as const,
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
            imageKey: "drawer-boys-all" as const,
          },
          {
            label: "Ethnic wear",
            href: "/collections/boys-ethnic-wear",
            imageKey: "drawer-boys-ethnic" as const,
          },
          {
            label: "Sets",
            href: "/collections/boys-sets",
            imageKey: "drawer-boys-sets" as const,
          },
          {
            label: "Tops",
            href: "/collections/boys-tops",
            imageKey: "drawer-boys-tops" as const,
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
            imageKey: "drawer-gift-naming" as const,
          },
          {
            label: "Baby shower gifts",
            href: "/collections/gifts-baby-shower",
            imageKey: "drawer-gift-shower" as const,
          },
          {
            label: "Gifts for girls",
            href: "/collections/gifts-girls",
            imageKey: "drawer-gift-girls" as const,
          },
          {
            label: "Gifts for boys",
            href: "/collections/gifts-boys",
            imageKey: "drawer-gift-boys" as const,
          },
        ],
        ages: [],
        categories: [
          { label: "Gift shop", href: "/gifting" },
          { label: "Gifting help", href: "/contact" },
        ],
      },
    },

    occasions: [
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
    ],

    highlightCards: [
      {
        id: "customisation" as const,
        title: "Need customisation?",
        subtitle: "Made to measure, name embroidery & matching sets",
        href: "/customisation",
        tone: "caramel" as const,
      },
      {
        id: "size-finder" as const,
        title: "Find their perfect size",
        subtitle: "Answer a few questions, we'll suggest the size",
        href: "/size-finder",
        tone: "sage" as const,
      },
    ],

    quickButtons: [
      { id: "track-order" as const, label: "Track order", href: "/track-order" },
      { id: "returns" as const, label: "Returns", href: "/returns" },
      { id: "wishlist" as const, label: "Wishlist", href: "/wishlist" },
    ],

    labels: {
      navAriaLabel: "Navigation menu",
      closeAriaLabel: "Close menu",
      homeAriaLabel: "Cocomishri home",
      accountAriaLabel: "Account",
      signIn: "Sign in",
      myAccount: "My account",
      wishlist: "Wishlist",
      contact: "Contact",
      country: "India",
      ourStory: "Our story",
      recentlyViewed: "Recently viewed",
      instagramAriaLabel: "Cocomishri on Instagram",
      facebookAriaLabel: "Cocomishri on Facebook",
      newsletterInvalidEmail: "Please enter a valid email address.",
    },
  },

  preFooter: {
    newsletter: {
      title: "Join our little world",
      offerPercent: OFFER_PERCENT,
      offerLineSuffix:
        "your first order, and be the first to know about new collections, little stories and restocks.",
      placeholder: "Email address",
      buttonText: "Sign me up",
      invalidEmailError: "Please enter a valid email address.",
      // TODO (Phase 7): generate the code + send the welcome email; until then
      // this flow is a placeholder — do not launch without it.
      successText: `Thank you for joining our little world! Your ${OFFER_PERCENT}% welcome code is on its way to your inbox.`,
    },
    cultureLines: [
      "Every piece passes one test: would we put this on our Mishri?",
      "Named after our daughter, made under our own watch.",
      "Soft, high-quality clothes at fair prices.",
    ],
    ariaLabels: {
      cultureBand: "Our little promises",
      trustBand: "Customer promises",
    },
    trustTiles: {
      returns: {
        title: "Easy returns",
        descriptionSuffix: "-day returns and exchanges.",
        linkText: "See policy",
        linkHref: "/returns",
      },
      shipping: {
        title: "Free shipping",
        description: "On all prepaid orders across India",
      },
      payment: {
        title: "Secure payment",
        description: "UPI, cards and netbanking, safely processed",
      },
      cod: {
        title: "Cash on delivery",
        descriptionPrefix: "Available on orders up to",
      },
    },
  },

  footer: {
    logoAlt: "Cocomishri — Where little dreams wear love",
    chatLabel: "CHAT",
    storyLinkOverrideLabel: "Our story",
    socialLabels: {
      instagram: "Cocomishri on Instagram",
      facebook: "Cocomishri on Facebook",
      x: "Cocomishri on X (Twitter)",
      linkedin: "Cocomishri on LinkedIn",
    },
    office: {
      heading: "Registered & Corporate Office:",
      addressLine1: "House No. 20, Lane No. 3, Near Pitanjali Store,",
      addressLine2: "Faridabad, Haryana - 121005, India.",
      cinLabel: "CIN:",
      gstinLabel: "GSTIN:",
      placeholderValue: "To be added",
    },
    lullabies: {
      title: "Mishri lullabies",
      href: "/our-story/lullabies",
      subtitle: "Playlists for naps, play and car rides",
    },
    copyrightSuffix: "All Rights Reserved",
  },
} as const;

export type SiteChromeContent = typeof siteChromeContent;
