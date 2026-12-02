import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { predictSize } from "../src/lib/size-finder.ts";

// FAKE test-only chart (not used in production)
const FAKE_TEST_CHART = [
  {
    label: "0–6M",
    ageMonths: [0, 6],
    heightCm: [56, 68],
    weightKg: [4, 8],
    chestCm: [40, 46],
    waistCm: [38, 44],
  },
  {
    label: "6–12M",
    ageMonths: [6, 12],
    heightCm: [70, 78],
    weightKg: [8, 10],
    chestCm: [46, 49],
    waistCm: [44, 47],
  },
  {
    label: "1–2Y",
    ageMonths: [12, 24],
    heightCm: [80, 90],
    weightKg: [10, 13],
    chestCm: [49, 52],
    waistCm: [47, 50],
  },
  {
    label: "2–3Y",
    ageMonths: [24, 36],
    heightCm: [91, 98],
    weightKg: [13, 15],
    chestCm: [52, 55],
    waistCm: [50, 52],
  },
  {
    label: "3–4Y",
    ageMonths: [36, 48],
    heightCm: [99, 106],
    weightKg: [15, 18],
    chestCm: [55, 58],
    waistCm: [52, 54],
  },
];

describe("predictSize", () => {
  it("returns exact fit with High confidence", () => {
    const res = predictSize(
      {
        age: 30,
        ageUnit: "months",
        height: 94,
        weightKg: 14,
        chest: 53,
        waist: 51,
        lengthUnit: "cm",
      },
      FAKE_TEST_CHART
    );
    assert.ok(res);
    assert.equal(res.size, "2–3Y");
    assert.equal(res.altSize, undefined);
    assert.equal(res.confidence, "High");
  });

  it("handles height between sizes by choosing larger and setting altSize", () => {
    const res = predictSize(
      {
        age: 13,
        ageUnit: "months",
        height: 79,
        weightKg: 10,
        lengthUnit: "cm",
      },
      FAKE_TEST_CHART
    );
    assert.ok(res);
    assert.equal(res.size, "1–2Y");
    assert.equal(res.altSize, "6–12M");
    assert.equal(res.confidence, "Medium");
  });

  it("sizes up once for weight above row max", () => {
    const res = predictSize(
      {
        age: 2,
        ageUnit: "years",
        height: 86,
        weightKg: 14.5,
        lengthUnit: "cm",
      },
      FAKE_TEST_CHART
    );
    assert.ok(res);
    assert.equal(res.size, "2–3Y");
    assert.equal(res.confidence, "Medium");
    assert.ok(res.reasons.some((r) => r.includes("Weight")));
  });

  it("sizes up for chest above row max", () => {
    const res = predictSize(
      {
        age: 2.5,
        ageUnit: "years",
        height: 92,
        weightKg: 14,
        chest: 56,
        lengthUnit: "cm",
      },
      FAKE_TEST_CHART
    );
    assert.ok(res);
    assert.equal(res.size, "3–4Y");
    assert.equal(res.confidence, "Medium");
    assert.ok(res.reasons.some((r) => r.includes("Chest 56 cm")));
  });

  it("flags age mismatch when age row differs by 2 or more rows", () => {
    const res = predictSize(
      {
        age: 4,
        ageUnit: "years",
        height: 74,
        weightKg: 9,
        lengthUnit: "cm",
      },
      FAKE_TEST_CHART
    );
    assert.ok(res);
    assert.equal(res.size, "6–12M");
    assert.equal(res.confidence, "Low");
    assert.ok(res.reasons.includes("Please re-check the measurements"));
  });

  it("converts inches and years accurately", () => {
    const res = predictSize(
      {
        age: 2.5,
        ageUnit: "years",
        height: 37,
        weightKg: 14,
        lengthUnit: "in",
      },
      FAKE_TEST_CHART
    );
    assert.ok(res);
    assert.equal(res.size, "2–3Y");
    assert.equal(res.confidence, "High");
  });

  it("handles height smaller than smallest row with Low confidence", () => {
    const res = predictSize(
      {
        age: 1,
        ageUnit: "months",
        height: 50,
        weightKg: 3.5,
        lengthUnit: "cm",
      },
      FAKE_TEST_CHART
    );
    assert.ok(res);
    assert.equal(res.size, "0–6M");
    assert.equal(res.confidence, "Low");
    assert.ok(
      res.reasons.includes(
        "Smaller than our smallest size — chat with us for the best fit"
      )
    );
  });

  it("handles height taller than largest row with Low confidence", () => {
    const res = predictSize(
      {
        age: 4,
        ageUnit: "years",
        height: 112,
        weightKg: 17,
        lengthUnit: "cm",
      },
      FAKE_TEST_CHART
    );
    assert.ok(res);
    assert.equal(res.size, "3–4Y");
    assert.equal(res.confidence, "Low");
    assert.ok(
      res.reasons.includes("Taller than our largest size — chat with us")
    );
  });

  it("flags snug fit at largest row when weight/chest/waist exceed max", () => {
    const res = predictSize(
      {
        age: 3.5,
        ageUnit: "years",
        height: 102,
        weightKg: 20,
        chest: 60,
        lengthUnit: "cm",
      },
      FAKE_TEST_CHART
    );
    assert.ok(res);
    assert.equal(res.size, "3–4Y");
    assert.equal(res.confidence, "Low");
    assert.ok(res.reasons.includes("This may feel snug — chat with us"));
  });
});
