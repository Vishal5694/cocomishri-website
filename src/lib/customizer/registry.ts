import {
  DEFAULT_OCCASIONS_CONFIG,
  validateOccasionsConfig,
  type OccasionsConfig,
} from "@/lib/occasions-config";
import {
  DEFAULT_GIFT_SHOP_CONFIG,
  validateGiftShopConfig,
  type GiftShopConfig,
} from "@/lib/gifting-config";
import {
  DEFAULT_CLOTHESLINE_CONFIG,
  validateClotheslineConfig,
  type ClotheslineConfig,
} from "@/lib/clothesline-config";
import {
  DEFAULT_GOOD_NEWS_CONFIG,
  validateGoodNewsConfig,
  type GoodNewsConfig,
} from "@/lib/good-news-config";
import {
  DEFAULT_TRIAL_DEPARTMENTS_CONFIG,
  validateTrialDepartmentsConfig,
  type TrialDepartmentsConfig,
} from "@/lib/trial-departments-config";
import type { Section } from "./types";

const BG_CHOICES = [
  { value: "sage-100", label: "Sage (#EEF0DF)" },
  { value: "blush-100", label: "Blush (#F8E6DF)" },
  { value: "caramel-100", label: "Caramel (#F7E8D8)" },
  { value: "sand-100", label: "Sand (#F4EADD)" },
  { value: "cream-50", label: "Cream (#FCF8F2)" },
];

const SIDE_CHOICES = [
  { value: "left", label: "Left" },
  { value: "right", label: "Right" },
];

const IMAGE_CHOICES = [
  { value: "trial-boys-outfit", label: "Boys outfit (default)" },
  { value: "trial-girls-outfit", label: "Girls outfit (default)" },
  { value: "dept-baby-toddler", label: "Baby + Toddler" },
  { value: "pair-boys", label: "Pair Boys" },
  { value: "pair-girls", label: "Pair Girls" },
  { value: "hero-boys", label: "Hero Boys" },
  { value: "hero-girls", label: "Hero Girls" },
  { value: "hero-baby-toddler", label: "Hero Baby + Toddler" },
  { value: "occasion-festive", label: "Festive" },
  { value: "occasion-everyday-comfort", label: "Everyday comfort" },
];

