import * as React from "react";
import type { GarmentShape } from "@/lib/catalog/mix-match";

export interface GarmentArtProps {
  shape: GarmentShape;
  color: string;
  className?: string;
}

const TOP_SHAPES = new Set<GarmentShape>([
  "tee",
  "shirt",
  "snap-top",
  "frock-top",
]);

export function GarmentArt({ shape, color, className }: GarmentArtProps) {
  const isTop = TOP_SHAPES.has(shape);
  const viewBox = isTop ? "0 0 200 200" : "0 0 200 220";
  const isCream = color.trim().toUpperCase() === "#FCF8F2";
  const detailColor = `color-mix(in srgb, ${color} 88%, #452104)`;
  const strokeProps = isCream
    ? { stroke: "#E3CFB6", strokeWidth: 1.5 }
    : {};

  return (
    <svg
      aria-hidden="true"
      viewBox={viewBox}
      fill="none"
      className={className}
    >
      {shape === "tee" ? (
        <g>
          <path
            d="M66 30 C76 42 124 42 134 30 L176 58 L160 92 L144 82 L144 166 C144 172 139 176 133 176 L67 176 C61 176 56 172 56 166 L56 82 L40 92 L24 58 Z"
            fill={color}
            {...strokeProps}
          />
          <path
            d="M72 32 C84 48 116 48 128 32"
            stroke={detailColor}
            strokeWidth="6"
            strokeLinecap="round"
          />
        </g>
      ) : null}

      {shape === "shirt" ? (
        <g>
          <path
            d="M68 28 L132 28 L176 58 L160 92 L144 82 L144 166 C144 172 139 176 133 176 L67 176 C61 176 56 172 56 166 L56 82 L40 92 L24 58 Z"
            fill={color}
            {...strokeProps}
          />
          {/* Collar */}
          <path
            d="M70 28 L100 50 L84 56 Z M130 28 L100 50 L116 56 Z"
            fill={detailColor}
          />
          {/* Placket + 3 buttons */}
          <rect x="96" y="48" width="8" height="124" rx="4" fill={detailColor} />
          <circle cx="100" cy="72" r="3" fill="#FCF8F2" />
          <circle cx="100" cy="104" r="3" fill="#FCF8F2" />
          <circle cx="100" cy="136" r="3" fill="#FCF8F2" />
        </g>
      ) : null}

      {shape === "snap-top" ? (
        <g>
          <path
            d="M66 30 C78 40 122 40 134 30 L176 58 L160 92 L144 82 L144 166 C144 172 139 176 133 176 L67 176 C61 176 56 172 56 166 L56 82 L40 92 L24 58 Z"
            fill={color}
            {...strokeProps}
          />
          {/* Wrap front */}
          <path
            d="M72 32 L124 98 L124 174"
            stroke={detailColor}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* 3 side snap dots */}
          <circle cx="132" cy="102" r="3.5" fill={detailColor} />
          <circle cx="132" cy="128" r="3.5" fill={detailColor} />
          <circle cx="132" cy="154" r="3.5" fill={detailColor} />
        </g>
      ) : null}

      {shape === "frock-top" ? (
        <g>
          <path
            d="M64 28 L78 28 C86 44 114 44 122 28 L136 28 L140 76 L160 166 C161 172 156 176 150 176 L50 176 C44 176 39 172 40 166 L60 76 Z"
            fill={color}
            {...strokeProps}
          />
          <path
            d="M76 32 C86 48 114 48 124 32"
            stroke={detailColor}
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      ) : null}

      {shape === "shorts" ? (
        <g>
          <path
            d="M46 28 C46 22 51 18 57 18 L143 18 C149 18 154 22 154 28 L162 122 C163 128 158 134 151 134 L114 134 C108 134 104 129 103 123 L100 94 L97 123 C96 129 92 134 86 134 L49 134 C42 134 37 128 38 122 Z"
            fill={color}
            {...strokeProps}
          />
          {/* Elastic waistband */}
          <rect x="46" y="18" width="108" height="18" rx="7" fill={detailColor} />
        </g>
      ) : null}

      {shape === "pants" ? (
        <g>
          <path
            d="M48 26 C48 20 53 16 59 16 L141 16 C147 16 152 20 152 26 L156 192 C156 198 151 202 145 202 L116 202 C110 202 106 198 105 192 L100 100 L95 192 C94 198 90 202 84 202 L55 202 C49 202 44 198 44 192 Z"
            fill={color}
            {...strokeProps}
          />
          {/* Elastic waistband */}
          <rect x="48" y="16" width="104" height="18" rx="7" fill={detailColor} />
          {/* Soft cuffs */}
          <rect x="44" y="188" width="51" height="14" rx="6" fill={detailColor} />
          <rect x="105" y="188" width="51" height="14" rx="6" fill={detailColor} />
        </g>
      ) : null}

      {shape === "jeans" ? (
        <g>
          <path
            d="M48 26 C48 20 53 16 59 16 L141 16 C147 16 152 20 152 26 L156 194 C156 200 151 204 145 204 L116 204 C110 204 106 200 105 194 L100 98 L95 194 C94 200 90 204 84 204 L55 204 C49 204 44 200 44 194 Z"
            fill={color}
            {...strokeProps}
          />
          {/* Waistband */}
          <rect x="48" y="16" width="104" height="18" rx="6" fill={detailColor} />
          {/* Front pockets + stitch line */}
          <path
            d="M52 40 C58 58 70 64 80 64 M148 40 C142 58 130 64 120 64 M100 34 L100 84"
            stroke={detailColor}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </g>
      ) : null}

      {shape === "skirt" ? (
        <g>
          <path
            d="M56 24 C56 19 61 16 66 16 L134 16 C139 16 144 19 144 24 L172 152 C173 158 168 164 161 164 L39 164 C32 164 27 158 28 152 Z"
            fill={color}
            {...strokeProps}
          />
          {/* Waistband */}
          <rect x="56" y="16" width="88" height="16" rx="6" fill={detailColor} />
          {/* Gentle gathers */}
          <path
            d="M78 36 L70 90 M100 36 L100 96 M122 36 L130 90"
            stroke={detailColor}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      ) : null}
    </svg>
  );
}
