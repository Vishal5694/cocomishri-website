import * as React from "react";
import type { KidPose } from "@/lib/catalog/height-guide";

export interface KidFigureProps {
  gender: "girl" | "boy";
  pose: KidPose;
  color: string;
  height: number;
  className?: string;
}

const VIEWBOX_BY_POSE: Record<KidPose, { w: number; h: number }> = {
  baby: { w: 90, h: 100 },
  toddler: { w: 42, h: 100 },
  big: { w: 34, h: 100 },
};

export function KidFigure({
  gender,
  pose,
  color,
  height,
  className,
}: KidFigureProps) {
  const vb = VIEWBOX_BY_POSE[pose];
  const width = Math.round((height * vb.w) / vb.h);

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${vb.w} ${vb.h}`}
      width={width}
      height={height}
      fill="none"
      className={className}
    >
      {pose === "baby" ? (
        <g fill={color}>
          {/* Girl bow on top of head */}
          {gender === "girl" ? (
            <g>
              <ellipse cx="40" cy="6" rx="5.5" ry="3.5" transform="rotate(-14 40 6)" />
              <ellipse cx="50" cy="6" rx="5.5" ry="3.5" transform="rotate(14 50 6)" />
              <circle cx="45" cy="6.5" r="2.8" />
            </g>
          ) : null}

          {/* Round head */}
          <circle cx="45" cy={gender === "girl" ? 23 : 20} r="17" />

          {/* Short rounded body in romper */}
          <rect x="27" y="38" width="36" height="36" rx="16" />

          {/* Chubby arms */}
          <rect
            x="14"
            y="40"
            width="16"
            height="10"
            rx="5"
            transform="rotate(24 22 45)"
          />
          <rect
            x="60"
            y="40"
            width="16"
            height="10"
            rx="5"
            transform="rotate(-24 68 45)"
          />

          {/* Folded legs */}
          <rect
            x="13"
            y="67"
            width="28"
            height="13"
            rx="6.5"
            transform="rotate(-16 27 73)"
          />
          <rect
            x="49"
            y="67"
            width="28"
            height="13"
            rx="6.5"
            transform="rotate(16 63 73)"
          />

          {/* Little feet */}
          <ellipse cx="14" cy="86" rx="8" ry="6" transform="rotate(-12 14 86)" />
          <ellipse cx="76" cy="86" rx="8" ry="6" transform="rotate(12 76 86)" />
        </g>
      ) : null}

      {pose === "toddler" && gender === "girl" ? (
        <g fill={color}>
          {/* Hair bun on top */}
          <circle cx="21" cy="5.5" r="5.5" />
          {/* Big round head (~20% of height) */}
          <circle cx="21" cy="18" r="10" />
          {/* Arms */}
          <rect
            x="5.5"
            y="30"
            width="7"
            height="24"
            rx="3.5"
            transform="rotate(16 9 42)"
          />
          <rect
            x="29.5"
            y="30"
            width="7"
            height="24"
            rx="3.5"
            transform="rotate(-16 33 42)"
          />
          {/* Short A-line frock */}
          <path d="M14 29 C14 27 28 27 28 29 L34 66 C34.5 69 32 71 29 71 L13 71 C10 71 7.5 69 8 66 Z" />
          {/* Short legs + rounded feet */}
          <rect x="13" y="69" width="6.5" height="27" rx="3.25" />
          <rect x="22.5" y="69" width="6.5" height="27" rx="3.25" />
          <ellipse cx="15.5" cy="97" rx="4.5" ry="3" />
          <ellipse cx="26.5" cy="97" rx="4.5" ry="3" />
        </g>
      ) : null}

      {pose === "toddler" && gender === "boy" ? (
        <g fill={color}>
          {/* Big round head (~20% of height) */}
          <circle cx="21" cy="11" r="10.5" />
          {/* Short-sleeve tee */}
          <path d="M13 24 C13 22 29 22 29 24 L35 35 C36 37 34 39 32 38 L29 36 L29 53 C29 55 27 56 25 56 L17 56 C15 56 13 55 13 53 L13 36 L10 38 C8 39 6 37 7 35 Z" />
          {/* Arms */}
          <rect
            x="5.5"
            y="33"
            width="6.5"
            height="20"
            rx="3.25"
            transform="rotate(14 8.5 43)"
          />
          <rect
            x="30"
            y="33"
            width="6.5"
            height="20"
            rx="3.25"
            transform="rotate(-14 33 43)"
          />
          {/* Shorts at 85% opacity (single path, no overlap seams) */}
          <path
            fillOpacity="0.85"
            d="M12.5 57 C12.5 55 14 54 15.5 54 L26.5 54 C28 54 29.5 55 29.5 57 L29.5 69 C29.5 70.7 28.2 72 26.5 72 L24.5 72 C23 72 22 70.7 22 69 L22 64 L20 64 L20 69 C20 70.7 19 72 17.5 72 L15.5 72 C13.8 72 12.5 70.7 12.5 69 Z"
          />
          {/* Short legs + rounded feet */}
          <rect x="13" y="70" width="6.5" height="26" rx="3.25" />
          <rect x="22.5" y="70" width="6.5" height="26" rx="3.25" />
          <ellipse cx="15.5" cy="97" rx="4.5" ry="3" />
          <ellipse cx="26.5" cy="97" rx="4.5" ry="3" />
        </g>
      ) : null}

      {pose === "big" && gender === "girl" ? (
        <g fill={color}>
          {/* Hair bun on top */}
          <circle cx="17" cy="4.2" r="4.2" />
          {/* Smaller head (~15% of height) */}
          <circle cx="17" cy="14.5" r="7.5" />
          {/* Longer arms */}
          <rect
            x="4"
            y="24"
            width="5"
            height="30"
            rx="2.5"
            transform="rotate(12 6.5 39)"
          />
          <rect
            x="25"
            y="24"
            width="5"
            height="30"
            rx="2.5"
            transform="rotate(-12 27.5 39)"
          />
          {/* Knee-length frock */}
          <path d="M11.5 23.5 C11.5 22 22.5 22 22.5 23.5 L28 63 C28.5 65.5 26.5 67 24 67 L10 67 C7.5 67 5.5 65.5 6 63 Z" />
          {/* Longer legs + feet */}
          <rect x="10.5" y="65" width="5.2" height="31" rx="2.6" />
          <rect x="18.3" y="65" width="5.2" height="31" rx="2.6" />
          <ellipse cx="12.5" cy="97.5" rx="3.8" ry="2.5" />
          <ellipse cx="21.5" cy="97.5" rx="3.8" ry="2.5" />
        </g>
      ) : null}

      {pose === "big" && gender === "boy" ? (
        <g fill={color}>
          {/* Smaller head (~15% of height) */}
          <circle cx="17" cy="8" r="7.8" />
          {/* Tee */}
          <path d="M10.5 18 C10.5 16.5 23.5 16.5 23.5 18 L28.5 27 C29.5 28.5 28 30 26.5 29.5 L23.5 28 L23.5 47 C23.5 48.5 22 50 20.5 50 L13.5 50 C12 50 10.5 48.5 10.5 47 L10.5 28 L7.5 29.5 C6 30 4.5 28.5 5.5 27 Z" />
          {/* Longer arms */}
          <rect
            x="4"
            y="26"
            width="5"
            height="28"
            rx="2.5"
            transform="rotate(10 6.5 40)"
          />
          <rect
            x="25"
            y="26"
            width="5"
            height="28"
            rx="2.5"
            transform="rotate(-10 27.5 40)"
          />
          {/* Shorts at 85% opacity (single path, no overlap seams) */}
          <path
            fillOpacity="0.85"
            d="M10 50.5 C10 49 11 48 12.5 48 L21.5 48 C23 48 24 49 24 50.5 L24 62.5 C24 64 23 65 21.5 65 L20 65 C18.8 65 18 64 18 62.5 L18 56 L16 56 L16 62.5 C16 64 15.2 65 14 65 L12.5 65 C11 65 10 64 10 62.5 Z"
          />
          {/* Longer legs + feet */}
          <rect x="10.5" y="63" width="5.2" height="33" rx="2.6" />
          <rect x="18.3" y="63" width="5.2" height="33" rx="2.6" />
          <ellipse cx="12.5" cy="97.5" rx="3.8" ry="2.5" />
          <ellipse cx="21.5" cy="97.5" rx="3.8" ry="2.5" />
        </g>
      ) : null}
    </svg>
  );
}