export const trialDepartmentsSection: Section<TrialDepartmentsConfig> = {
  id: "trial-departments",
  title: "Trial: big word banners",
  routePrefix: "/trial",
  defaults: DEFAULT_TRIAL_DEPARTMENTS_CONFIG,
  validate: validateTrialDepartmentsConfig,
  options: [
    // Global
    { kind: "range", key: "panelHeightDesktop", label: "Panel height (desktop)", group: "Global", min: 260, max: 480, step: 10, unit: "px" },
    { kind: "range", key: "panelHeightMobile", label: "Panel height (phone)", group: "Global", min: 180, max: 320, step: 10, unit: "px" },
    { kind: "range", key: "wordSizeDesktop", label: "Word size (desktop)", group: "Global", min: 72, max: 160, step: 4, unit: "px" },
    { kind: "range", key: "wordSizeMobile", label: "Word size (phone)", group: "Global", min: 48, max: 96, step: 4, unit: "px" },
    {
      kind: "choice",
      key: "wordColor",
      label: "Word colour",
      group: "Global",
      choices: [
        { value: "cocoa-900", label: "Cocoa 900 (#452104)" },
        { value: "cocoa-700", label: "Cocoa 700 (#6B4A35)" },
      ],
    },
    { kind: "toggle", key: "showShopNow", label: 'Show "Shop now"', group: "Global" },
    {
      kind: "choice",
      key: "phoneLayout",
      label: "Phone layout",
      group: "Global",
      choices: [
        { value: "stacked", label: "Stacked" },
        { value: "side-by-side", label: "Side by side" },
      ],
    },

    // Boys panel
    { kind: "text", key: "p1Word", label: "Word", group: "Boys panel", maxLength: 20 },
    { kind: "choice", key: "p1Bg", label: "Colour", group: "Boys panel", choices: BG_CHOICES },
    { kind: "choice", key: "p1OutfitSide", label: "Outfit side", group: "Boys panel", choices: SIDE_CHOICES },
    { kind: "range", key: "p1Tilt", label: "Tilt", group: "Boys panel", min: -15, max: 15, step: 1, unit: "°" },
    { kind: "range", key: "p1OutfitSize", label: "Outfit size", group: "Boys panel", min: 25, max: 45, step: 1, unit: "%" },
    { kind: "range", key: "p1OutfitOffset", label: "Outfit offset", group: "Boys panel", min: 0, max: 15, step: 1, unit: "%" },
    { kind: "choice", key: "p1ImageKey", label: "Image", group: "Boys panel", choices: IMAGE_CHOICES },
    { kind: "range", key: "p1FocusX", label: "Focus X", group: "Boys panel", min: 0, max: 100, step: 5, unit: "%" },
    { kind: "range", key: "p1FocusY", label: "Focus Y", group: "Boys panel", min: 0, max: 100, step: 5, unit: "%" },
    { kind: "toggle", key: "p1CutoutMode", label: "Cutout mode", group: "Boys panel" },

    // Girls panel
    { kind: "text", key: "p2Word", label: "Word", group: "Girls panel", maxLength: 20 },
    { kind: "choice", key: "p2Bg", label: "Colour", group: "Girls panel", choices: BG_CHOICES },
    { kind: "choice", key: "p2OutfitSide", label: "Outfit side", group: "Girls panel", choices: SIDE_CHOICES },
    { kind: "range", key: "p2Tilt", label: "Tilt", group: "Girls panel", min: -15, max: 15, step: 1, unit: "°" },
    { kind: "range", key: "p2OutfitSize", label: "Outfit size", group: "Girls panel", min: 25, max: 45, step: 1, unit: "%" },
    { kind: "range", key: "p2OutfitOffset", label: "Outfit offset", group: "Girls panel", min: 0, max: 15, step: 1, unit: "%" },
    { kind: "choice", key: "p2ImageKey", label: "Image", group: "Girls panel", choices: IMAGE_CHOICES },
    { kind: "range", key: "p2FocusX", label: "Focus X", group: "Girls panel", min: 0, max: 100, step: 5, unit: "%" },
    { kind: "range", key: "p2FocusY", label: "Focus Y", group: "Girls panel", min: 0, max: 100, step: 5, unit: "%" },
    { kind: "toggle", key: "p2CutoutMode", label: "Cutout mode", group: "Girls panel" },

    // Baby + Toddler panel
    { kind: "toggle", key: "p3Enabled", label: "Show Baby + Toddler panel", group: "Baby + Toddler panel" },
    { kind: "text", key: "p3Word", label: "Word", group: "Baby + Toddler panel", maxLength: 20 },
    { kind: "choice", key: "p3Bg", label: "Colour", group: "Baby + Toddler panel", choices: BG_CHOICES },
    { kind: "choice", key: "p3OutfitSide", label: "Outfit side", group: "Baby + Toddler panel", choices: SIDE_CHOICES },
    { kind: "range", key: "p3Tilt", label: "Tilt", group: "Baby + Toddler panel", min: -15, max: 15, step: 1, unit: "°" },
    { kind: "range", key: "p3OutfitSize", label: "Outfit size", group: "Baby + Toddler panel", min: 25, max: 45, step: 1, unit: "%" },
    { kind: "range", key: "p3OutfitOffset", label: "Outfit offset", group: "Baby + Toddler panel", min: 0, max: 15, step: 1, unit: "%" },
    { kind: "choice", key: "p3ImageKey", label: "Image", group: "Baby + Toddler panel", choices: IMAGE_CHOICES },
    { kind: "range", key: "p3FocusX", label: "Focus X", group: "Baby + Toddler panel", min: 0, max: 100, step: 5, unit: "%" },
    { kind: "range", key: "p3FocusY", label: "Focus Y", group: "Baby + Toddler panel", min: 0, max: 100, step: 5, unit: "%" },
    { kind: "toggle", key: "p3CutoutMode", label: "Cutout mode", group: "Baby + Toddler panel" },
  ],
};

const OCCASION_LINK_CHOICES = [
  { value: "/collections/naming-ceremony", label: "Naming ceremony" },
  { value: "/collections/first-birthday", label: "First birthday" },
  { value: "/collections/festive", label: "Festive" },
  { value: "/collections/everyday-comfort", label: "Everyday comfort" },
  { value: "/collections/baby-toddler", label: "Baby + Toddler" },
  { value: "/collections/girls", label: "Girls" },
  { value: "/collections/boys", label: "Boys" },
  { value: "/shop", label: "Shop all" },
  { value: "/gifting", label: "Gifting" },
];

