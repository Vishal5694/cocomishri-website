import {
  DEFAULT_GIRLS_BOYS_CONFIG,
  validatePhotoPairConfig,
  type PhotoPairConfig,
} from "@/lib/girls-boys-config";
import type { Section } from "./types";

const PAIR_LINK_CHOICES = [
  { value: "/collections/girls", label: "Girls" },
  { value: "/collections/boys", label: "Boys" },
  { value: "/collections/baby-toddler", label: "Baby + Toddler" },
  { value: "/collections/girls-new-in", label: "Girls New In" },
  { value: "/collections/boys-new-in", label: "Boys New In" },
  { value: "/collections/festive", label: "Festive" },
  { value: "/collections/everyday-comfort", label: "Everyday comfort" },
  { value: "/collections/sibling-matching", label: "Sibling matching" },
  { value: "/gifting", label: "Gifting" },
  { value: "/shop", label: "Shop all" },
];

const PAIR_IMAGE_CHOICES = [
  { value: "pair-girls", label: "Girls (default)" },
  { value: "pair-girls-phone", label: "Girls phone" },
  { value: "pair-boys", label: "Boys (default)" },
  { value: "pair-boys-phone", label: "Boys phone" },
  { value: "hero-girls", label: "Hero Girls" },
  { value: "hero-boys", label: "Hero Boys" },
  { value: "hero-baby-toddler", label: "Hero Baby + Toddler" },
  { value: "occasion-festive", label: "Festive" },
  { value: "occasion-everyday-comfort", label: "Everyday comfort" },
];

export const girlsBoysSection: Section<PhotoPairConfig> = {
  id: "girls-boys",
  title: "Girls + Boys",
  defaults: DEFAULT_GIRLS_BOYS_CONFIG,
  validate: (raw) =>
    validatePhotoPairConfig(raw, DEFAULT_GIRLS_BOYS_CONFIG),
  options: [
    // Layout
    {
      kind: "choice",
      key: "background",
      label: "Background",
      group: "Typography & layout",
      choices: [
        { value: "sand-100", label: "Sand (#F4EADD)" },
        { value: "cream-50", label: "Cream (#FCF8F2)" },
        { value: "blush-100", label: "Blush (#F8E6DF)" },
        { value: "caramel-100", label: "Caramel (#F7E8D8)" },
        { value: "sage-100", label: "Sage (#EEF0DF)" },
      ],
    },
    {
      kind: "choice",
      key: "textPosition",
      label: "Text position",
      group: "Typography & layout",
      choices: [
        { value: "over", label: "Over photo" },
        { value: "under", label: "Under photo" },
      ],
    },
    {
      kind: "range",
      key: "gradientStrength",
      label: "Bottom gradient strength",
      group: "Typography & layout",
      min: 50,
      max: 90,
      step: 5,
      unit: "%",
    },
    {
      kind: "choice",
      key: "cornerRadius",
      label: "Corner radius",
      group: "Typography & layout",
      choices: [
        { value: "0", label: "0px (Square)" },
        { value: "12", label: "12px" },
        { value: "24", label: "24px" },
      ],
    },
    {
      kind: "choice",
      key: "phoneLayout",
      label: "Phone layout",
      group: "Typography & layout",
      choices: [
        { value: "side-by-side", label: "Side by side" },
        { value: "stacked", label: "Stacked" },
      ],
    },
    {
      kind: "range",
      key: "gap",
      label: "Gap (desktop)",
      group: "Typography & layout",
      min: 8,
      max: 40,
      step: 4,
      unit: "px",
    },

    // Tile 1 (Girls)
    { kind: "text", key: "tile1Label", label: "Label", group: "Tile 1 (Girls)", maxLength: 20 },
    { kind: "text", key: "tile1Title", label: "Title", group: "Tile 1 (Girls)", maxLength: 60 },
    { kind: "text", key: "tile1Line", label: "Line", group: "Tile 1 (Girls)", maxLength: 160 },
    { kind: "text", key: "tile1LinkText", label: "Link text", group: "Tile 1 (Girls)", maxLength: 30 },
    { kind: "choice", key: "tile1Href", label: "Link", group: "Tile 1 (Girls)", choices: PAIR_LINK_CHOICES },
    { kind: "choice", key: "tile1ImageKey", label: "Photo", group: "Tile 1 (Girls)", choices: PAIR_IMAGE_CHOICES },
    { kind: "choice", key: "tile1PhoneImageKey", label: "Phone photo", group: "Tile 1 (Girls)", choices: PAIR_IMAGE_CHOICES },
    { kind: "range", key: "tile1FocusX", label: "Focus X", group: "Tile 1 (Girls)", min: 0, max: 100, step: 5, unit: "%" },
    { kind: "range", key: "tile1FocusY", label: "Focus Y", group: "Tile 1 (Girls)", min: 0, max: 100, step: 5, unit: "%" },

    // Tile 2 (Boys)
    { kind: "text", key: "tile2Label", label: "Label", group: "Tile 2 (Boys)", maxLength: 20 },
    { kind: "text", key: "tile2Title", label: "Title", group: "Tile 2 (Boys)", maxLength: 60 },
    { kind: "text", key: "tile2Line", label: "Line", group: "Tile 2 (Boys)", maxLength: 160 },
    { kind: "text", key: "tile2LinkText", label: "Link text", group: "Tile 2 (Boys)", maxLength: 30 },
    { kind: "choice", key: "tile2Href", label: "Link", group: "Tile 2 (Boys)", choices: PAIR_LINK_CHOICES },
    { kind: "choice", key: "tile2ImageKey", label: "Photo", group: "Tile 2 (Boys)", choices: PAIR_IMAGE_CHOICES },
    { kind: "choice", key: "tile2PhoneImageKey", label: "Phone photo", group: "Tile 2 (Boys)", choices: PAIR_IMAGE_CHOICES },
    { kind: "range", key: "tile2FocusX", label: "Focus X", group: "Tile 2 (Boys)", min: 0, max: 100, step: 5, unit: "%" },
    { kind: "range", key: "tile2FocusY", label: "Focus Y", group: "Tile 2 (Boys)", min: 0, max: 100, step: 5, unit: "%" },

    // Animation
    { kind: "toggle", key: "animationOn", label: "Reveal animation", group: "Animation" },
  ],
};

export const customizerSections = [girlsBoysSection] as const;
export type SectionId = (typeof customizerSections)[number]["id"];
