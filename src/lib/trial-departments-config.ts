import type { ImageKey } from "@/lib/images";

export type TrialPanelBg =
  | "sage-100"
  | "blush-100"
  | "caramel-100"
  | "sand-100"
  | "cream-50";

export type TrialOutfitSide = "left" | "right";
export type TrialWordColor = "cocoa-900" | "cocoa-700";
export type TrialPhoneLayout = "stacked" | "side-by-side";

export interface TrialDepartmentsConfig {
  panelHeightDesktop: number;
  panelHeightMobile: number;
  wordSizeDesktop: number;
  wordSizeMobile: number;
  wordColor: TrialWordColor;
  showShopNow: boolean;
  phoneLayout: TrialPhoneLayout;

  p1Word: string;
  p1Bg: TrialPanelBg;
  p1Href: string;
  p1AriaLabel: string;
  p1OutfitSide: TrialOutfitSide;
  p1Tilt: number;
  p1OutfitSize: number;
  p1OutfitOffset: number;
  p1ImageKey: ImageKey;
  p1FocusX: number;
  p1FocusY: number;
  p1CutoutMode: boolean;

  p2Word: string;
  p2Bg: TrialPanelBg;
  p2Href: string;
  p2AriaLabel: string;
  p2OutfitSide: TrialOutfitSide;
  p2Tilt: number;
  p2OutfitSize: number;
  p2OutfitOffset: number;
  p2ImageKey: ImageKey;
  p2FocusX: number;
  p2FocusY: number;
  p2CutoutMode: boolean;

  p3Enabled: boolean;
  p3Word: string;
  p3Bg: TrialPanelBg;
  p3Href: string;
  p3AriaLabel: string;
  p3OutfitSide: TrialOutfitSide;
  p3Tilt: number;
  p3OutfitSize: number;
  p3OutfitOffset: number;
  p3ImageKey: ImageKey;
  p3FocusX: number;
  p3FocusY: number;
  p3CutoutMode: boolean;
}

export const TRIAL_BG_HEX: Record<TrialPanelBg, string> = {
  "sage-100": "#EEF0DF",
  "blush-100": "#F8E6DF",
  "caramel-100": "#F7E8D8",
  "sand-100": "#F4EADD",
  "cream-50": "#FCF8F2",
};

export const TRIAL_WORD_HEX: Record<TrialWordColor, string> = {
  "cocoa-900": "#452104",
  "cocoa-700": "#6B4A35",
};