const OCCASION_IMAGE_CHOICES = [
  { value: "occasion-naming-ceremony", label: "Naming ceremony" },
  { value: "occasion-first-birthday", label: "First birthday" },
  { value: "occasion-festive", label: "Festive" },
  { value: "occasion-everyday-comfort", label: "Everyday comfort" },
  { value: "dept-baby-toddler", label: "Baby + Toddler" },
  { value: "pair-girls", label: "Girls" },
  { value: "pair-boys", label: "Boys" },
  { value: "gifting", label: "Gifting" },
  { value: "story", label: "Our story" },
];

export const occasionsSection: Section<OccasionsConfig> = {
  id: "occasions",
  title: "Occasions",
  defaults: DEFAULT_OCCASIONS_CONFIG,
  validate: validateOccasionsConfig,
  options: [
    // Copy & appearance
    { kind: "text", key: "title", label: "Title", group: "Copy", maxLength: 60 },
    {
      kind: "choice",
      key: "background",
      label: "Background",
      group: "Typography & layout",
      choices: [
        { value: "sage-700", label: "Sage (#56633A)" },
        { value: "cocoa-900", label: "Cocoa (#452104)" },
        { value: "caramel-700", label: "Caramel (#94521F)" },
        { value: "blush-700", label: "Blush (#9A4F45)" },
      ],
    },
    { kind: "range", key: "titleSizeDesktop", label: "Title size (desktop)", group: "Typography & layout", min: 28, max: 56, step: 2, unit: "px" },
    { kind: "range", key: "titleSizePhone", label: "Title size (phone)", group: "Typography & layout", min: 22, max: 36, step: 2, unit: "px" },
    {
      kind: "choice",
      key: "cornerStyle",
      label: "Corner style",
      group: "Photo & layout",
      choices: [
        { value: "rounded", label: "Rounded (24px)" },
        { value: "arch", label: "Arch" },
        { value: "square", label: "Square" },
      ],
    },
    {
      kind: "choice",
      key: "desktopAspect",
      label: "Desktop tile aspect",
      group: "Photo & layout",
      choices: [
        { value: "2/3", label: "2:3 (Tall)" },
        { value: "3/4", label: "3:4" },
      ],
    },
    {
      kind: "choice",
      key: "phoneLayout",
      label: "Phone layout",
      group: "Photo & layout",
      choices: [
        { value: "carousel", label: "One at a time (default)" },
        { value: "grid", label: "2x2 grid" },
      ],
    },

    // Tile 1
    { kind: "text", key: "tile1Label", label: "Label", group: "Tile 1", maxLength: 30 },
    { kind: "choice", key: "tile1Href", label: "Link", group: "Tile 1", choices: OCCASION_LINK_CHOICES },
    { kind: "choice", key: "tile1ImageKey", label: "Photo", group: "Tile 1", choices: OCCASION_IMAGE_CHOICES },
    { kind: "range", key: "tile1FocusX", label: "Focus X", group: "Tile 1", min: 0, max: 100, step: 5, unit: "%" },
    { kind: "range", key: "tile1FocusY", label: "Focus Y", group: "Tile 1", min: 0, max: 100, step: 5, unit: "%" },

    // Tile 2
    { kind: "text", key: "tile2Label", label: "Label", group: "Tile 2", maxLength: 30 },
    { kind: "choice", key: "tile2Href", label: "Link", group: "Tile 2", choices: OCCASION_LINK_CHOICES },
    { kind: "choice", key: "tile2ImageKey", label: "Photo", group: "Tile 2", choices: OCCASION_IMAGE_CHOICES },
    { kind: "range", key: "tile2FocusX", label: "Focus X", group: "Tile 2", min: 0, max: 100, step: 5, unit: "%" },
    { kind: "range", key: "tile2FocusY", label: "Focus Y", group: "Tile 2", min: 0, max: 100, step: 5, unit: "%" },

    // Tile 3
    { kind: "text", key: "tile3Label", label: "Label", group: "Tile 3", maxLength: 30 },
    { kind: "choice", key: "tile3Href", label: "Link", group: "Tile 3", choices: OCCASION_LINK_CHOICES },
    { kind: "choice", key: "tile3ImageKey", label: "Photo", group: "Tile 3", choices: OCCASION_IMAGE_CHOICES },
    { kind: "range", key: "tile3FocusX", label: "Focus X", group: "Tile 3", min: 0, max: 100, step: 5, unit: "%" },
    { kind: "range", key: "tile3FocusY", label: "Focus Y", group: "Tile 3", min: 0, max: 100, step: 5, unit: "%" },

    // Tile 4
    { kind: "text", key: "tile4Label", label: "Label", group: "Tile 4", maxLength: 30 },
    { kind: "choice", key: "tile4Href", label: "Link", group: "Tile 4", choices: OCCASION_LINK_CHOICES },
    { kind: "choice", key: "tile4ImageKey", label: "Photo", group: "Tile 4", choices: OCCASION_IMAGE_CHOICES },
    { kind: "range", key: "tile4FocusX", label: "Focus X", group: "Tile 4", min: 0, max: 100, step: 5, unit: "%" },
    { kind: "range", key: "tile4FocusY", label: "Focus Y", group: "Tile 4", min: 0, max: 100, step: 5, unit: "%" },

    // Animation
    { kind: "toggle", key: "animationOn", label: "Reveal animation", group: "Animation" },
  ],
};

