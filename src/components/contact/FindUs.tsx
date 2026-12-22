"use client";

import * as React from "react";
import { Check, Copy, MapPin } from "lucide-react";
import { contactPageContent } from "@/content/pages/contact";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const copy = contactPageContent.findUs;

interface FindUsProps {
  indiaMapSvg: string;
}

export function FindUs({ indiaMapSvg }: FindUsProps) {
  const [copied, setCopied] = React.useState(false);
  const [visible, setVisible] = React.useState(false);
  const sectionRef = React.useRef<HTMLElement>(null);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    const fullText = `${siteConfig.legal.entityName}, ${siteConfig.legal.address}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement("textarea");
      textarea.value = fullText;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => setCopied(false), 2000);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  // Format address on 2 lines cleanly
  const addressParts = siteConfig.legal.address.split(", Faridabad,");
  const line1 =
    addressParts.length === 2
      ? `${addressParts[0]},`
      : siteConfig.legal.address;
  const line2 =
    addressParts.length === 2
      ? `Faridabad,${addressParts[1].replace(" - ", " ")}`
      : null;

  const revealClass = cn(
    "transition-all duration-[400ms] ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0",
    visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
  );

  return (
    <section
      ref={sectionRef}
      aria-labelledby="contact-findus-heading"
      className="bg-cream-50 py-14 md:py-[100px]"
    >
      <style>{`
        @keyframes cm-pin-pulse {
          0% { transform: translate(-50%, -50%) scale(0.9); opacity: 0.7; }
          70% { transform: translate(-50%, -50%) scale(2.1); opacity: 0; }
          100% { transform: translate(-50%, -50%) scale(2.1); opacity: 0; }
        }
        .cm-pin-pulse {
          animation: cm-pin-pulse 2.4s cubic-bezier(0.22, 0.61, 0.36, 1) infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .cm-pin-pulse {
            animation: none;
            opacity: 0;
          }
        }
      `}</style>

      <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 md:grid-cols-2 items-center gap-8 md:gap-10 lg:gap-[60px]">
        {/* Left: India map card */}
        <div
          className={cn(
            "bg-sand-100 rounded-[28px] md:rounded-[36px] p-[24px] md:p-[40px]",
            revealClass,
          )}
        >
          <div
            role="img"
            aria-label={copy.mapAriaLabel}
            className="relative w-full"
            style={{ color: "#D9BFA2" }}
          >
            <div
              className="[&>svg]:w-full [&>svg]:h-auto [&>svg]:block"
              dangerouslySetInnerHTML={{ __html: indiaMapSvg }}
            />

            {/* Faridabad pin overlay: left 31.48%, top 28.73% */}
            <div
              aria-hidden="true"
              className="absolute"
              style={{ left: "31.48%", top: "28.73%" }}
            >
              {/* Soft pulse ring */}
              <span
                className="cm-pin-pulse absolute left-0 top-0 w-[22px] h-[22px] rounded-full"
                style={{ backgroundColor: "rgba(212, 145, 127, 0.5)" }}
              />
              {/* Outer ring 22px */}
              <span
                className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 w-[22px] h-[22px] rounded-full"
                style={{ backgroundColor: "rgba(212, 145, 127, 0.5)" }}
              />
              {/* Solid dot 11px */}
              <span className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 w-[11px] h-[11px] rounded-full bg-blush-700" />
              {/* Label chip up-right of the pin */}
              <span className="absolute left-[14px] bottom-[14px] px-2.5 py-1 rounded-full bg-cocoa-900 text-cream-50 font-body font-bold text-[12.5px] leading-none whitespace-nowrap shadow-sm">
                {copy.pinLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Heading + registered address card */}
        <div className={cn("min-w-0", revealClass)}>
          <p className="font-body font-bold text-[12px] tracking-[0.18em] uppercase text-blush-700">
            {copy.eyebrow}
          </p>
          <h2
            id="contact-findus-heading"
            className="mt-2 font-heading font-normal text-[30px] md:text-[46px] leading-[1.1] text-cocoa-900"
          >
            {copy.heading.prefix}
            <em className="italic text-blush-700">{copy.heading.italic}</em>
          </h2>
          <p className="mt-3 font-body text-[17px] leading-[1.6] text-cocoa-700">
            {copy.sub}
          </p>

          <div className="mt-7 bg-[#FFFFFF] rounded-[26px] p-[24px] md:py-[28px] md:px-[30px] shadow-[0_40px_70px_-50px_rgba(69,33,4,0.5)]">
            <div className="flex items-center gap-3.5">
              <span className="w-[46px] h-[46px] rounded-full bg-blush-100 text-blush-700 inline-flex items-center justify-center shrink-0">
                <MapPin size={22} strokeWidth={1.7} aria-hidden="true" />
              </span>
              <p className="font-body font-bold text-[12px] tracking-[0.14em] uppercase text-caramel-700">
                {copy.addressLabel}
              </p>
            </div>

            <p className="mt-4 font-body font-bold text-[16px] text-cocoa-900">
              {siteConfig.legal.entityName}
            </p>
            <address className="mt-1 not-italic font-body text-[16px] leading-[1.6] text-cocoa-700">
              <span>{line1}</span>
              {line2 ? (
                <>
                  <br />
                  <span>{line2}</span>
                </>
              ) : null}
            </address>

            <div className="mt-6 flex flex-wrap items-center gap-[10px]">
              <a
                href={siteConfig.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-5 rounded-full bg-cocoa-900 text-cream-50 inline-flex items-center justify-center gap-2 font-body font-semibold text-[14px] whitespace-nowrap hover:bg-cocoa-700 transition-colors focus-visible:outline-2 focus-visible:outline-cocoa-900 focus-visible:outline-offset-2"
              >
                <MapPin size={16} strokeWidth={1.8} aria-hidden="true" />
                <span>{copy.directionsButton}</span>
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[48px] px-5 rounded-full border-[1.5px] border-cocoa-900 text-cocoa-900 inline-flex items-center justify-center gap-2 font-body font-semibold text-[14px] whitespace-nowrap hover:bg-cocoa-900/5 transition-colors focus-visible:outline-2 focus-visible:outline-cocoa-900 focus-visible:outline-offset-2"
              >
                {copied ? (
                  <Check size={16} strokeWidth={1.8} aria-hidden="true" />
                ) : (
                  <Copy size={16} strokeWidth={1.8} aria-hidden="true" />
                )}
                <span>{copy.copyButton}</span>
              </button>
            </div>

            {copied ? (
              <p
                role="status"
                className="mt-3 font-body text-[13.5px] font-semibold text-sage-700"
              >
                {copy.copiedStatus}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
