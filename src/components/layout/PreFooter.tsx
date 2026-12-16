"use client";

import * as React from "react";
import Link from "next/link";
import { RotateCcw, Truck, ShieldCheck, Banknote } from "lucide-react";
import { getContent } from "@/content";
import { PRE_FOOTER_CONFIG } from "@/lib/pre-footer-config";
import { siteConfig, formatINR } from "@/lib/site-config";

const preFooterContent = getContent("siteChrome").preFooter;

export function PreFooter() {
  const sectionRef = React.useRef<HTMLDivElement>(null);

  // Newsletter state
  const [email, setEmail] = React.useState("");
  const [emailError, setEmailError] = React.useState("");
  const [isSubscribed, setIsSubscribed] = React.useState(false);

  // Typewriter state
  const [isInView, setIsInView] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [lineIdx, setLineIdx] = React.useState(0);
  const [charCount, setCharCount] = React.useState(
    PRE_FOOTER_CONFIG.cultureLines[0].length
  );
  const [isDeleting, setIsDeleting] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (reducedMotion || !isInView) return;

    const lines = PRE_FOOTER_CONFIG.cultureLines;
    const currentLine = lines[lineIdx];

    if (!isDeleting && charCount < currentLine.length) {
      const t = window.setTimeout(() => setCharCount((c) => c + 1), 45);
      return () => window.clearTimeout(t);
    }

    if (!isDeleting && charCount === currentLine.length) {
      const t = window.setTimeout(() => setIsDeleting(true), 3000);
      return () => window.clearTimeout(t);
    }

    if (isDeleting && charCount > 0) {
      const t = window.setTimeout(() => setCharCount((c) => c - 1), 22);
      return () => window.clearTimeout(t);
    }

    if (isDeleting && charCount === 0) {
      const t = window.setTimeout(() => {
        setIsDeleting(false);
        setLineIdx((i) => (i + 1) % lines.length);
      }, 250);
      return () => window.clearTimeout(t);
    }
  }, [charCount, isDeleting, isInView, lineIdx, reducedMotion]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setEmailError(preFooterContent.newsletter.invalidEmailError);
      return;
    }
    // TODO: Connect newsletter signup to Supabase in Phase 5.
    setEmailError("");
    setIsSubscribed(true);
    setEmail("");
  };

  const displayedLine = reducedMotion
    ? PRE_FOOTER_CONFIG.cultureLines[0]
    : PRE_FOOTER_CONFIG.cultureLines[lineIdx].slice(0, charCount);

  return (
    <div
      ref={sectionRef}
      className="w-full bg-cream-50 py-[10px] flex flex-col gap-[10px]"
    >
      {/* A. Newsletter Band */}
      <section
        aria-labelledby="prefooter-newsletter-heading"
        className="relative w-full bg-sand-100 py-[40px] px-[20px] md:py-5 md:min-h-[196px] flex items-center justify-center overflow-hidden"
      >
        <div className="relative w-full max-w-[640px] mx-auto text-center">
          {/* 4 Decorative Palette Sparkles (two each side) */}
          <span
            aria-hidden="true"
            className="hidden sm:inline-block absolute -left-8 top-1 text-[20px] leading-none text-amber-500 select-none pointer-events-none"
          >
            ✦
          </span>
          <span
            aria-hidden="true"
            className="hidden sm:inline-block absolute -left-3 bottom-2 text-[14px] leading-none text-blush-500 select-none pointer-events-none"
          >
            ✦
          </span>
          <span
            aria-hidden="true"
            className="hidden sm:inline-block absolute -right-8 top-2 text-[18px] leading-none text-sage-500 select-none pointer-events-none"
          >
            ✦
          </span>
          <span
            aria-hidden="true"
            className="hidden sm:inline-block absolute -right-3 bottom-1 text-[22px] leading-none text-amber-500 select-none pointer-events-none"
          >
            ✦
          </span>

          <h2
            id="prefooter-newsletter-heading"
            className="font-heading [font-variation-settings:'SOFT'_75] font-medium text-[24px] md:text-[30px] leading-[1.15] text-cocoa-900"
          >
            {PRE_FOOTER_CONFIG.newsletter.title}
          </h2>

          <p className="font-body text-[14px] text-cocoa-700 mt-1.5 mb-4">
            Get{" "}
            <strong className="font-bold text-cocoa-900">
              {PRE_FOOTER_CONFIG.newsletter.offerPercent}% off
            </strong>{" "}
            {preFooterContent.newsletter.offerLineSuffix}
          </p>

          {isSubscribed ? (
            <p className="font-body text-[14px] font-semibold text-cocoa-900 bg-cream-50 border border-sand-300 rounded-pill px-5 py-2.5 inline-block">
              {PRE_FOOTER_CONFIG.newsletter.successText}
            </p>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="w-full max-w-[460px] mx-auto"
            >
              <label htmlFor="prefooter-email" className="sr-only">
                {PRE_FOOTER_CONFIG.newsletter.placeholder}
              </label>
              <div className="flex items-center rounded-pill bg-cream-50 border border-sand-300 focus-within:ring-2 focus-within:ring-cocoa-900">
                <input
                  id="prefooter-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder={PRE_FOOTER_CONFIG.newsletter.placeholder}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError("");
                  }}
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? "prefooter-email-err" : undefined}
                  className="flex-1 min-w-0 h-[44px] bg-transparent px-4 sm:px-5 font-body text-[14px] text-cocoa-900 placeholder:text-cocoa-700/60 focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-[44px] px-5 rounded-pill bg-cocoa-900 text-cream-50 font-body font-bold text-[12px] uppercase tracking-[0.14em] shrink-0 hover:bg-cocoa-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900 focus-visible:ring-offset-2"
                >
                  {PRE_FOOTER_CONFIG.newsletter.buttonText}
                </button>
              </div>
              {emailError && (
                <p
                  id="prefooter-email-err"
                  className="mt-1.5 font-body text-[12px] text-blush-700"
                >
                  {emailError}
                </p>
              )}
            </form>
          )}
        </div>
      </section>

      {/* B. Culture Line Band ("Our little promises") */}
      <section
        aria-label={preFooterContent.ariaLabels.cultureBand}
        className="w-full bg-blush-100 min-h-[58px] px-4 py-2 flex items-center justify-center text-center"
      >
        <ul className="sr-only">
          {PRE_FOOTER_CONFIG.cultureLines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>

        <p
          aria-hidden="true"
          aria-live="off"
          className="font-body font-semibold text-[15px] text-cocoa-700 flex items-center justify-center gap-2.5"
        >
          <span className="text-blush-500 shrink-0">♥</span>
          <span>{displayedLine}</span>
          <span className="text-blush-500 shrink-0">♥</span>
        </p>
      </section>

      {/* C. Trust Tiles */}
      <section
        aria-label={preFooterContent.ariaLabels.trustBand}
        className="w-full px-[10px]"
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-[10px]">
          <div className="bg-sand-100 min-h-[88px] md:h-[97px] px-3 py-3 flex flex-col md:flex-row items-center justify-center gap-2 md:gap-3 text-center md:text-left">
            <RotateCcw
              size={30}
              strokeWidth={1.5}
              className="text-caramel-700 shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="font-body font-bold text-[15px] text-cocoa-900 leading-snug">
                {preFooterContent.trustTiles.returns.title}
              </p>
              <p className="font-body text-[13px] text-cocoa-700 leading-snug">
                {siteConfig.returns.windowDays}
                {preFooterContent.trustTiles.returns.descriptionSuffix}{" "}
                <Link
                  href={preFooterContent.trustTiles.returns.linkHref}
                  className="underline underline-offset-2 hover:text-cocoa-900 focus-visible:outline-2 focus-visible:outline-cocoa-900 focus-visible:outline-offset-2"
                >
                  {preFooterContent.trustTiles.returns.linkText}
                </Link>
              </p>
            </div>
          </div>

          <div className="bg-sand-100 min-h-[88px] md:h-[97px] px-3 py-3 flex flex-col md:flex-row items-center justify-center gap-2 md:gap-3 text-center md:text-left">
            <Truck
              size={30}
              strokeWidth={1.5}
              className="text-caramel-700 shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="font-body font-bold text-[15px] text-cocoa-900 leading-snug">
                {preFooterContent.trustTiles.shipping.title}
              </p>
              <p className="font-body text-[13px] text-cocoa-700 leading-snug">
                {preFooterContent.trustTiles.shipping.description}
              </p>
            </div>
          </div>

          <div className="bg-sand-100 min-h-[88px] md:h-[97px] px-3 py-3 flex flex-col md:flex-row items-center justify-center gap-2 md:gap-3 text-center md:text-left">
            <ShieldCheck
              size={30}
              strokeWidth={1.5}
              className="text-caramel-700 shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="font-body font-bold text-[15px] text-cocoa-900 leading-snug">
                {preFooterContent.trustTiles.payment.title}
              </p>
              <p className="font-body text-[13px] text-cocoa-700 leading-snug">
                {preFooterContent.trustTiles.payment.description}
              </p>
            </div>
          </div>

          <div className="bg-sand-100 min-h-[88px] md:h-[97px] px-3 py-3 flex flex-col md:flex-row items-center justify-center gap-2 md:gap-3 text-center md:text-left">
            <Banknote
              size={30}
              strokeWidth={1.5}
              className="text-caramel-700 shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="font-body font-bold text-[15px] text-cocoa-900 leading-snug">
                {preFooterContent.trustTiles.cod.title}
              </p>
              <p className="font-body text-[13px] text-cocoa-700 leading-snug">
                {preFooterContent.trustTiles.cod.descriptionPrefix}{" "}
                {formatINR(siteConfig.shipping.codMaxOrderValue)}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