const GIFT_LINK_CHOICES = [
  { value: "/collections/gifts-naming-ceremony", label: "Naming ceremony gifts" },
  { value: "/collections/gifts-baby-shower", label: "Baby shower gifts" },
  { value: "/collections/gifts-girls", label: "Gifts for girls" },
  { value: "/collections/gifts-boys", label: "Gifts for boys" },
  { value: "/gifting", label: "Shop all gifts" },
  { value: "/collections/naming-ceremony", label: "Naming ceremony" },
  { value: "/collections/first-birthday", label: "First birthday" },
  { value: "/shop", label: "Shop all" },
];

const GIFT_IMAGE_CHOICES = [
  { value: "gift-hero", label: "Gift hero (default)" },
  { value: "gift-hero-phone", label: "Gift hero phone" },
  { value: "gifting", label: "Gifting flat lay" },
  { value: "occasion-naming-ceremony", label: "Naming ceremony" },
  { value: "occasion-first-birthday", label: "First birthday" },
  { value: "occasion-festive", label: "Festive" },
  { value: "dept-baby-toddler", label: "Baby + Toddler" },
  { value: "story", label: "Our story" },
];

export const giftShopSection: Section<GiftShopConfig> = {
  id: "gift-shop",
  title: "Gift Shop",
  defaults: DEFAULT_GIFT_SHOP_CONFIG,
  validate: validateGiftShopConfig,
  options: [
    // Copy
    { kind: "text", key: "label", label: "Label", group: "Copy", maxLength: 30 },
    { kind: "text", key: "title", label: "Title", group: "Copy", maxLength: 60 },
    { kind: "text", key: "line", label: "Line", group: "Copy", maxLength: 200 },
    { kind: "text", key: "link1Text", label: "Link 1 text", group: "Copy", maxLength: 30 },
    { kind: "choice", key: "link1Href", label: "Link 1", group: "Copy", choices: GIFT_LINK_CHOICES },
    { kind: "text", key: "link2Text", label: "Link 2 text", group: "Copy", maxLength: 30 },
    { kind: "choice", key: "link2Href", label: "Link 2", group: "Copy", choices: GIFT_LINK_CHOICES },
    { kind: "text", key: "buttonText", label: "Button text", group: "Copy", maxLength: 30 },
    { kind: "choice", key: "buttonHref", label: "Button link", group: "Copy", choices: GIFT_LINK_CHOICES },

    // Photo & layout
    { kind: "choice", key: "imageKey", label: "Photo", group: "Photo & layout", choices: GIFT_IMAGE_CHOICES },
    { kind: "choice", key: "phoneImageKey", label: "Phone photo", group: "Photo & layout", choices: GIFT_IMAGE_CHOICES },
    { kind: "range", key: "focusX", label: "Focus X", group: "Photo & layout", min: 0, max: 100, step: 5, unit: "%" },
    { kind: "range", key: "focusY", label: "Focus Y", group: "Photo & layout", min: 0, max: 100, step: 5, unit: "%" },
    { kind: "range", key: "sectionHeightVh", label: "Section height", group: "Photo & layout", min: 60, max: 100, step: 2, unit: "vh" },
    { kind: "range", key: "titleSizeDesktop", label: "Title size (desktop)", group: "Photo & layout", min: 36, max: 64, step: 2, unit: "px" },
    { kind: "range", key: "titleSizePhone", label: "Title size (phone)", group: "Photo & layout", min: 26, max: 40, step: 2, unit: "px" },
    { kind: "range", key: "overlayStrength", label: "Overlay strength", group: "Photo & layout", min: 40, max: 85, step: 5, unit: "%" },
    {
      kind: "choice",
      key: "ribbonColor",
      label: "Ribbon colour",
      group: "Photo & layout",
      choices: [
        { value: "blush-500", label: "Blush (#D4917F)" },
        { value: "caramel-500", label: "Caramel (#C47D44)" },
        { value: "sage-500", label: "Sage (#8A9A68)" },
      ],
    },
    {
      kind: "choice",
      key: "coverColor",
      label: "Cover colour",
      group: "Photo & layout",
      choices: [
        { value: "caramel-100", label: "Caramel (#F7E8D8)" },
        { value: "blush-100", label: "Blush (#F8E6DF)" },
        { value: "cream-50", label: "Cream (#FCF8F2)" },
        { value: "sand-100", label: "Sand (#F4EADD)" },
      ],
    },

    // Animation
    {
      kind: "choice",
      key: "unwrapSpeed",
      label: "Unwrap speed",
      group: "Animation",
      choices: [
        { value: "slow", label: "Slow" },
        { value: "normal", label: "Normal" },
        { value: "fast", label: "Fast" },
      ],
    },
    { kind: "toggle", key: "wrappingOn", label: "Wrapping animation", group: "Animation" },
  ],
};

