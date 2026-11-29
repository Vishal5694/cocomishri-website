import type { ImageKey } from "@/lib/images";

export type PhotoPairBg =
  | "sand-100"
  | "cream-50"
  | "blush-100"
  | "caramel-100"
  | "sage-100";

export type PhotoPairRadius = "0" | "12" | "24";
export type PhotoPairPhoneLayout = "side-by-side" | "stacked";
export type PhotoPairTextPosition = "over" | "under";

export interface PhotoPairConfig {
  id: string;
  srTitle: string;
  background: PhotoPairBg;
  textPosition: PhotoPairTextPosition;
  tile1LinkText: string;
  tile1AriaLabel: string;
  tile1Label: string;
  tile1Title: string;
  tile1Line: string;
  tile1Href: string;
  tile1ImageKey: ImageKey;
  tile1PhoneImageKey: ImageKey;
  tile1FocusX: number;
  tile1FocusY: number;
  tile2LinkText: string;
  tile2AriaLabel: string;
  tile2Label: string;
  tile2Title: string;
  tile2Line: string;
  tile2Href: string;
  tile2ImageKey: ImageKey;
  tile2PhoneImageKey: ImageKey;
  tile2FocusX: number;
  tile2FocusY: number;
  gradientStrength: number;
  cornerRadius: PhotoPairRadius;
  phoneLayout: PhotoPairPhoneLayout;
  gap: number;
  animationOn: boolean;
}

export const PHOTO_PAIR_BG_HEX: Record<PhotoPairBg, string> = {
  "sand-100": "#F4EADD",
  "cream-50": "#FCF8F2",
  "blush-100": "#F8E6DF",
  "caramel-100": "#F7E8D8",
  "sage-100": "#EEF0DF",
};

export const PHOTO_PAIR_LABEL_HEX: Record<PhotoPairBg, string> = {
  "sand-100": "#6B4A35",
  "cream-50": "#6B4A35",
  "blush-100": "#9A4F45",
  "caramel-100": "#94521F",
  "sage-100": "#56633A",
};

export const DEFAULT_GIRLS_BOYS_CONFIG: PhotoPairConfig = {
  id: "girls-boys",
  srTitle: "Shop girls and boys",
  background: "sage-100",
  textPosition: "over",
  tile1LinkText: "Shop now",
  tile1AriaLabel: "Shop girls",
  tile1Label: "Girls",
  tile1Title: "Made to feel as good as they look",
  tile1Line:
    "Soft, comfortable pieces for twirling, playing and every little celebration.",
  tile1Href: "/collections/girls",
  tile1ImageKey: "pair-girls",
  tile1PhoneImageKey: "pair-girls-phone",
  tile1FocusX: 40,
  tile1FocusY: 50,
  tile2LinkText: "Shop now",
  tile2AriaLabel: "Shop boys",
  tile2Label: "Boys",
  tile2Title: "Made for little adventures",
  tile2Line:
    "Breathable, easy-moving clothes for running, climbing and exploring all day.",
  tile2Href: "/collections/boys",
  tile2ImageKey: "pair-boys",
  tile2PhoneImageKey: "pair-boys-phone",
  tile2FocusX: 50,
  tile2FocusY: 55,
  gradientStrength: 82,
  cornerRadius: "0",
  phoneLayout: "stacked",
  gap: 24,
  animationOn: true,
};

