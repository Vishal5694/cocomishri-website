// Approximate WHO median heights (cm), rounded. Drawing only — NOT a size rule.
export const HEIGHT_SCALE_MAX_CM = 162; // top of the door

export const APPROX_HEIGHT_BY_SIZE: Record<string, number> = {
  "Preemie": 45,
  "0–3M": 55,
  "3–6M": 64,
  "6–9M": 69,
  "9–12M": 73,
  "1–2Y": 81,
  "2–3Y": 91,
  "3–4Y": 99,
  "4–5Y": 106,
  "5–6Y": 112,
  "6–7Y": 119,
  "7–8Y": 124,
  "8–10Y": 132,
  "10–12Y": 143,
};

export type KidPose = "baby" | "toddler" | "big";

export function poseForHeight(cm: number): KidPose {
  if (cm < 75) return "baby";
  if (cm <= 110) return "toddler";
  return "big";
}

export function getApproxHeightCm(sizeLabel: string): number {
  const cm = APPROX_HEIGHT_BY_SIZE[sizeLabel];
  if (cm === undefined) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        `[height-guide] Missing approximate height for size label "${sizeLabel}".`,
      );
    }
    return 81;
  }
  return cm;
}
