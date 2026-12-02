"use client";

import * as React from "react";
import { SIZE_CHART } from "@/lib/size-chart";
import {
  predictSize,
  toCm,
  toMonths,
  type SizeFinderResult,
} from "@/lib/size-finder";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

interface FormErrors {
  age?: string;
  height?: string;
  weight?: string;
  chest?: string;
  waist?: string;
}

const HOW_TO_MEASURE_TIPS = [
  {
    title: "Height",
    detail: "No shoes, back against a wall, mark the top of the head.",
  },
  {
    title: "Weight",
    detail:
      "On a home scale; for babies, weigh yourself with and without baby.",
  },
  {
    title: "Chest",
    detail: "Around the fullest part, under the arms, tape snug not tight.",
  },
  {
    title: "Waist",
    detail:
      "Around the natural waist, or just above the belly button for babies.",
  },
] as const;

export function SizeFinderClient() {
  const [age, setAge] = React.useState("");
  const [ageUnit, setAgeUnit] = React.useState<"months" | "years">("years");
  const [lengthUnit, setLengthUnit] = React.useState<"cm" | "in">("cm");
  const [height, setHeight] = React.useState("");
  const [weight, setWeight] = React.useState("");
  const [chest, setChest] = React.useState("");
  const [waist, setWaist] = React.useState("");
  const [errors, setErrors] = React.useState<FormErrors>({});

  const [submitted, setSubmitted] = React.useState(false);
  const [result, setResult] = React.useState<SizeFinderResult | null>(null);

  const convertLengthValue = (
    raw: string,
    from: "cm" | "in",
    to: "cm" | "in"
  ): string => {
    if (!raw.trim()) return raw;
    const num = Number(raw);
    if (Number.isNaN(num)) return raw;
    const converted = from === "cm" && to === "in" ? num / 2.54 : num * 2.54;
    return String(Math.round(converted * 10) / 10);
  };

  const handleLengthUnitChange = (nextUnit: "cm" | "in") => {
    if (nextUnit === lengthUnit) return;
    setHeight((prev) => convertLengthValue(prev, lengthUnit, nextUnit));
    setChest((prev) => convertLengthValue(prev, lengthUnit, nextUnit));
    setWaist((prev) => convertLengthValue(prev, lengthUnit, nextUnit));
    setLengthUnit(nextUnit);
    setSubmitted(false);
    setResult(null);
    setErrors((prev) => ({
      ...prev,
      height: undefined,
      chest: undefined,
      waist: undefined,
    }));
  };

  const validateAndPredict = (e: React.FormEvent) => {
    e.preventDefault();
    const next: FormErrors = {};

    const ageNum = Number(age);
    if (!age.trim() || Number.isNaN(ageNum) || ageNum < 0) {
      next.age = "Please enter your child's age.";
    } else {
      const months = toMonths(ageNum, ageUnit);
      if (months < 0 || months > 144) {
        next.age = "Age should be between 0 and 12 years.";
      }
    }

    const heightNum = Number(height);
    if (!height.trim() || Number.isNaN(heightNum) || heightNum <= 0) {
      next.height = "Please enter height.";
    } else {
      const heightCm = toCm(heightNum, lengthUnit);
      if (heightCm < 40 || heightCm > 160) {
        next.height =
          lengthUnit === "cm"
            ? "Height should be between 40 and 160 cm."
            : "Height should be between 15.8 and 63 in.";
      }
    }

    const weightNum = Number(weight);
    if (!weight.trim() || Number.isNaN(weightNum) || weightNum <= 0) {
      next.weight = "Please enter weight in kg.";
    } else if (weightNum < 2 || weightNum > 45) {
      next.weight = "Weight should be between 2 and 45 kg.";
    }

    let chestNum: number | undefined;
    if (chest.trim()) {
      chestNum = Number(chest);
      if (Number.isNaN(chestNum) || chestNum <= 0) {
        next.chest = "Please enter a valid chest measurement.";
      } else {
        const chestCm = toCm(chestNum, lengthUnit);
        if (chestCm < 30 || chestCm > 80) {
          next.chest =
            lengthUnit === "cm"
              ? "Chest should be between 30 and 80 cm."
              : "Chest should be between 11.8 and 31.5 in.";
        }
      }
    }

    let waistNum: number | undefined;
    if (waist.trim()) {
      waistNum = Number(waist);
      if (Number.isNaN(waistNum) || waistNum <= 0) {
        next.waist = "Please enter a valid waist measurement.";
      } else {
        const waistCm = toCm(waistNum, lengthUnit);
        if (waistCm < 30 || waistCm > 75) {
          next.waist =
            lengthUnit === "cm"
              ? "Waist should be between 30 and 75 cm."
              : "Waist should be between 11.8 and 29.5 in.";
        }
      }
    }

    setErrors(next);
    if (Object.keys(next).length > 0) {
      setSubmitted(false);
      setResult(null);
      return;
    }

    setSubmitted(true);
    if (SIZE_CHART.ready && SIZE_CHART.sizes.length > 0) {
      const prediction = predictSize(
        {
          age: ageNum,
          ageUnit,
          height: heightNum,
          weightKg: weightNum,
          chest: chestNum,
          waist: waistNum,
          lengthUnit,
        },
        SIZE_CHART.sizes
      );
      setResult(prediction);
    } else {
      setResult(null);
    }
  };

  const buildWhatsAppUrl = () => {
    const lines = [
      "Hi Cocomishri, could you help me find the right size?",
      `Age: ${age.trim()} ${ageUnit}`,
      `Height: ${height.trim()} ${lengthUnit}`,
      `Weight: ${weight.trim()} kg`,
      chest.trim() ? `Chest: ${chest.trim()} ${lengthUnit}` : null,
      waist.trim() ? `Waist: ${waist.trim()} ${lengthUnit}` : null,
    ].filter(Boolean);
    return `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
  };

  return (
    <div className="w-full bg-cream-50 text-cocoa-900">
      {/* Hero */}
      <section className="px-5 sm:px-8 pt-12 pb-10 md:pt-16 md:pb-12 text-center max-w-3xl mx-auto">
        <p className="font-body font-semibold text-[12px] tracking-[0.2em] uppercase text-cocoa-700">
          SIZE FINDER
        </p>
        <h1 className="mt-3 font-heading [font-variation-settings:'SOFT'_75] font-medium text-[32px] md:text-[44px] leading-[1.1] text-cocoa-900">
          Find their perfect size
        </h1>
        <p className="mt-4 font-body text-[16px] leading-[1.6] text-cocoa-700 max-w-xl mx-auto">
          Answer a few questions and we&apos;ll suggest the right size for your
          little one.
        </p>
      </section>

      {/* Form + Result */}
      <section
        aria-label="Size finder form"
        className="px-5 sm:px-8 pb-12 md:pb-16 max-w-[640px] mx-auto"
      >
        <div className="bg-sand-100 rounded-[20px] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <h2 className="font-heading [font-variation-settings:'SOFT'_75] font-medium text-[22px] text-cocoa-900">
              Your child&apos;s measurements
            </h2>

            {/* Length unit toggle (cm / in) */}
            <div
              role="group"
              aria-label="Length unit"
              className="inline-flex rounded-pill bg-cream-50 border border-sand-300 p-0.5"
            >
              {(["cm", "in"] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => handleLengthUnitChange(u)}
                  aria-pressed={lengthUnit === u}
                  className={cn(
                    "min-h-[36px] px-3.5 rounded-pill font-body font-bold text-[12px] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
                    lengthUnit === u
                      ? "bg-cocoa-900 text-cream-50"
                      : "text-cocoa-700 hover:text-cocoa-900"
                  )}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={validateAndPredict} noValidate className="space-y-5">
            {/* Age + months/years toggle */}
            <div>
              <label
                htmlFor="sf-age"
                className="block font-body font-semibold text-[14px] text-cocoa-900 mb-1.5"
              >
                Age *
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="sf-age"
                  type="number"
                  step="any"
                  min={0}
                  value={age}
                  onChange={(e) => {
                    setAge(e.target.value);
                    if (errors.age)
                      setErrors((prev) => ({ ...prev, age: undefined }));
                  }}
                  aria-invalid={Boolean(errors.age)}
                  aria-describedby={errors.age ? "sf-age-err" : undefined}
                  className="flex-1 min-w-0 min-h-[44px] rounded-[12px] bg-cream-50 border border-sand-300 px-4 font-body text-[14px] text-cocoa-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900"
                />
                <div
                  role="group"
                  aria-label="Age unit"
                  className="inline-flex rounded-[12px] bg-cream-50 border border-sand-300 p-1 shrink-0"
                >
                  {(["months", "years"] as const).map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => setAgeUnit(unit)}
                      aria-pressed={ageUnit === unit}
                      className={cn(
                        "min-h-[34px] px-3 rounded-[8px] font-body font-semibold text-[13px] capitalize transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
                        ageUnit === unit
                          ? "bg-cocoa-900 text-cream-50"
                          : "text-cocoa-700 hover:text-cocoa-900"
                      )}
                    >
                      {unit}
                    </button>
                  ))}
                </div>
              </div>
              {errors.age && (
                <p
                  id="sf-age-err"
                  className="mt-1 font-body text-[12px] text-blush-700"
                >
                  {errors.age}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Height */}
              <div>
                <label
                  htmlFor="sf-height"
                  className="block font-body font-semibold text-[14px] text-cocoa-900 mb-1.5"
                >
                  Height ({lengthUnit}) *
                </label>
                <input
                  id="sf-height"
                  type="number"
                  step="any"
                  value={height}
                  onChange={(e) => {
                    setHeight(e.target.value);
                    if (errors.height)
                      setErrors((prev) => ({ ...prev, height: undefined }));
                  }}
                  aria-invalid={Boolean(errors.height)}
                  aria-describedby={errors.height ? "sf-height-err" : undefined}
                  className="w-full min-h-[44px] rounded-[12px] bg-cream-50 border border-sand-300 px-4 font-body text-[14px] text-cocoa-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900"
                />
                {errors.height && (
                  <p
                    id="sf-height-err"
                    className="mt-1 font-body text-[12px] text-blush-700"
                  >
                    {errors.height}
                  </p>
                )}
              </div>

              {/* Weight */}
              <div>
                <label
                  htmlFor="sf-weight"
                  className="block font-body font-semibold text-[14px] text-cocoa-900 mb-1.5"
                >
                  Weight (kg) *
                </label>
                <input
                  id="sf-weight"
                  type="number"
                  step="any"
                  value={weight}
                  onChange={(e) => {
                    setWeight(e.target.value);
                    if (errors.weight)
                      setErrors((prev) => ({ ...prev, weight: undefined }));
                  }}
                  aria-invalid={Boolean(errors.weight)}
                  aria-describedby={errors.weight ? "sf-weight-err" : undefined}
                  className="w-full min-h-[44px] rounded-[12px] bg-cream-50 border border-sand-300 px-4 font-body text-[14px] text-cocoa-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900"
                />
                {errors.weight && (
                  <p
                    id="sf-weight-err"
                    className="mt-1 font-body text-[12px] text-blush-700"
                  >
                    {errors.weight}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Chest (optional) */}
              <div>
                <label
                  htmlFor="sf-chest"
                  className="block font-body font-semibold text-[14px] text-cocoa-900 mb-1.5"
                >
                  Chest ({lengthUnit}, optional)
                </label>
                <input
                  id="sf-chest"
                  type="number"
                  step="any"
                  value={chest}
                  onChange={(e) => {
                    setChest(e.target.value);
                    if (errors.chest)
                      setErrors((prev) => ({ ...prev, chest: undefined }));
                  }}
                  aria-invalid={Boolean(errors.chest)}
                  aria-describedby={errors.chest ? "sf-chest-err" : undefined}
                  className="w-full min-h-[44px] rounded-[12px] bg-cream-50 border border-sand-300 px-4 font-body text-[14px] text-cocoa-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900"
                />
                {errors.chest && (
                  <p
                    id="sf-chest-err"
                    className="mt-1 font-body text-[12px] text-blush-700"
                  >
                    {errors.chest}
                  </p>
                )}
              </div>

              {/* Waist (optional) */}
              <div>
                <label
                  htmlFor="sf-waist"
                  className="block font-body font-semibold text-[14px] text-cocoa-900 mb-1.5"
                >
                  Waist ({lengthUnit}, optional)
                </label>
                <input
                  id="sf-waist"
                  type="number"
                  step="any"
                  value={waist}
                  onChange={(e) => {
                    setWaist(e.target.value);
                    if (errors.waist)
                      setErrors((prev) => ({ ...prev, waist: undefined }));
                  }}
                  aria-invalid={Boolean(errors.waist)}
                  aria-describedby={errors.waist ? "sf-waist-err" : undefined}
                  className="w-full min-h-[44px] rounded-[12px] bg-cream-50 border border-sand-300 px-4 font-body text-[14px] text-cocoa-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900"
                />
                {errors.waist && (
                  <p
                    id="sf-waist-err"
                    className="mt-1 font-body text-[12px] text-blush-700"
                  >
                    {errors.waist}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="min-h-[44px] px-7 py-3 rounded-pill bg-cocoa-900 text-cream-50 font-body font-bold text-[12px] uppercase tracking-[0.14em] hover:bg-cocoa-700 transition-colors focus-visible:outline-2 focus-visible:outline-cocoa-900 focus-visible:outline-offset-2"
            >
              FIND MY SIZE
            </button>
          </form>

          {/* Result Card */}
          <div aria-live="polite" className="mt-6">
            {submitted && !SIZE_CHART.ready && (
              <div className="bg-cream-50 border border-sand-300 rounded-[16px] p-5 space-y-4">
                <p className="font-body text-[14px] leading-[1.6] text-cocoa-900">
                  Our size chart is being finalised. Send us these measurements
                  on WhatsApp and we&apos;ll tell you the exact size.
                </p>
                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-6 py-3 rounded-pill bg-cocoa-900 text-cream-50 font-body font-bold text-[12px] uppercase tracking-[0.14em] inline-flex items-center justify-center hover:bg-cocoa-700 transition-colors focus-visible:outline-2 focus-visible:outline-cocoa-900 focus-visible:outline-offset-2"
                >
                  SEND MY MEASUREMENTS
                </a>
              </div>
            )}

            {submitted && SIZE_CHART.ready && result && (
              <div className="bg-cream-50 border border-sand-300 rounded-[16px] p-5 space-y-3">
                <p className="font-body font-bold text-[12px] uppercase tracking-[0.16em] text-cocoa-700">
                  Suggested size ({result.confidence} confidence)
                </p>
                <p className="font-heading [font-variation-settings:'SOFT'_75] font-medium text-[28px] text-cocoa-900">
                  {result.size}
                  {result.altSize ? ` (or ${result.altSize})` : ""}
                </p>
                <ul className="space-y-1 font-body text-[14px] text-cocoa-700 list-disc pl-5">
                  {result.reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How to measure */}
      <section
        id="how-to-measure"
        aria-labelledby="how-to-measure-heading"
        className="px-5 sm:px-8 pb-12 md:pb-16 max-w-4xl mx-auto"
      >
        <h2
          id="how-to-measure-heading"
          className="font-heading [font-variation-settings:'SOFT'_75] font-medium text-[26px] md:text-[32px] text-cocoa-900 text-center"
        >
          How to measure
        </h2>
        <p className="mt-2 font-body text-[14px] text-cocoa-700 text-center">
          Measure over a thin layer of clothing.
        </p>

        <ol className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {HOW_TO_MEASURE_TIPS.map((tip, idx) => (
            <li
              key={tip.title}
              className="bg-sand-100 rounded-[18px] p-6"
            >
              <span className="font-heading [font-variation-settings:'SOFT'_75] font-semibold text-[20px] text-blush-700">
                {idx + 1}. {tip.title}
              </span>
              <p className="mt-2 font-body text-[14px] leading-[1.6] text-cocoa-700">
                {tip.detail}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Footer CTA */}
      <section className="px-5 sm:px-8 pb-16 text-center">
        <a
          href={`https://wa.me/${siteConfig.whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] inline-flex items-center justify-center font-body font-bold text-[14px] text-cocoa-900 underline underline-offset-4 hover:text-blush-700 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
        >
          Still unsure? Chat with us →
        </a>
      </section>
    </div>
  );
}
