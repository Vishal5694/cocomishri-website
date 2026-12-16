import { getContent } from "@/content";
import type { ImageKey } from "@/lib/images";

export type OccasionsBg =
  | "sage-700"
  | "cocoa-900"
  | "caramel-700"
  | "blush-700";

export type OccasionsCornerStyle = "rounded" | "arch" | "square";
export type OccasionsDesktopAspect = "2/3" | "3/4";
export type OccasionsPhoneLayout = "carousel" | "grid";

export interface OccasionsConfig {
  title: string;
  background: OccasionsBg;
  titleSizeDesktop: number;
  titleSizePhone: number;
  cornerStyle: OccasionsCornerStyle;
  desktopAspect: OccasionsDesktopAspect;
  phoneLayout: OccasionsPhoneLayout;
  animationOn: boolean;
  tile1Label: string;
  tile1Href: string;
  tile1ImageKey: ImageKey;
  tile1FocusX: number;
  tile1FocusY: number;
  tile2Label: string;
  tile2Href: string;
  tile2ImageKey: ImageKey;
  tile2FocusX: number;
  tile2FocusY: number;
  tile3Label: string;
  tile3Href: string;
  tile3ImageKey: ImageKey;
  tile3FocusX: number;
  tile3FocusY: number;
  tile4Label: string;
  tile4Href: string;
  tile4ImageKey: ImageKey;
  tile4FocusX: number;
  tile4FocusY: number;
}

const occasionsContent = getContent("home").occasions;

// LOCKED by owner on 2026-12-01. Do not change without written approval.
export const OCCASIONS_CONFIG: OccasionsConfig = Object.freeze({
  title: occasionsContent.title,
  background: "sage-700",
  titleSizeDesktop: 40,
  titleSizePhone: 26,
  cornerStyle: "rounded",
  desktopAspect: "2/3",
  phoneLayout: "carousel",
  animationOn: true,
  tile1Label: occasionsContent.tile1.label,
  tile1Href: occasionsContent.tile1.href,
  tile1ImageKey: occasionsContent.tile1.imageKey,
  tile1FocusX: 50,
  tile1FocusY: 40,
  tile2Label: occasionsContent.tile2.label,
  tile2Href: occasionsContent.tile2.href,
  tile2ImageKey: occasionsContent.tile2.imageKey,
  tile2FocusX: 50,
  tile2FocusY: 40,
  tile3Label: occasionsContent.tile3.label,
  tile3Href: occasionsContent.tile3.href,
  tile3ImageKey: occasionsContent.tile3.imageKey,
  tile3FocusX: 50,
  tile3FocusY: 40,
  tile4Label: occasionsContent.tile4.label,
  tile4Href: occasionsContent.tile4.href,
  tile4ImageKey: occasionsContent.tile4.imageKey,
  tile4FocusX: 50,
  tile4FocusY: 40,
});

export const DEFAULT_OCCASIONS_CONFIG = OCCASIONS_CONFIG;

export const OCCASIONS_BG_CONTRAST: Record<
  OccasionsBg,
  { label: string; ratio: string; grade: string }
