import { getContent } from "@/content";
import type { ImageKey } from "@/lib/images";

export type GiftRibbonColor = "blush-500" | "caramel-500" | "sage-500";
export type GiftCoverColor =
  | "caramel-100"
  | "blush-100"
  | "cream-50"
  | "sand-100";
export type GiftUnwrapSpeed = "slow" | "normal" | "fast";

export interface GiftShopConfig {
  label: string;
  title: string;
  line: string;
  link1Text: string;
  link1Href: string;
  link2Text: string;
  link2Href: string;
  buttonText: string;
  buttonHref: string;
  imageKey: ImageKey;
  phoneImageKey: ImageKey;
  focusX: number;
  focusY: number;
  sectionHeightVh: number;
  titleSizeDesktop: number;
  titleSizePhone: number;
  overlayStrength: number;
  ribbonColor: GiftRibbonColor;
  coverColor: GiftCoverColor;
  unwrapSpeed: GiftUnwrapSpeed;
  wrappingOn: boolean;
}

const giftingContent = getContent("home").gifting;

// LOCKED by owner on 2026-12-01. Do not change without written approval.
export const GIFT_SHOP_CONFIG: GiftShopConfig = Object.freeze({
  label: giftingContent.label,
  title: giftingContent.title,
  line: giftingContent.line,
  link1Text: giftingContent.link1Text,
  link1Href: giftingContent.link1Href,
  link2Text: giftingContent.link2Text,
  link2Href: giftingContent.link2Href,
  buttonText: giftingContent.buttonText,
  buttonHref: giftingContent.buttonHref,
  imageKey: giftingContent.imageKey,
  phoneImageKey: giftingContent.phoneImageKey,
  focusX: 50,
  focusY: 50,
  sectionHeightVh: 86,
  titleSizeDesktop: 52,
  titleSizePhone: 34,
  overlayStrength: 70,
  ribbonColor: "blush-500",
  coverColor: "caramel-100",
  unwrapSpeed: "normal",
  wrappingOn: true,
});

export const DEFAULT_GIFT_SHOP_CONFIG = GIFT_SHOP_CONFIG;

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

export const GIFT_ALLOWED_HREFS = [
  "/collections/gifts-naming-ceremony",
  "/collections/gifts-baby-shower",
  "/collections/gifts-girls",
  "/collections/gifts-boys",
  "/gifting",
  "/collections/naming-ceremony",
  "/collections/first-birthday",
  "/shop",
] as const;

export const GIFT_ALLOWED_IMAGE_KEYS: readonly ImageKey[] = [
  "gift-hero",
  "gift-hero-phone",
  "gifting",
  "occasion-naming-ceremony",
  "occasion-first-birthday",
  "occasion-festive",
  "dept-baby-toddler",
  "story",
];

const ALLOWED_RIBBON_COLORS: readonly GiftRibbonColor[] = [
  "blush-500",
  "caramel-500",
  "sage-500",
];

const ALLOWED_COVER_COLORS: readonly GiftCoverColor[] = [
  "caramel-100",
  "blush-100",
  "cream-50",
  "sand-100",
];

const ALLOWED_SPEEDS: readonly GiftUnwrapSpeed[] = ["slow", "normal", "fast"];

export function validateGiftShopConfig(raw: unknown): GiftShopConfig {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return DEFAULT_GIFT_SHOP_CONFIG;
  }
  const obj = raw as Record<string, unknown>;
  const def = DEFAULT_GIFT_SHOP_CONFIG;

  return {
    label: clampText(obj.label, def.label, 30),
    title: clampText(obj.title, def.title, 60),
    line: clampText(obj.line, def.line, 200),
    link1Text: clampText(obj.link1Text, def.link1Text, 30),
    link1Href: pickChoice(
      obj.link1Href,
      GIFT_ALLOWED_HREFS,
      def.link1Href as (typeof GIFT_ALLOWED_HREFS)[number]
    ),
    link2Text: clampText(obj.link2Text, def.link2Text, 30),
    link2Href: pickChoice(
      obj.link2Href,
      GIFT_ALLOWED_HREFS,
      def.link2Href as (typeof GIFT_ALLOWED_HREFS)[number]
    ),
    buttonText: clampText(obj.buttonText, def.buttonText, 30),
    buttonHref: pickChoice(
      obj.buttonHref,
      GIFT_ALLOWED_HREFS,
      def.buttonHref as (typeof GIFT_ALLOWED_HREFS)[number]
    ),
    imageKey: pickChoice(obj.imageKey, GIFT_ALLOWED_IMAGE_KEYS, def.imageKey),
    phoneImageKey: pickChoice(
      obj.phoneImageKey,
      GIFT_ALLOWED_IMAGE_KEYS,
      def.phoneImageKey
    ),
    focusX: clampInt(obj.focusX, 0, 100, def.focusX),
    focusY: clampInt(obj.focusY, 0, 100, def.focusY),
    sectionHeightVh: clampInt(obj.sectionHeightVh, 60, 100, def.sectionHeightVh),
    titleSizeDesktop: clampInt(
      obj.titleSizeDesktop,
      36,
      64,
      def.titleSizeDesktop
    ),
    titleSizePhone: clampInt(obj.titleSizePhone, 26, 40, def.titleSizePhone),
    overlayStrength: clampInt(
      obj.overlayStrength,
      40,
      85,
      def.overlayStrength
    ),
    ribbonColor: pickChoice(
      obj.ribbonColor,
      ALLOWED_RIBBON_COLORS,
      def.ribbonColor
    ),
    coverColor: pickChoice(
      obj.coverColor,
      ALLOWED_COVER_COLORS,
      def.coverColor
    ),
    unwrapSpeed: pickChoice(obj.unwrapSpeed, ALLOWED_SPEEDS, def.unwrapSpeed),
    wrappingOn: pickBool(obj.wrappingOn, def.wrappingOn),
  };
}
