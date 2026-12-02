export type SizeRow = {
  label: string;
  ageMonths: [number, number];
  heightCm: [number, number];
  weightKg: [number, number];
  chestCm?: [number, number];
  waistCm?: [number, number];
};

// TODO: owner will provide the real chart. Do NOT invent numbers.
export const SIZE_CHART: { ready: boolean; sizes: SizeRow[] } = {
  ready: false,
  sizes: [],
};