const CLOTHESLINE_SHAPE_CHOICES = [
  { value: "t-shirt", label: "T-shirt" },
  { value: "dress", label: "Dress" },
  { value: "romper", label: "Romper" },
  { value: "shirt", label: "Shirt (buttons)" },
  { value: "frock", label: "Frock" },
  { value: "jhabla", label: "Jhabla" },
];

const CLOTHESLINE_FILL_CHOICES = [
  { value: "blush-100", label: "Blush (#F8E6DF)" },
  { value: "caramel-100", label: "Caramel (#F7E8D8)" },
  { value: "cream-50", label: "Cream (#FCF8F2)" },
  { value: "sage-100", label: "Sage (#EEF0DF)" },
  { value: "sand-100", label: "Sand (#F4EADD)" },
];

const CLOTHESLINE_OUTLINE_CHOICES = [
  { value: "blush-700", label: "Blush (#9A4F45)" },
  { value: "caramel-700", label: "Caramel (#94521F)" },
  { value: "sage-700", label: "Sage (#56633A)" },
  { value: "cocoa-900", label: "Cocoa (#452104)" },
  { value: "cocoa-500", label: "Cocoa soft (#8C6B55)" },
];

export const clotheslineSection: Section<ClotheslineConfig> = {
  id: "clothesline",
  title: "Clothesline",
  defaults: DEFAULT_CLOTHESLINE_CONFIG,
  validate: validateClotheslineConfig,
  options: [
    // Global / Layout
    {
      kind: "choice",
      key: "background",
      label: "Background",
      group: "Typography & layout",
      choices: CLOTHESLINE_FILL_CHOICES,
    },
    { kind: "range", key: "sectionPaddingPx", label: "Section padding", group: "Typography & layout", min: 40, max: 120, step: 4, unit: "px" },
    { kind: "text", key: "lineText", label: "Tagline", group: "Typography & layout", maxLength: 100 },
    { kind: "range", key: "lineSizeDesktop", label: "Tagline size (desktop)", group: "Typography & layout", min: 18, max: 32, step: 1, unit: "px" },
    { kind: "range", key: "lineSizePhone", label: "Tagline size (phone)", group: "Typography & layout", min: 16, max: 24, step: 1, unit: "px" },

    // Item 1
    { kind: "text", key: "item1Label", label: "Label", group: "Item 1", maxLength: 24 },
    { kind: "choice", key: "item1Shape", label: "Outfit shape", group: "Item 1", choices: CLOTHESLINE_SHAPE_CHOICES },
    { kind: "choice", key: "item1Fill", label: "Fill colour", group: "Item 1", choices: CLOTHESLINE_FILL_CHOICES },
    { kind: "choice", key: "item1Outline", label: "Outline colour", group: "Item 1", choices: CLOTHESLINE_OUTLINE_CHOICES },

    // Item 2
    { kind: "text", key: "item2Label", label: "Label", group: "Item 2", maxLength: 24 },
    { kind: "choice", key: "item2Shape", label: "Outfit shape", group: "Item 2", choices: CLOTHESLINE_SHAPE_CHOICES },
    { kind: "choice", key: "item2Fill", label: "Fill colour", group: "Item 2", choices: CLOTHESLINE_FILL_CHOICES },
    { kind: "choice", key: "item2Outline", label: "Outline colour", group: "Item 2", choices: CLOTHESLINE_OUTLINE_CHOICES },

    // Item 3
    { kind: "text", key: "item3Label", label: "Label", group: "Item 3", maxLength: 24 },
    { kind: "choice", key: "item3Shape", label: "Outfit shape", group: "Item 3", choices: CLOTHESLINE_SHAPE_CHOICES },
    { kind: "choice", key: "item3Fill", label: "Fill colour", group: "Item 3", choices: CLOTHESLINE_FILL_CHOICES },
    { kind: "choice", key: "item3Outline", label: "Outline colour", group: "Item 3", choices: CLOTHESLINE_OUTLINE_CHOICES },

    // Item 4
    { kind: "text", key: "item4Label", label: "Label", group: "Item 4", maxLength: 24 },
    { kind: "choice", key: "item4Shape", label: "Outfit shape", group: "Item 4", choices: CLOTHESLINE_SHAPE_CHOICES },
    { kind: "choice", key: "item4Fill", label: "Fill colour", group: "Item 4", choices: CLOTHESLINE_FILL_CHOICES },
    { kind: "choice", key: "item4Outline", label: "Outline colour", group: "Item 4", choices: CLOTHESLINE_OUTLINE_CHOICES },

    // Animation
    { kind: "range", key: "swayDeg", label: "Sway strength", group: "Animation", min: 0, max: 8, step: 1, unit: "°" },
    { kind: "range", key: "swaySpeedSec", label: "Sway speed", group: "Animation", min: 2, max: 6, step: 0.5, unit: "s" },
    { kind: "toggle", key: "dropInOn", label: "Drop-in animation", group: "Animation" },
  ],
};

