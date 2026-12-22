"use client";

import type * as React from "react";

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
