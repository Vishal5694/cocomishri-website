"use client";

import type * as React from "react";

export interface SkyBoxBounds {
  sectionWidth: number;
  sectionHeight: number;
  cardLeft: number;
  cardRight: number;
  cardTop: number;
  greetingTop: number;
}

export interface CloudSpec {
  id: number | string;
  leftPct: number;
  topPx: number;
  width: number;
  phoneWidth?: number;
  duration: number;
  delay: number;
  phoneHide?: boolean;
}

export interface PlacedCloud {
  id: number | string;
  leftPct: number;
  topPx: number;
  width: number;
  height: number;
  duration: number;
  delay: number;
}

const DRIFT_MARGIN = 18;
const CLEARANCE = 24;

/**
 * Places clouds inside the safe top strip (0-150px desktop, 0-70px phone)
 * using measured getBoundingClientRect bounds, ensuring >= 24px gap above
 * the greeting text and zero overlap with the dial card (+24px margin).
 */
export function placeClouds(
  specs: readonly CloudSpec[],
  bounds: SkyBoxBounds | null | undefined,
): PlacedCloud[] {
  if (!bounds || bounds.sectionWidth <= 0) {
    return [];
  }

  const isPhone = bounds.sectionWidth < 768;
  const maxStripBottom = isPhone ? 70 : 150;
  const maxCount = isPhone ? 2 : specs.length;

  const placed: PlacedCloud[] = [];

  for (const spec of specs) {
    if (placed.length >= maxCount) break;
    if (isPhone && spec.phoneHide) continue;

    const width = isPhone
      ? Math.min(100, spec.phoneWidth ?? spec.width)
      : spec.width;
    const height = Math.round(width * 0.4);

    const leftPx = (spec.leftPct / 100) * bounds.sectionWidth;
    const rightPx = leftPx + width;

    const overlapsCardX =
      rightPx + DRIFT_MARGIN > bounds.cardLeft - CLEARANCE &&
      leftPx - DRIFT_MARGIN < bounds.cardRight + CLEARANCE;

    // On desktop, keep the entire column above/around the card completely clear of clouds.
    if (!isPhone && overlapsCardX) {
      continue;
    }

    const maxBottom = Math.min(
      maxStripBottom,
      bounds.greetingTop - CLEARANCE,
      overlapsCardX ? bounds.cardTop - CLEARANCE : Infinity,
    );

    let topPx = spec.topPx;
    if (topPx + height > maxBottom) {
      topPx = maxBottom - height;
    }

    if (topPx < 0) {
      continue;
    }

    placed.push({
      id: spec.id,
      leftPct: spec.leftPct,
      topPx: Math.round(topPx),
      width,
      height,
      duration: spec.duration,
      delay: spec.delay,
    });
  }

  return placed;
}

interface CloudProps {
  width: number;
  color?: string;
  opacity?: number;
  shadow?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

// Single unified outline path (flat bottom + 3 round bumps) so translucent clouds never show inner seams
const CLOUD_PATH =
  "M 20 62 A 14 14 0 0 1 20 34 L 28.08 34 A 24 24 0 0 1 67.05 17.30 A 28 28 0 0 1 119.03 22.70 A 18 18 0 0 1 140.98 34.03 A 14 14 0 0 1 140 62 Z";

export function Cloud({
  width,
  color = "#FFFFFF",
  opacity = 1,
  shadow = false,
  className,
  style,
}: CloudProps) {
  const height = Math.round(width * 0.4);

  return (
    <svg
      viewBox="0 0 160 64"
      width={width}
      height={height}
      aria-hidden="true"
      className={className}
      style={{
        display: "block",
        color,
        opacity,
        filter: shadow
          ? "drop-shadow(0 8px 16px rgba(69, 33, 4, 0.06))"
          : undefined,
        ...style,
      }}
    >
      <path d={CLOUD_PATH} fill="currentColor" />
    </svg>
  );
}