export const DEFAULT_TRIAL_DEPARTMENTS_CONFIG: TrialDepartmentsConfig = {
  panelHeightDesktop: 360,
  panelHeightMobile: 240,
  wordSizeDesktop: 120,
  wordSizeMobile: 72,
  wordColor: "cocoa-900",
  showShopNow: true,
  phoneLayout: "stacked",

  p1Word: "Boys",
  p1Bg: "sage-100",
  p1Href: "/collections/boys",
  p1AriaLabel: "Shop boys",
  p1OutfitSide: "right",
  p1Tilt: 8,
  p1OutfitSize: 34,
  p1OutfitOffset: 6,
  p1ImageKey: "trial-boys-outfit",
  p1FocusX: 50,
  p1FocusY: 55,
  p1CutoutMode: false,

  p2Word: "Girls",
  p2Bg: "blush-100",
  p2Href: "/collections/girls",
  p2AriaLabel: "Shop girls",
  p2OutfitSide: "left",
  p2Tilt: -8,
  p2OutfitSize: 34,
  p2OutfitOffset: 6,
  p2ImageKey: "trial-girls-outfit",
  p2FocusX: 40,
  p2FocusY: 50,
  p2CutoutMode: false,

  p3Enabled: false,
  p3Word: "Baby + Toddler",
  p3Bg: "caramel-100",
  p3Href: "/collections/baby-toddler",
  p3AriaLabel: "Shop baby and toddler",
  p3OutfitSide: "right",
  p3Tilt: 8,
  p3OutfitSize: 34,
  p3OutfitOffset: 6,
  p3ImageKey: "dept-baby-toddler",
  p3FocusX: 30,
  p3FocusY: 55,
  p3CutoutMode: false,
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

const ALLOWED_BGS = [
  "sage-100",
  "blush-100",
  "caramel-100",
  "sand-100",
  "cream-50",
] as const;

const ALLOWED_IMAGE_KEYS: readonly ImageKey[] = [
  "trial-boys-outfit",
  "trial-girls-outfit",
  "dept-baby-toddler",
  "pair-boys",
  "pair-girls",
  "hero-boys",
  "hero-girls",
  "hero-baby-toddler",
  "occasion-festive",
  "occasion-everyday-comfort",
];

export function validateTrialDepartmentsConfig(
  raw: unknown
): TrialDepartmentsConfig {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return DEFAULT_TRIAL_DEPARTMENTS_CONFIG;
  }
  const obj = raw as Record<string, unknown>;
  const def = DEFAULT_TRIAL_DEPARTMENTS_CONFIG;

  return {
    panelHeightDesktop: clampInt(obj.panelHeightDesktop, 260, 480, def.panelHeightDesktop),
    panelHeightMobile: clampInt(obj.panelHeightMobile, 180, 320, def.panelHeightMobile),
    wordSizeDesktop: clampInt(obj.wordSizeDesktop, 72, 160, def.wordSizeDesktop),
    wordSizeMobile: clampInt(obj.wordSizeMobile, 48, 96, def.wordSizeMobile),
    wordColor: pickChoice(obj.wordColor, ["cocoa-900", "cocoa-700"] as const, def.wordColor),
    showShopNow: pickBool(obj.showShopNow, def.showShopNow),
    phoneLayout: pickChoice(obj.phoneLayout, ["stacked", "side-by-side"] as const, def.phoneLayout),

    p1Word: clampText(obj.p1Word, def.p1Word, 20),
    p1Bg: pickChoice(obj.p1Bg, ALLOWED_BGS, def.p1Bg),
    p1Href: def.p1Href,
    p1AriaLabel: def.p1AriaLabel,
    p1OutfitSide: pickChoice(obj.p1OutfitSide, ["left", "right"] as const, def.p1OutfitSide),
    p1Tilt: clampInt(obj.p1Tilt, -15, 15, def.p1Tilt),
    p1OutfitSize: clampInt(obj.p1OutfitSize, 25, 45, def.p1OutfitSize),
    p1OutfitOffset: clampInt(obj.p1OutfitOffset, 0, 15, def.p1OutfitOffset),
    p1ImageKey: pickChoice(obj.p1ImageKey, ALLOWED_IMAGE_KEYS, def.p1ImageKey),
    p1FocusX: clampInt(obj.p1FocusX, 0, 100, def.p1FocusX),
    p1FocusY: clampInt(obj.p1FocusY, 0, 100, def.p1FocusY),
    p1CutoutMode: pickBool(obj.p1CutoutMode, def.p1CutoutMode),

    p2Word: clampText(obj.p2Word, def.p2Word, 20),
    p2Bg: pickChoice(obj.p2Bg, ALLOWED_BGS, def.p2Bg),
    p2Href: def.p2Href,
    p2AriaLabel: def.p2AriaLabel,
    p2OutfitSide: pickChoice(obj.p2OutfitSide, ["left", "right"] as const, def.p2OutfitSide),
    p2Tilt: clampInt(obj.p2Tilt, -15, 15, def.p2Tilt),
    p2OutfitSize: clampInt(obj.p2OutfitSize, 25, 45, def.p2OutfitSize),
    p2OutfitOffset: clampInt(obj.p2OutfitOffset, 0, 15, def.p2OutfitOffset),
    p2ImageKey: pickChoice(obj.p2ImageKey, ALLOWED_IMAGE_KEYS, def.p2ImageKey),
    p2FocusX: clampInt(obj.p2FocusX, 0, 100, def.p2FocusX),
    p2FocusY: clampInt(obj.p2FocusY, 0, 100, def.p2FocusY),
    p2CutoutMode: pickBool(obj.p2CutoutMode, def.p2CutoutMode),

    p3Enabled: pickBool(obj.p3Enabled, def.p3Enabled),
    p3Word: clampText(obj.p3Word, def.p3Word, 20),
    p3Bg: pickChoice(obj.p3Bg, ALLOWED_BGS, def.p3Bg),
    p3Href: def.p3Href,
    p3AriaLabel: def.p3AriaLabel,
    p3OutfitSide: pickChoice(obj.p3OutfitSide, ["left", "right"] as const, def.p3OutfitSide),
    p3Tilt: clampInt(obj.p3Tilt, -15, 15, def.p3Tilt),
    p3OutfitSize: clampInt(obj.p3OutfitSize, 25, 45, def.p3OutfitSize),
    p3OutfitOffset: clampInt(obj.p3OutfitOffset, 0, 15, def.p3OutfitOffset),
    p3ImageKey: pickChoice(obj.p3ImageKey, ALLOWED_IMAGE_KEYS, def.p3ImageKey),
    p3FocusX: clampInt(obj.p3FocusX, 0, 100, def.p3FocusX),
    p3FocusY: clampInt(obj.p3FocusY, 0, 100, def.p3FocusY),
    p3CutoutMode: pickBool(obj.p3CutoutMode, def.p3CutoutMode),
  };
}
