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
const CLEARANCE = 16;

/**
 * Places clouds inside the safe top strip (0-150px desktop, 0-70px phone),
 * ensuring no cloud touches the greeting text or the dial card.
 */
export function placeClouds(
  specs: readonly CloudSpec[],
  bounds: SkyBoxBounds | null | undefined,
): PlacedCloud[] {
  const isPhone = bounds ? bounds.sectionWidth < 768 : false;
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
    let topPx = spec.topPx;

    if (bounds && bounds.sectionWidth > 0) {
      const leftPx = (spec.leftPct / 100) * bounds.sectionWidth;
      const rightPx = leftPx + width;

      const overlapsCardX =
        rightPx + DRIFT_MARGIN > bounds.cardLeft - CLEARANCE &&
        leftPx - DRIFT_MARGIN < bounds.cardRight + CLEARANCE;

      const greetingLimit = bounds.greetingTop - CLEARANCE;
      const cardLimit = overlapsCardX
        ? bounds.cardTop - CLEARANCE
        : Infinity;

      const maxBottom = Math.min(maxStripBottom, greetingLimit, cardLimit);

      if (topPx + height > maxBottom) {
        topPx = maxBottom - height;
      }

      if (topPx < 0) {
        continue;
      }
    } else if (topPx + height > maxStripBottom) {
      topPx = Math.max(0, maxStripBottom - height);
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
      <rect x="6" y="34" width="148" height="28" rx="14" fill="currentColor" />
      <circle cx="52" cy="36" r="24" fill="currentColor" />
      <circle cx="92" cy="30" r="28" fill="currentColor" />
      <circle cx="124" cy="40" r="18" fill="currentColor" />
    </svg>
  );
}
