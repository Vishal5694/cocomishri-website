import type { SizeRow } from "./size-chart";

export interface SizeFinderInput {
  age: number;
  ageUnit: "months" | "years";
  height: number;
  weightKg: number;
  chest?: number;
  waist?: number;
  lengthUnit: "cm" | "in";
}

export type ConfidenceLevel = "High" | "Medium" | "Low";

export interface SizeFinderResult {
  size: string;
  altSize?: string;
  confidence: ConfidenceLevel;
  reasons: string[];
}

export function toCm(value: number, unit: "cm" | "in"): number {
  const cm = unit === "in" ? value * 2.54 : value;
  return Math.round(cm * 10) / 10;
}

export function toMonths(age: number, unit: "months" | "years"): number {
  return unit === "years" ? Math.round(age * 12 * 10) / 10 : age;
}

function findAgeRowIndex(ageMonths: number, sizes: readonly SizeRow[]): number {
  const exact = sizes.findIndex(
    (row) => ageMonths >= row.ageMonths[0] && ageMonths <= row.ageMonths[1]
  );
  if (exact !== -1) return exact;
  if (ageMonths < sizes[0].ageMonths[0]) return 0;
  if (ageMonths > sizes[sizes.length - 1].ageMonths[1]) {
    return sizes.length - 1;
  }
  for (let i = 0; i < sizes.length - 1; i++) {
    if (
      ageMonths > sizes[i].ageMonths[1] &&
      ageMonths < sizes[i + 1].ageMonths[0]
    ) {
      return i + 1;
    }
  }
  return -1;
}

export function predictSize(
  input: SizeFinderInput,
  sizes: readonly SizeRow[]
): SizeFinderResult | null {
  if (sizes.length === 0) return null;

  const heightCm = toCm(input.height, input.lengthUnit);
  const chestCm =
    input.chest !== undefined ? toCm(input.chest, input.lengthUnit) : undefined;
  const waistCm =
    input.waist !== undefined ? toCm(input.waist, input.lengthUnit) : undefined;
  const ageMonths = toMonths(input.age, input.ageUnit);
  const weightKg = input.weightKg;

  const reasons: string[] = [];
  let rowIdx = -1;
  let betweenSizes = false;
  let outOfRange = false;
  let altSize: string | undefined;

  // 1. Base size from height
  const exactHeightIdx = sizes.findIndex(
    (row) => heightCm >= row.heightCm[0] && heightCm <= row.heightCm[1]
  );

  if (exactHeightIdx !== -1) {
    rowIdx = exactHeightIdx;
    reasons.push(`Height ${heightCm} cm fits ${sizes[rowIdx].label}`);
  } else if (heightCm < sizes[0].heightCm[0]) {
    rowIdx = 0;
    outOfRange = true;
    reasons.push(
      "Smaller than our smallest size — chat with us for the best fit"
    );
  } else if (heightCm > sizes[sizes.length - 1].heightCm[1]) {
    rowIdx = sizes.length - 1;
    outOfRange = true;
    reasons.push("Taller than our largest size — chat with us");
  } else {
    for (let i = 0; i < sizes.length - 1; i++) {
      if (
        heightCm > sizes[i].heightCm[1] &&
        heightCm < sizes[i + 1].heightCm[0]
      ) {
        rowIdx = i + 1;
        altSize = sizes[i].label;
        betweenSizes = true;
        reasons.push(
          `Height ${heightCm} cm sits between ${sizes[i].label} and ${sizes[i + 1].label}`
        );
        break;
      }
    }
  }

  // 2. Check weight, chest, waist — move up at most twice; never move down
  let moveUps = 0;
  for (let step = 0; step < 2; step++) {
    if (rowIdx >= sizes.length - 1) break;
    const current = sizes[rowIdx];

    const overWeight = weightKg > current.weightKg[1];
    const overChest =
      chestCm !== undefined &&
      current.chestCm !== undefined &&
      chestCm > current.chestCm[1];
    const overWaist =
      waistCm !== undefined &&
      current.waistCm !== undefined &&
      waistCm > current.waistCm[1];

    if (!overWeight && !overChest && !overWaist) break;

    if (overWeight) {
      reasons.push(
        `Weight ${weightKg} kg is above ${current.label}, so we sized up`
      );
    }
    if (overChest) {
      reasons.push(
        `Chest ${chestCm} cm is above ${current.label}, so we sized up`
      );
    }
    if (overWaist) {
      reasons.push(
        `Waist ${waistCm} cm is above ${current.label}, so we sized up`
      );
    }
    rowIdx += 1;
    moveUps += 1;
  }

  // Check if at the largest row and weight/chest/waist still exceed its max
  let snugAtLargest = false;
  if (rowIdx === sizes.length - 1) {
    const largest = sizes[rowIdx];
    const overWeight = weightKg > largest.weightKg[1];
    const overChest =
      chestCm !== undefined &&
      largest.chestCm !== undefined &&
      chestCm > largest.chestCm[1];
    const overWaist =
      waistCm !== undefined &&
      largest.waistCm !== undefined &&
      waistCm > largest.waistCm[1];
    if (overWeight || overChest || overWaist) {
      snugAtLargest = true;
      reasons.push("This may feel snug — chat with us");
    }
  }

  // 3. Age check
  const ageIdx = findAgeRowIndex(ageMonths, sizes);
  const ageMismatch = ageIdx !== -1 && Math.abs(ageIdx - rowIdx) >= 2;
  if (ageMismatch) {
    reasons.push("Please re-check the measurements");
  }

  // 4. Confidence
  let confidence: ConfidenceLevel = "High";
  if (outOfRange || snugAtLargest || ageMismatch || moveUps >= 2) {
    confidence = "Low";
  } else if (betweenSizes || moveUps === 1) {
    confidence = "Medium";
  }

  return {
    size: sizes[rowIdx].label,
    ...(altSize ? { altSize } : {}),
    confidence,
    reasons,
  };
}
