export interface GoodNewsConfig {
  focusX: number;
  focusY: number;
  fadeStartPct: number;
  titleSizeDesktop: number;
  stripHeightDesktop: number;
  animationOn: boolean;
}

// LOCKED by owner on 2026-12-01. Do not change without written approval.
export const GOOD_NEWS_CONFIG: GoodNewsConfig = Object.freeze({
  focusX: 50,
  focusY: 40,
  fadeStartPct: 30,
  titleSizeDesktop: 42,
  stripHeightDesktop: 400,
  animationOn: true,
});

export const DEFAULT_GOOD_NEWS_CONFIG = GOOD_NEWS_CONFIG;

function clampInt(
  val: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  if (typeof val !== "number" || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function pickBool(val: unknown, fallback: boolean): boolean {
  return typeof val === "boolean" ? val : fallback;
}

export function validateGoodNewsConfig(raw: unknown): GoodNewsConfig {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return DEFAULT_GOOD_NEWS_CONFIG;
  }
  const obj = raw as Record<string, unknown>;
  const def = DEFAULT_GOOD_NEWS_CONFIG;

  return {
    focusX: clampInt(obj.focusX, 0, 100, def.focusX),
    focusY: clampInt(obj.focusY, 0, 100, def.focusY),
    fadeStartPct: clampInt(obj.fadeStartPct, 20, 50, def.fadeStartPct),
    titleSizeDesktop: clampInt(
      obj.titleSizeDesktop,
      32,
      48,
      def.titleSizeDesktop
    ),
    stripHeightDesktop: clampInt(
      obj.stripHeightDesktop,
      360,
      460,
      def.stripHeightDesktop
    ),
    animationOn: pickBool(obj.animationOn, def.animationOn),
  };
}