export const goodNewsSection: Section<GoodNewsConfig> = {
  id: "good-news",
  title: "Good news strip",
  defaults: DEFAULT_GOOD_NEWS_CONFIG,
  validate: validateGoodNewsConfig,
  options: [
    {
      kind: "choice",
      key: "background",
      label: "Background",
      group: "Typography & layout",
      choices: [
        { value: "caramel-100", label: "Caramel (#F7E8D8)" },
        { value: "blush-100", label: "Blush (#F8E6DF)" },
        { value: "sand-100", label: "Sand (#F4EADD)" },
        { value: "cream-50", label: "Cream (#FCF8F2)" },
      ],
    },
    {
      kind: "choice",
      key: "photoSide",
      label: "Photo side",
      group: "Photo & layout",
      choices: [
        { value: "left", label: "Left" },
        { value: "right", label: "Right" },
      ],
    },
    {
      kind: "range",
      key: "titleSizeDesktop",
      label: "Title size (desktop)",
      group: "Typography & layout",
      min: 32,
      max: 48,
      step: 2,
      unit: "px",
    },
    {
      kind: "toggle",
      key: "showBodyOnPhone",
      label: "Show body on phone",
      group: "Typography & layout",
    },
    {
      kind: "toggle",
      key: "animationOn",
      label: "Animation",
      group: "Animation",
    },
  ],
};

export const customizerSections = [
  clotheslineSection,
  occasionsSection,
  goodNewsSection,
  giftShopSection,
  trialDepartmentsSection,
] as const;
export type SectionId = (typeof customizerSections)[number]["id"];
