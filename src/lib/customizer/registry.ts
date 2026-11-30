import {
  DEFAULT_STORY_VIDEO_CONFIG,
  validateStoryVideoConfig,
  type StoryVideoConfig,
} from "@/lib/story-video-config";
import {
  DEFAULT_TRIAL_DEPARTMENTS_CONFIG,
  validateTrialDepartmentsConfig,
  type TrialDepartmentsConfig,
} from "@/lib/trial-departments-config";
import type { Section } from "./types";

export const storyVideoSection: Section<StoryVideoConfig> = {
  id: "story-video",
  title: "Our story video",
  defaults: DEFAULT_STORY_VIDEO_CONFIG,
  validate: validateStoryVideoConfig,
  options: [
    // Copy
    { kind: "text", key: "label", label: "Label", group: "Copy", maxLength: 30 },
    { kind: "text", key: "title", label: "Title", group: "Copy", maxLength: 60 },
    { kind: "text", key: "body", label: "Body", group: "Copy", maxLength: 400 },
    { kind: "text", key: "quote", label: "Quote", group: "Copy", maxLength: 80 },
    { kind: "text", key: "quoteBy", label: "Quote by", group: "Copy", maxLength: 40 },
    { kind: "text", key: "linkText", label: "Link text", group: "Copy", maxLength: 30 },
    {
      kind: "choice",
      key: "href",
      label: "Link",
      group: "Copy",
      choices: [
        { value: "/our-story", label: "Our story" },
        { value: "/shop", label: "Shop all" },
        { value: "/collections/baby-toddler", label: "Baby + Toddler" },
        { value: "/collections/naming-ceremony", label: "Naming ceremony" },
        { value: "/fabric-care", label: "Fabric & care" },
        { value: "/gifting", label: "Gifting" },
      ],
    },

    // Photo & layout
    { kind: "text", key: "videoSrc", label: "Video URL (dev preview)", group: "Photo & layout", placeholder: "/videos/story.mp4", maxLength: 240 },
    {
      kind: "choice",
      key: "posterKey",
      label: "Poster image",
      group: "Photo & layout",
      choices: [
        { value: "story-video-poster", label: "Story poster (default)" },
        { value: "story-video-poster-phone", label: "Story poster phone" },
        { value: "story-hero", label: "Story hero" },
        { value: "story", label: "Our story" },
        { value: "dept-baby-toddler", label: "Baby + Toddler" },
        { value: "hero-baby-toddler", label: "Hero Baby + Toddler" },
        { value: "occasion-naming-ceremony", label: "Naming ceremony" },
      ],
    },
    { kind: "range", key: "blurPx", label: "Background blur", group: "Photo & layout", min: 0, max: 30, step: 2, unit: "px" },
    { kind: "range", key: "overlayStrength", label: "Overlay strength", group: "Photo & layout", min: 20, max: 70, step: 5, unit: "%" },
    {
      kind: "choice",
      key: "videoSide",
      label: "Card side",
      group: "Photo & layout",
      choices: [
        { value: "left", label: "Video left" },
        { value: "right", label: "Video right" },
      ],
    },
    { kind: "range", key: "sectionHeightVh", label: "Section height", group: "Photo & layout", min: 70, max: 100, step: 5, unit: "vh" },

    // Animation
    { kind: "toggle", key: "kenBurnsOn", label: "Ken Burns zoom", group: "Animation" },
    { kind: "toggle", key: "animationOn", label: "Reveal animation", group: "Animation" },
  ],
};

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

export const customizerSections = [
  storyVideoSection,
  trialDepartmentsSection,
] as const;
export type SectionId = (typeof customizerSections)[number]["id"];
