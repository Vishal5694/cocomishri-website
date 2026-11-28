import {
  DEFAULT_BABY_TODDLER_CONFIG,
  validateDepartmentSectionConfig,
  type DepartmentSectionConfig,
} from "@/lib/department-sections-config";
import type { Section } from "./types";

export const babyToddlerSection: Section<DepartmentSectionConfig> = {
  id: "baby-toddler",
  title: "Baby + Toddler",
  defaults: DEFAULT_BABY_TODDLER_CONFIG,
  validate: (raw) =>
    validateDepartmentSectionConfig(raw, DEFAULT_BABY_TODDLER_CONFIG),
  options: [
    // Copy
    { kind: "text", key: "label", label: "Label", group: "Copy", maxLength: 30 },
    { kind: "text", key: "ageLabel", label: "Age label (optional)", group: "Copy", maxLength: 20 },
    { kind: "text", key: "title", label: "Title", group: "Copy", maxLength: 70 },
    { kind: "text", key: "line", label: "Line", group: "Copy", maxLength: 160 },
    { kind: "text", key: "buttonText", label: "Button text", group: "Copy", maxLength: 30 },
    {
      kind: "choice",
      key: "href",
      label: "Button link",
      group: "Copy",
      choices: [
        { value: "/collections/baby-toddler", label: "Baby + Toddler" },
        { value: "/collections/baby-new-in", label: "Baby New In" },
        { value: "/collections/girls", label: "Girls" },
        { value: "/collections/boys", label: "Boys" },
        { value: "/collections/everyday-comfort", label: "Everyday comfort" },
        { value: "/collections/naming-ceremony", label: "Naming ceremony" },
        { value: "/collections/first-birthday", label: "First birthday" },
        { value: "/collections/festive", label: "Festive" },
        { value: "/gifting", label: "Gifting" },
        { value: "/shop", label: "Shop all" },
        { value: "/our-story", label: "Our story" },
      ],
    },

    // Photo & layout
    {
      kind: "choice",
      key: "imageKey",
      label: "Desktop photo",
      group: "Photo & layout",
      choices: [
        { value: "dept-baby-toddler", label: "Baby + Toddler (default)" },
        { value: "hero-baby-toddler", label: "Hero Baby + Toddler" },
        { value: "occasion-naming-ceremony", label: "Naming ceremony" },
        { value: "occasion-first-birthday", label: "First birthday" },
        { value: "occasion-everyday-comfort", label: "Everyday comfort" },
        { value: "gifting", label: "Gifting" },
        { value: "story", label: "Our story" },
      ],
    },
    {
      kind: "choice",
      key: "phoneImageKey",
      label: "Phone photo",
      group: "Photo & layout",
      choices: [
        { value: "dept-baby-toddler-phone", label: "Baby + Toddler phone (default)" },
        { value: "dept-baby-toddler", label: "Baby + Toddler desktop" },
        { value: "hero-baby-toddler", label: "Hero Baby + Toddler" },
        { value: "occasion-naming-ceremony", label: "Naming ceremony" },
        { value: "occasion-first-birthday", label: "First birthday" },
        { value: "occasion-everyday-comfort", label: "Everyday comfort" },
      ],
    },
    { kind: "range", key: "focusX", label: "Focus X", group: "Photo & layout", min: 0, max: 100, step: 5, unit: "%" },
    { kind: "range", key: "focusY", label: "Focus Y", group: "Photo & layout", min: 0, max: 100, step: 5, unit: "%" },
    { kind: "range", key: "phoneFocusX", label: "Phone focus X", group: "Photo & layout", min: 0, max: 100, step: 5, unit: "%" },
    { kind: "range", key: "phoneFocusY", label: "Phone focus Y", group: "Photo & layout", min: 0, max: 100, step: 5, unit: "%" },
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
      kind: "choice",
      key: "background",
      label: "Background",
      group: "Photo & layout",
      choices: [
        { value: "caramel-100", label: "Caramel (#F7E8D8)" },
        { value: "blush-100", label: "Blush (#F8E6DF)" },
        { value: "sage-100", label: "Sage (#EEF0DF)" },
        { value: "sand-100", label: "Sand (#F4EADD)" },
        { value: "cream-50", label: "Cream (#FCF8F2)" },
      ],
    },

    // Typography & layout
    { kind: "range", key: "titleSizeDesktop", label: "Title size (desktop)", group: "Typography & layout", min: 32, max: 56, step: 2, unit: "px" },
    { kind: "range", key: "titleSizeMobile", label: "Title size (phone)", group: "Typography & layout", min: 24, max: 40, step: 2, unit: "px" },
    { kind: "range", key: "sectionHeightDesktop", label: "Section height (desktop)", group: "Typography & layout", min: 60, max: 100, step: 2, unit: "vh" },

    // Animation
    { kind: "toggle", key: "animationOn", label: "Reveal animation", group: "Animation" },
  ],
};

export const customizerSections = [babyToddlerSection] as const;
export type SectionId = (typeof customizerSections)[number]["id"];
