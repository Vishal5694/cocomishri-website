export type GoodNewsBg =
  | "caramel-100"
  | "blush-100"
  | "sand-100"
  | "cream-50";

export type GoodNewsPhotoSide = "left" | "right";

export interface GoodNewsConfig {
  background: GoodNewsBg;
  photoSide: GoodNewsPhotoSide;
  titleSizeDesktop: number;
  showBodyOnPhone: boolean;
  animationOn: boolean;
}

export const DEFAULT_GOOD_NEWS_CONFIG: GoodNewsConfig = {
  background: "caramel-100",
  photoSide: "left",
  titleSizeDesktop: 40,
  showBodyOnPhone: false,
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

const ALLOWED_BGS: readonly GoodNewsBg[] = [
  "caramel-100",
  "blush-100",
  "sand-100",
  "cream-50",
];

const ALLOWED_SIDES: readonly GoodNewsPhotoSide[] = ["left", "right"];

export function validateGoodNewsConfig(raw: unknown): GoodNewsConfig {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return DEFAULT_GOOD_NEWS_CONFIG;
  }
  const obj = raw as Record<string, unknown>;
  const def = DEFAULT_GOOD_NEWS_CONFIG;

  return {
    background: pickChoice(obj.background, ALLOWED_BGS, def.background),
    photoSide: pickChoice(obj.photoSide, ALLOWED_SIDES, def.photoSide),
    titleSizeDesktop: clampInt(
      obj.titleSizeDesktop,
      32,
      48,
      def.titleSizeDesktop
    ),
    showBodyOnPhone: pickBool(obj.showBodyOnPhone, def.showBodyOnPhone),
    animationOn: pickBool(obj.animationOn, def.animationOn),
  };
}
