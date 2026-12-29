"use client";

import * as React from "react";
import { Banknote, Gift, RotateCcw, Truck } from "lucide-react";
import { shopPageContent } from "@/content/pages/shop";

function PromiseIcon({
  kind,
}: {
  kind: "truck" | "return" | "cash" | "gift";
}) {
  const props = {
    size: 18,
    strokeWidth: 1.8,
    className: "text-cream-50 shrink-0",
    "aria-hidden": true as const,
  };
  switch (kind) {
    case "truck":
      return <Truck {...props} />;
    case "return":
      return <RotateCcw {...props} />;
    case "cash":
      return <Banknote {...props} />;
    case "gift":
      return <Gift {...props} />;
  }
}

function PromisesRun({ ariaHidden = false }: { ariaHidden?: boolean }) {
  return (
    <div
      aria-hidden={ariaHidden || undefined}
      className={
        ariaHidden
          ? "cm-marquee-dup flex items-center shrink-0"
          : "cm-marquee-primary flex items-center shrink-0"
      }
    >
      {shopPageContent.strip.promises.map((item) => (
        <span
          key={item.text}
          className="inline-flex items-center gap-2 px-4 whitespace-nowrap"
        >
          <PromiseIcon kind={item.icon} />
          <span>{item.text}</span>
          <span aria-hidden="true" className="text-blush-500 pl-4">
            ✦
          </span>
        </span>
      ))}
    </div>
  );
}

function LinesRun({ ariaHidden = false }: { ariaHidden?: boolean }) {
  return (
    <div
      aria-hidden={ariaHidden || undefined}
      className={
        ariaHidden
          ? "cm-marquee-dup flex items-center shrink-0"
          : "cm-marquee-primary flex items-center shrink-0"
      }
    >
      {shopPageContent.strip.lines.map((line) => (
        <span
          key={`${line.prefix}${line.italic}`}
          className="inline-flex items-center gap-5 px-4 whitespace-nowrap"
        >
          <span>
            {line.prefix}
            <em className="italic text-blush-700">{line.italic}</em>
          </span>
          <span
            aria-hidden="true"
            className="text-blush-500 text-[18px] md:text-[26px] leading-none"
          >
            ✦
          </span>
        </span>
      ))}
    </div>
  );
}

export function ShopMarquee() {
  const row1Ref = React.useRef<HTMLDivElement>(null);
  const row2Ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const rows = [row1Ref.current, row2Ref.current].filter(
      (el): el is HTMLDivElement => Boolean(el),
    );
    const cleanups = rows.map((row) => {
      const onStart = () => row.classList.add("cm-paused");
      const onEnd = () => row.classList.remove("cm-paused");
      row.addEventListener("touchstart", onStart, { passive: true });
      row.addEventListener("touchend", onEnd, { passive: true });
      row.addEventListener("touchcancel", onEnd, { passive: true });
      return () => {
        row.removeEventListener("touchstart", onStart);
        row.removeEventListener("touchend", onEnd);
        row.removeEventListener("touchcancel", onEnd);
      };
    });
    return () => cleanups.forEach((fn) => fn());
  }, []);

  return (
    <div className="w-full overflow-hidden select-none">
      <style>{`
        @keyframes cm-marquee-rtl {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @keyframes cm-marquee-ltr {
          from { transform: translateX(-50%); }
          to { transform: translateX(0); }
        }
        .cm-track-rtl {
          display: flex;
          width: max-content;
          animation: cm-marquee-rtl 45s linear infinite;
        }
        .cm-track-ltr {
          display: flex;
          width: max-content;
          animation: cm-marquee-ltr 60s linear infinite;
        }
        .cm-marquee-row:hover .cm-track-rtl,
        .cm-marquee-row:hover .cm-track-ltr,
        .cm-marquee-row:active .cm-track-rtl,
        .cm-marquee-row:active .cm-track-ltr,
        .cm-marquee-row.cm-paused .cm-track-rtl,
        .cm-marquee-row.cm-paused .cm-track-ltr {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .cm-track-rtl,
          .cm-track-ltr {
            animation: none !important;
            transform: none !important;
            width: 100% !important;
            justify-content: center;
          }
          .cm-marquee-primary {
            flex-wrap: wrap;
            justify-content: center;
            row-gap: 6px;
          }
          .cm-marquee-dup {
            display: none !important;
          }
        }
      `}</style>

      {/* ROW 1 — PROMISES (RIGHT -> LEFT, 45s) */}
      <div
        ref={row1Ref}
        aria-label={shopPageContent.strip.promisesAria}
        className="cm-marquee-row w-full overflow-hidden bg-[#2E1603] text-cream-50 py-[12px] font-body font-bold text-[11px] tracking-[0.14em] uppercase"
      >
        <div className="cm-track-rtl">
          <PromisesRun />
          <PromisesRun ariaHidden />
        </div>
      </div>

      {/* ROW 2 — BRAND LINES (LEFT -> RIGHT, 60s) */}
      <div
        ref={row2Ref}
        aria-label={shopPageContent.strip.linesAria}
        className="cm-marquee-row w-full overflow-hidden bg-cream-50 text-cocoa-900 py-[10px] border-b border-sand-300 font-heading font-medium text-[26px] md:text-[40px] leading-[1.15]"
        style={{ fontVariationSettings: '"SOFT" 75' }}
      >
        <div className="cm-track-ltr">
          <LinesRun />
          <LinesRun ariaHidden />
        </div>
      </div>
    </div>
  );
}
