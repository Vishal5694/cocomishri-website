import type { ImageKey } from "@/lib/images";

export type DepartmentBg =
  | "caramel-100"
  | "blush-100"
  | "sage-100"
  | "sand-100"
  | "cream-50";

export type DepartmentPhotoSide = "left" | "right";

export interface DepartmentSectionConfig {
  id: string;
  label: string;
  ageLabel: string;
  title: string;
  line: string;
  buttonText: string;
  href: string;
  imageKey: ImageKey;
  phoneImageKey: ImageKey;
  focusX: number;
  focusY: number;
  phoneFocusX: number;
  phoneFocusY: number;
  videoSrc: string;
  photoSide: DepartmentPhotoSide;
  background: DepartmentBg;
  labelColor?: string;
  titleSizeDesktop: number;
  titleSizeMobile: number;
  sectionHeightDesktop: number;
  animationOn: boolean;
}

export const DEPT_BG_TOKENS: Record<
  DepartmentBg,
  { bgHex: string; labelHex: string }
> = {
  "caramel-100": { bgHex: "#F7E8D8", labelHex: "#94521F" },
  "blush-100": { bgHex: "#F8E6DF", labelHex: "#9A4F45" },
  "sage-100": { bgHex: "#EEF0DF", labelHex: "#56633A" },
  "sand-100": { bgHex: "#F4EADD", labelHex: "#6B4A35" },
  "cream-50": { bgHex: "#FCF8F2", labelHex: "#6B4A35" },
};

export const DEFAULT_BABY_TODDLER_CONFIG: DepartmentSectionConfig = {
  id: "baby-toddler",
  label: "Baby + Toddler",
  ageLabel: "",
  title: "Soft enough for their very first days",
  line: "Smooth, breathable and gentle on delicate skin, so little ones can crawl, nap and explore freely.",
  buttonText: "Shop Baby + Toddler",
  href: "/collections/baby-toddler",
  imageKey: "dept-baby-toddler",
  phoneImageKey: "dept-baby-toddler-phone",
  focusX: 30,
  focusY: 55,
  phoneFocusX: 30,
  phoneFocusY: 50,
  videoSrc: "",
  photoSide: "left",
  background: "blush-100",
  titleSizeDesktop: 44,
  titleSizeMobile: 30,
  sectionHeightDesktop: 86,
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
  "dept-baby-toddler",
  "dept-baby-toddler-phone",
  "hero-baby-toddler",
  "hero-girls",
  "hero-boys",
  "hero-gifting",
  "hero-everyday",
  "occasion-naming-ceremony",
  "occasion-first-birthday",
  "occasion-festive",
  "occasion-everyday-comfort",
  "gifting",
  "story",
  "why-cocomishri",
];

const ALLOWED_HREFS = [
  "/collections/baby-toddler",
  "/collections/baby-new-in",
  "/collections/girls",
  "/collections/boys",
  "/collections/everyday-comfort",
  "/collections/naming-ceremony",
  "/collections/first-birthday",
  "/collections/festive",
  "/gifting",
  "/shop",
  "/our-story",
] as const;

export function validateDepartmentSectionConfig(
  raw: unknown,
  defaults: DepartmentSectionConfig = DEFAULT_BABY_TODDLER_CONFIG
): DepartmentSectionConfig {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return defaults;
  }
  const obj = raw as Record<string, unknown>;

  return {
    id: defaults.id,
    label: clampText(obj.label, defaults.label, 30),
    ageLabel: clampText(obj.ageLabel, defaults.ageLabel, 20),
    title: clampText(obj.title, defaults.title, 70),
    line: clampText(obj.line, defaults.line, 160),
    buttonText: clampText(obj.buttonText, defaults.buttonText, 30),
    href: pickChoice(obj.href, ALLOWED_HREFS, defaults.href as (typeof ALLOWED_HREFS)[number]),
    imageKey: pickChoice(obj.imageKey, ALLOWED_IMAGE_KEYS, defaults.imageKey),
    phoneImageKey: pickChoice(
      obj.phoneImageKey,
      ALLOWED_IMAGE_KEYS,
      defaults.phoneImageKey
    ),
    focusX: clampInt(obj.focusX, 0, 100, defaults.focusX),
    focusY: clampInt(obj.focusY, 0, 100, defaults.focusY),
    phoneFocusX: clampInt(obj.phoneFocusX, 0, 100, defaults.phoneFocusX),
    phoneFocusY: clampInt(obj.phoneFocusY, 0, 100, defaults.phoneFocusY),
    videoSrc: clampText(obj.videoSrc, defaults.videoSrc, 200),
    photoSide: pickChoice(
      obj.photoSide,
      ["left", "right"] as const,
      defaults.photoSide
    ),
    background: pickChoice(
      obj.background,
      ["caramel-100", "blush-100", "sage-100", "sand-100", "cream-50"] as const,
      defaults.background
    ),
    titleSizeDesktop: clampInt(
      obj.titleSizeDesktop,
      32,
      56,
      defaults.titleSizeDesktop
    ),
    titleSizeMobile: clampInt(
      obj.titleSizeMobile,
      24,
      40,
      defaults.titleSizeMobile
    ),
    sectionHeightDesktop: clampInt(
      obj.sectionHeightDesktop,
      60,
      100,
      defaults.sectionHeightDesktop
    ),
    animationOn: pickBool(obj.animationOn, defaults.animationOn),
  };
}
