import * as React from "react";

export type CareSymbolId =
  | "machine-wash-cold"
  | "gentle-cycle"
  | "hand-wash"
  | "wash-inside-out"
  | "wash-with-similar"
  | "do-not-bleach"
  | "dry-in-shade"
  | "dry-flat"
  | "do-not-tumble-dry"
  | "iron-low-reverse"
  | "do-not-iron"
  | "do-not-wring";

export const CARE_SYMBOL_LABELS: Record<CareSymbolId, string> = {
  "machine-wash-cold": "Machine wash cold",
  "gentle-cycle": "Gentle cycle",
  "hand-wash": "Hand wash",
  "wash-inside-out": "Wash inside out",
  "wash-with-similar": "Wash with similar colours",
  "do-not-bleach": "Do not bleach",
  "dry-in-shade": "Dry in shade",
  "dry-flat": "Dry flat",
  "do-not-tumble-dry": "Do not tumble dry",
  "iron-low-reverse": "Warm iron on reverse",
  "do-not-iron": "Do not iron",
  "do-not-wring": "Do not wring",
};

interface CareIconProps {
  id: CareSymbolId;
  className?: string;
}

export function CareIcon({ id, className }: CareIconProps) {
  return (
    <svg
      width={36}
      height={36}
      viewBox="0 0 36 36"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {id === "machine-wash-cold" && (
        <>
          <path d="M5 11l3 16h20l3-16" />
          <path d="M6.2 15.5c2-1.4 4-1.4 5.9 0s3.9 1.4 5.9 0 3.9-1.4 5.9 0 3.9 1.4 5.9 0" />
          <circle cx="18" cy="21.5" r="1.4" fill="currentColor" stroke="none" />
        </>
      )}

      {id === "gentle-cycle" && (
        <>
          <path d="M5 9l3 15h20l3-15" />
          <path d="M6.2 13.5c2-1.4 4-1.4 5.9 0s3.9 1.4 5.9 0 3.9-1.4 5.9 0 3.9 1.4 5.9 0" />
          <line x1="9" y1="28" x2="27" y2="28" />
        </>
      )}

      {id === "hand-wash" && (
        <>
          <path d="M5 13l3 15h20l3-15" />
          <path d="M6.4 17.5c2-1.2 4-1.2 5.8 0s3.8 1.2 5.8 0 3.8-1.2 5.8 0 3.8 1.2 5.8 0" />
          <path d="M16 7v11" />
          <path d="M19 6.5V17" />
          <path d="M22 8.5v7.5" />
          <path d="M13 13l3 5h5.5a1.5 1.5 0 0 0 1.5-1.5V14" />
        </>
      )}

      {id === "wash-inside-out" && (
        <>
          <path d="M13 8l-5 3 2 5 3-1v13h10V15l3 1 2-5-5-3a4.5 4.5 0 0 1-10 0z" />
          <path d="M14.5 17.5a3.5 3.5 0 0 1 6.5-1" />
          <path d="M21 14v2.8h-2.8" />
        </>
      )}

      {id === "wash-with-similar" && (
        <>
          <rect x="7" y="9" width="14" height="14" rx="3" />
          <path d="M21 13h4a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3v-1" />
        </>
      )}

      {id === "do-not-bleach" && (
        <>
          <path d="M18 7L6.5 27h23L18 7z" />
          <line x1="8" y1="10" x2="28" y2="29" />
          <line x1="28" y1="10" x2="8" y2="29" />
        </>
      )}

      {id === "dry-in-shade" && (
        <>
          <rect x="7" y="7" width="22" height="22" rx="2" />
          <line x1="7" y1="15" x2="15" y2="7" />
          <path d="M11 7.5c3.5 5 10.5 5 14 0" />
        </>
      )}

      {id === "dry-flat" && (
        <>
          <rect x="7" y="7" width="22" height="22" rx="2" />
          <line x1="11.5" y1="18" x2="24.5" y2="18" />
        </>
      )}

      {id === "do-not-tumble-dry" && (
        <>
          <rect x="7" y="7" width="22" height="22" rx="2" />
          <circle cx="18" cy="18" r="7.5" />
          <line x1="6" y1="6" x2="30" y2="30" />
          <line x1="30" y1="6" x2="6" y2="30" />
        </>
      )}

      {id === "iron-low-reverse" && (
        <>
          <path d="M12 13h11l4 11H8.5c0-4 3-7 7.5-7h9.5" />
          <circle cx="17.5" cy="20.5" r="1.1" fill="currentColor" stroke="none" />
          <circle cx="21" cy="20.5" r="1.1" fill="currentColor" stroke="none" />
          <path d="M10 9.5a5 5 0 0 1 7-1" />
          <path d="M17 6.5v2.5h-2.5" />
        </>
      )}

      {id === "do-not-iron" && (
        <>
          <path d="M12 12h11l4 11H8.5c0-4 3-7 7.5-7h9.5" />
          <line x1="7" y1="9" x2="29" y2="27" />
          <line x1="29" y1="9" x2="7" y2="27" />
        </>
      )}

      {id === "do-not-wring" && (
        <>
          <path d="M7 14c3-2 6 0 11 4s8 6 11 4v-8c-3-2-6 0-11 4s-8 6-11 4v-8z" />
          <line x1="7" y1="9" x2="29" y2="27" />
          <line x1="29" y1="9" x2="7" y2="27" />
        </>
      )}
    </svg>
  );
}