function clampInt(
  val: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  if (typeof val !== "number" || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function clampText(val: unknown, fallback: string, maxLen: number): string {
  if (typeof val !== "string") return fallback;
  return val.slice(0, maxLen);
}

function pickChoice<T extends string>(
  val: unknown,
  allowed: readonly T[],
  fallback: T
): T {
  return typeof val === "string" && (allowed as readonly string[]).includes(val)
    ? (val as T)
    : fallback;
}

function pickBool(val: unknown, fallback: boolean): boolean {
  return typeof val === "boolean" ? val : fallback;
}

const ALLOWED_IMAGE_KEYS: readonly ImageKey[] = [
  "pair-girls",
  "pair-girls-phone",
  "pair-boys",
  "pair-boys-phone",
  "hero-girls",
  "hero-boys",
  "hero-baby-toddler",
  "occasion-festive",
  "occasion-everyday-comfort",
  "occasion-naming-ceremony",
  "occasion-first-birthday",
];

const ALLOWED_HREFS = [
  "/collections/girls",
  "/collections/boys",
  "/collections/baby-toddler",
  "/collections/girls-new-in",
  "/collections/boys-new-in",
  "/collections/festive",
  "/collections/everyday-comfort",
  "/collections/sibling-matching",
  "/gifting",
  "/shop",
] as const;

export function validatePhotoPairConfig(
  raw: unknown,
  defaults: PhotoPairConfig = DEFAULT_GIRLS_BOYS_CONFIG
): PhotoPairConfig {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return defaults;
  }
  const obj = raw as Record<string, unknown>;

  return {
    id: defaults.id,
    srTitle: defaults.srTitle,
    background: pickChoice(
      obj.background,
      ["sand-100", "cream-50", "blush-100", "caramel-100", "sage-100"] as const,
      defaults.background
    ),
    textPosition: pickChoice(
      obj.textPosition,
      ["over", "under"] as const,
      defaults.textPosition
    ),
    tile1LinkText: clampText(obj.tile1LinkText, defaults.tile1LinkText, 30),
    tile1AriaLabel: defaults.tile1AriaLabel,
    tile1Label: clampText(obj.tile1Label, defaults.tile1Label, 20),
    tile1Title: clampText(obj.tile1Title, defaults.tile1Title, 60),
    tile1Line: clampText(obj.tile1Line, defaults.tile1Line, 160),
    tile1Href: pickChoice(
      obj.tile1Href,
      ALLOWED_HREFS,
      defaults.tile1Href as (typeof ALLOWED_HREFS)[number]
    ),
    tile1ImageKey: pickChoice(
      obj.tile1ImageKey,
      ALLOWED_IMAGE_KEYS,
      defaults.tile1ImageKey
    ),
    tile1PhoneImageKey: pickChoice(
      obj.tile1PhoneImageKey,
      ALLOWED_IMAGE_KEYS,
      defaults.tile1PhoneImageKey
    ),
    tile1FocusX: clampInt(obj.tile1FocusX, 0, 100, defaults.tile1FocusX),
    tile1FocusY: clampInt(obj.tile1FocusY, 0, 100, defaults.tile1FocusY),
    tile2LinkText: clampText(obj.tile2LinkText, defaults.tile2LinkText, 30),
    tile2AriaLabel: defaults.tile2AriaLabel,
    tile2Label: clampText(obj.tile2Label, defaults.tile2Label, 20),
    tile2Title: clampText(obj.tile2Title, defaults.tile2Title, 60),
    tile2Line: clampText(obj.tile2Line, defaults.tile2Line, 160),
    tile2Href: pickChoice(
      obj.tile2Href,
      ALLOWED_HREFS,
      defaults.tile2Href as (typeof ALLOWED_HREFS)[number]
    ),
    tile2ImageKey: pickChoice(
      obj.tile2ImageKey,
      ALLOWED_IMAGE_KEYS,
      defaults.tile2ImageKey
    ),
    tile2PhoneImageKey: pickChoice(
      obj.tile2PhoneImageKey,
      ALLOWED_IMAGE_KEYS,
      defaults.tile2PhoneImageKey
    ),
    tile2FocusX: clampInt(obj.tile2FocusX, 0, 100, defaults.tile2FocusX),
    tile2FocusY: clampInt(obj.tile2FocusY, 0, 100, defaults.tile2FocusY),
    gradientStrength: clampInt(
      obj.gradientStrength,
      50,
      90,
      defaults.gradientStrength
    ),
    cornerRadius: pickChoice(
      obj.cornerRadius,
      ["0", "12", "24"] as const,
      defaults.cornerRadius
    ),
    phoneLayout: pickChoice(
      obj.phoneLayout,
      ["side-by-side", "stacked"] as const,
      defaults.phoneLayout
    ),
    gap: clampInt(obj.gap, 8, 40, defaults.gap),
    animationOn: pickBool(obj.animationOn, defaults.animationOn),
  };
}
