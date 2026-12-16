import { getContent } from "@/content";

export type ClotheslineBg =
  | "sage-100"
  | "cream-50"
  | "blush-100"
  | "caramel-100"
  | "sand-100";

export type ClotheslineShape =
  | "t-shirt"
  | "dress"
  | "romper"
  | "shirt"
  | "frock"
  | "jhabla";

export type ClotheslineFill =
  | "blush-100"
  | "caramel-100"
  | "cream-50"
  | "sage-100"
  | "sand-100";

export type ClotheslineOutline =
  | "blush-700"
  | "caramel-700"
  | "sage-700"
  | "cocoa-900"
  | "cocoa-500";

export interface ClotheslineConfig {
  background: ClotheslineBg;
  sectionPaddingPx: number;
  lineText: string;
  lineSizeDesktop: number;
  lineSizePhone: number;
  swayDeg: number;
  swaySpeedSec: number;
  dropInOn: boolean;
  item1Label: string;
  item1Shape: ClotheslineShape;
  item1Fill: ClotheslineFill;
  item1Outline: ClotheslineOutline;
  item2Label: string;
  item2Shape: ClotheslineShape;
  item2Fill: ClotheslineFill;
  item2Outline: ClotheslineOutline;
  item3Label: string;
  item3Shape: ClotheslineShape;
  item3Fill: ClotheslineFill;
  item3Outline: ClotheslineOutline;
  item4Label: string;
  item4Shape: ClotheslineShape;
  item4Fill: ClotheslineFill;
  item4Outline: ClotheslineOutline;
}

const clotheslineContent = getContent("home").clothesline;

// LOCKED by owner on 2026-12-01. Do not change without written approval.
export const CLOTHESLINE_CONFIG: ClotheslineConfig = Object.freeze({
  background: "sage-100",
  sectionPaddingPx: 80,
  lineText: clotheslineContent.lineText,
  lineSizeDesktop: 26,
  lineSizePhone: 18,
  swayDeg: 4,
  swaySpeedSec: 3.6,
  dropInOn: true,
  item1Label: clotheslineContent.item1Label,
  item1Shape: "t-shirt",
  item1Fill: "blush-100",
  item1Outline: "blush-700",
  item2Label: clotheslineContent.item2Label,
  item2Shape: "dress",
  item2Fill: "caramel-100",
  item2Outline: "caramel-700",
  item3Label: clotheslineContent.item3Label,
  item3Shape: "romper",
  item3Fill: "cream-50",
  item3Outline: "sage-700",
  item4Label: clotheslineContent.item4Label,
  item4Shape: "shirt",
  item4Fill: "sage-100",
  item4Outline: "sage-700",
});

export const DEFAULT_CLOTHESLINE_CONFIG = CLOTHESLINE_CONFIG;

function clampInt(
  val: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  if (typeof val !== "number" || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function clampFloat(
  val: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  if (typeof val !== "number" || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val * 10) / 10));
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

const ALLOWED_BGS: readonly ClotheslineBg[] = [
  "sage-100",
  "cream-50",
  "blush-100",
  "caramel-100",
  "sand-100",
];

const ALLOWED_SHAPES: readonly ClotheslineShape[] = [
  "t-shirt",
  "dress",
  "romper",
  "shirt",
  "frock",
  "jhabla",
];

const ALLOWED_FILLS: readonly ClotheslineFill[] = [
  "blush-100",
  "caramel-100",
  "cream-50",
  "sage-100",
  "sand-100",
];

const ALLOWED_OUTLINES: readonly ClotheslineOutline[] = [
  "blush-700",
  "caramel-700",
  "sage-700",
  "cocoa-900",
  "cocoa-500",
];

export function validateClotheslineConfig(raw: unknown): ClotheslineConfig {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return DEFAULT_CLOTHESLINE_CONFIG;
  }
  const obj = raw as Record<string, unknown>;
  const def = DEFAULT_CLOTHESLINE_CONFIG;

  return {
    background: pickChoice(obj.background, ALLOWED_BGS, def.background),
    sectionPaddingPx: clampInt(
      obj.sectionPaddingPx,
      40,
      120,
      def.sectionPaddingPx
    ),
    lineText: clampText(obj.lineText, def.lineText, 100),
    lineSizeDesktop: clampInt(
      obj.lineSizeDesktop,
      18,
      32,
      def.lineSizeDesktop
    ),
    lineSizePhone: clampInt(obj.lineSizePhone, 16, 24, def.lineSizePhone),
    swayDeg: clampInt(obj.swayDeg, 0, 8, def.swayDeg),
    swaySpeedSec: clampFloat(obj.swaySpeedSec, 2, 6, def.swaySpeedSec),
    dropInOn: pickBool(obj.dropInOn, def.dropInOn),
    item1Label: clampText(obj.item1Label, def.item1Label, 24),
    item1Shape: pickChoice(obj.item1Shape, ALLOWED_SHAPES, def.item1Shape),
    item1Fill: pickChoice(obj.item1Fill, ALLOWED_FILLS, def.item1Fill),
    item1Outline: pickChoice(
      obj.item1Outline,
      ALLOWED_OUTLINES,
      def.item1Outline
    ),
    item2Label: clampText(obj.item2Label, def.item2Label, 24),
    item2Shape: pickChoice(obj.item2Shape, ALLOWED_SHAPES, def.item2Shape),
    item2Fill: pickChoice(obj.item2Fill, ALLOWED_FILLS, def.item2Fill),
    item2Outline: pickChoice(
      obj.item2Outline,
      ALLOWED_OUTLINES,
      def.item2Outline
    ),
    item3Label: clampText(obj.item3Label, def.item3Label, 24),
    item3Shape: pickChoice(obj.item3Shape, ALLOWED_SHAPES, def.item3Shape),
    item3Fill: pickChoice(obj.item3Fill, ALLOWED_FILLS, def.item3Fill),
    item3Outline: pickChoice(
      obj.item3Outline,
      ALLOWED_OUTLINES,
      def.item3Outline
    ),
    item4Label: clampText(obj.item4Label, def.item4Label, 24),
    item4Shape: pickChoice(obj.item4Shape, ALLOWED_SHAPES, def.item4Shape),
    item4Fill: pickChoice(obj.item4Fill, ALLOWED_FILLS, def.item4Fill),
    item4Outline: pickChoice(
      obj.item4Outline,
      ALLOWED_OUTLINES,
      def.item4Outline
    ),
  };
}