> = {
  "sage-700": { label: "Sage (#56633A)", ratio: "6.1:1", grade: "AA" },
  "cocoa-900": { label: "Cocoa (#452104)", ratio: "13.5:1", grade: "AAA" },
  "caramel-700": { label: "Caramel (#94521F)", ratio: "5.7:1", grade: "AA" },
  "blush-700": { label: "Blush (#9A4F45)", ratio: "5.6:1", grade: "AA" },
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

const ALLOWED_BGS: readonly OccasionsBg[] = [
  "sage-700",
  "cocoa-900",
  "caramel-700",
  "blush-700",
];

const ALLOWED_CORNERS: readonly OccasionsCornerStyle[] = [
  "rounded",
  "arch",
  "square",
];

const ALLOWED_ASPECTS: readonly OccasionsDesktopAspect[] = ["2/3", "3/4"];
const ALLOWED_PHONE_LAYOUTS: readonly OccasionsPhoneLayout[] = [
  "carousel",
  "grid",
];

export const OCCASIONS_ALLOWED_HREFS = [
  "/collections/naming-ceremony",
  "/collections/first-birthday",
  "/collections/festive",
  "/collections/everyday-comfort",
  "/collections/baby-toddler",
  "/collections/girls",
  "/collections/boys",
  "/shop",
  "/gifting",
] as const;

export const OCCASIONS_ALLOWED_IMAGE_KEYS: readonly ImageKey[] = [
  "occasion-naming-ceremony",
  "occasion-first-birthday",
  "occasion-festive",
  "occasion-everyday-comfort",
  "dept-baby-toddler",
  "pair-girls",
  "pair-boys",
  "gifting",
  "story",
];

export function validateOccasionsConfig(raw: unknown): OccasionsConfig {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return DEFAULT_OCCASIONS_CONFIG;
  }
  const obj = raw as Record<string, unknown>;
  const def = DEFAULT_OCCASIONS_CONFIG;

  return {
    title: clampText(obj.title, def.title, 60),
    background: pickChoice(obj.background, ALLOWED_BGS, def.background),
    titleSizeDesktop: clampInt(obj.titleSizeDesktop, 28, 56, def.titleSizeDesktop),
    titleSizePhone: clampInt(obj.titleSizePhone, 22, 36, def.titleSizePhone),
    cornerStyle: pickChoice(obj.cornerStyle, ALLOWED_CORNERS, def.cornerStyle),
    desktopAspect: pickChoice(
      obj.desktopAspect,
      ALLOWED_ASPECTS,
      def.desktopAspect
    ),
    phoneLayout: pickChoice(
      obj.phoneLayout,
      ALLOWED_PHONE_LAYOUTS,
      def.phoneLayout
    ),
    animationOn: pickBool(obj.animationOn, def.animationOn),
    tile1Label: clampText(obj.tile1Label, def.tile1Label, 30),
    tile1Href: pickChoice(
      obj.tile1Href,
      OCCASIONS_ALLOWED_HREFS,
      def.tile1Href as (typeof OCCASIONS_ALLOWED_HREFS)[number]
    ),
    tile1ImageKey: pickChoice(
      obj.tile1ImageKey,
      OCCASIONS_ALLOWED_IMAGE_KEYS,
      def.tile1ImageKey
    ),
    tile1FocusX: clampInt(obj.tile1FocusX, 0, 100, def.tile1FocusX),
    tile1FocusY: clampInt(obj.tile1FocusY, 0, 100, def.tile1FocusY),
    tile2Label: clampText(obj.tile2Label, def.tile2Label, 30),
    tile2Href: pickChoice(
      obj.tile2Href,
      OCCASIONS_ALLOWED_HREFS,
      def.tile2Href as (typeof OCCASIONS_ALLOWED_HREFS)[number]
    ),
    tile2ImageKey: pickChoice(
      obj.tile2ImageKey,
      OCCASIONS_ALLOWED_IMAGE_KEYS,
      def.tile2ImageKey
    ),
    tile2FocusX: clampInt(obj.tile2FocusX, 0, 100, def.tile2FocusX),
    tile2FocusY: clampInt(obj.tile2FocusY, 0, 100, def.tile2FocusY),
    tile3Label: clampText(obj.tile3Label, def.tile3Label, 30),
    tile3Href: pickChoice(
      obj.tile3Href,
      OCCASIONS_ALLOWED_HREFS,
      def.tile3Href as (typeof OCCASIONS_ALLOWED_HREFS)[number]
    ),
    tile3ImageKey: pickChoice(
      obj.tile3ImageKey,
      OCCASIONS_ALLOWED_IMAGE_KEYS,
      def.tile3ImageKey
    ),
    tile3FocusX: clampInt(obj.tile3FocusX, 0, 100, def.tile3FocusX),
    tile3FocusY: clampInt(obj.tile3FocusY, 0, 100, def.tile3FocusY),
    tile4Label: clampText(obj.tile4Label, def.tile4Label, 30),
    tile4Href: pickChoice(
      obj.tile4Href,
      OCCASIONS_ALLOWED_HREFS,
      def.tile4Href as (typeof OCCASIONS_ALLOWED_HREFS)[number]
    ),
    tile4ImageKey: pickChoice(
      obj.tile4ImageKey,
      OCCASIONS_ALLOWED_IMAGE_KEYS,
      def.tile4ImageKey
    ),
    tile4FocusX: clampInt(obj.tile4FocusX, 0, 100, def.tile4FocusX),
    tile4FocusY: clampInt(obj.tile4FocusY, 0, 100, def.tile4FocusY),
  };
}
