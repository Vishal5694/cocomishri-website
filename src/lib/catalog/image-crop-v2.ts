import type * as React from "react";

export interface ImageFocusV2 {
  x: number;
  y: number;
}

export function clampZoomV2(zoom = 1): number {
  if (!Number.isFinite(zoom)) return 1;
  return Math.min(2, Math.max(1, zoom));
}

export function cropStyleV2(
  focus?: ImageFocusV2,
  zoom = 1,
  defaultFocus: ImageFocusV2 = { x: 50, y: 40 }
): React.CSSProperties {
  const x = focus?.x ?? defaultFocus.x;
  const y = focus?.y ?? defaultFocus.y;
  const clampedZoom = clampZoomV2(zoom);
  return {
    objectPosition: `${x}% ${y}%`,
    transform: `scale(${clampedZoom})`,
    transformOrigin: `${x}% ${y}%`,
  };
}

export function sharpSizesV2(renderedWidthPx: number, zoom = 1): string {
  const clampedZoom = clampZoomV2(zoom);
  const target = Math.min(1920, Math.round(renderedWidthPx * clampedZoom * 2));
  return `${target}px`;
}

// V2 preview display helper: strips leading "Sample " from product names
export function cleanSampleNameV2(name: string): string {
  const stripped = name.replace(/^Sample\s+/, "");
  if (!stripped) return name;
  return stripped.charAt(0).toUpperCase() + stripped.slice(1);
}

// V2 preview display helper: strips leading "SAMPLE ONLY: " from sample texts
export function cleanSampleTextV2(text: string): string {
  return text.replace(/^SAMPLE ONLY:\s*/i, "");
}
