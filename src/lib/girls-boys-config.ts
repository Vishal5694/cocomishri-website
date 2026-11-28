import type { ImageKey } from "@/lib/images";

export type PhotoPairBg =
  | "sand-100"
  | "cream-50"
  | "blush-100"
  | "caramel-100"
  | "sage-100";

export type PhotoPairRadius = "0" | "12" | "24";
export type PhotoPairPhoneLayout = "side-by-side" | "stacked";

export interface PhotoPairConfig {
  id: string;
  srTitle: string;
  background: PhotoPairBg;
  tile1LinkText: string;
  tile1AriaLabel: string;
  tile1Href: string;
  tile1ImageKey: ImageKey;
  tile1PhoneImageKey: ImageKey;
  tile1FocusX: number;
  tile1FocusY: number;
  tile2LinkText: string;
  tile2AriaLabel: string;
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

export const DEFAULT_GIRLS_BOYS_CONFIG: PhotoPairConfig = {
  id: "girls-boys",
  srTitle: "Shop girls and boys",
  background: "sand-100",
  tile1LinkText: "Shop now",
  tile1AriaLabel: "Shop girls",
  tile1Href: "/collections/girls",
  tile1ImageKey: "pair-girls",
  tile1PhoneImageKey: "pair-girls-phone",
  tile1FocusX: 40,
  tile1FocusY: 50,
  tile2LinkText: "Shop now",
  tile2AriaLabel: "Shop boys",
  tile2Href: "/collections/boys",
  tile2ImageKey: "pair-boys",
  tile2PhoneImageKey: "pair-boys-phone",
  tile2FocusX: 50,
  tile2FocusY: 55,
  gradientStrength: 55,
  cornerRadius: "0",
  phoneLayout: "side-by-side",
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
    tile1LinkText: clampText(obj.tile1LinkText, defaults.tile1LinkText, 30),
    tile1AriaLabel: defaults.tile1AriaLabel,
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
      30,
      70,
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
