"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { FollowMascot } from "@/components/shop/FollowMascot";
import { collectionsPageContent } from "@/content/pages/collections";
import { shopPageContent } from "@/content/pages/shop";
import { asset } from "@/lib/asset";
import type { AgeGroupDef, AgeGroupId } from "@/lib/catalog/taxonomy";
import { cn } from "@/lib/utils";

export interface HeroPhoto {
  src: string;
  bgSrc?: string;
  alt: string;
  focus?: { x: number; y: number };
  tint?: number;
}

interface ShopHeroProps {
  isShopPage: boolean;
  title: string;
  introLine1: string;
  introLine2: string;
  photos: readonly HeroPhoto[];
  ages: readonly AgeGroupDef[];
  selectedAges: readonly AgeGroupId[];
  onSelectAge: (ageId: AgeGroupId) => void;
  onSelectNewIn: () => void;
  pieceCount: number;
  showGiftGuides: boolean;
}

const SPARKLES = [
  {
    top: "6%",
    left: "4%",
    size: 20,
    colorClass: "text-caramel-700",
    delay: "0s",
    phoneShow: true,
  },
  {
    top: "14%",
    right: "6%",
    size: 28,
    colorClass: "text-sage-700",
    delay: "1.4s",
    phoneShow: true,
  },
  {
    bottom: "18%",
    left: "8%",
    size: 16,
    colorClass: "text-blush-500",
    delay: "2.8s",
    phoneShow: true,
  },
  {
    top: "32%",
    right: "2%",
    size: 14,
    colorClass: "text-caramel-700",
    delay: "3.9s",
    phoneShow: false,
  },
  {
    bottom: "6%",
    left: "24%",
    size: 24,
    colorClass: "text-sage-700",
    delay: "4.8s",
    phoneShow: false,
  },
] as const;

function photoBgStyle(photo: HeroPhoto): React.CSSProperties {
  const tint = photo.tint ?? 0.26;
  const fx = photo.focus?.x ?? 55;
  const fy = photo.focus?.y ?? 40;
  return {
    backgroundImage: `linear-gradient(rgba(69,33,4,${tint}), rgba(69,33,4,${tint})), url("${photo.src}")`,
    filter: "drop-shadow(0 2px 14px rgba(69,33,4,.20))",
    fontVariationSettings: '"SOFT" 75, "opsz" 72',
    fontOpticalSizing: "none",
    "--bg-x": `${fx}%`,
    "--bg-y": `${fy}%`,
  } as React.CSSProperties;
}

function frostedLayerStyle(photo: HeroPhoto): React.CSSProperties {
  const bgUrl = photo.bgSrc ?? photo.src;
  const fx = photo.focus?.x ?? 50;
  const fy = photo.focus?.y ?? 45;
  return {
    backgroundImage: `linear-gradient(rgba(252,248,242,.62), rgba(252,248,242,.62)), url("${bgUrl}")`,
    backgroundPosition: `${fx}% ${fy}%`,
    backgroundSize: "cover",
    filter: "blur(28px) saturate(1.15)",
  };
}

export function ShopHero({
  isShopPage,
  title,
  introLine1,
  introLine2,
  photos,
  ages,
  selectedAges,
  onSelectAge,
  onSelectNewIn,
  pieceCount,
  showGiftGuides,
}: ShopHeroProps) {
  const router = useRouter();
  const heroRef = React.useRef<HTMLElement>(null);
  const titleWrapRef = React.useRef<HTMLDivElement>(null);
  const phoneMascotSlotRef = React.useRef<HTMLSpanElement>(null);
  const [phoneMascotPos, setPhoneMascotPos] = React.useState<{
    left: number;
    top: number;
  } | null>(null);
  const [query, setQuery] = React.useState("");
  const [photoA, setPhotoA] = React.useState(0);
  const [photoB, setPhotoB] = React.useState(photos.length > 1 ? 1 : 0);
  const [showB, setShowB] = React.useState(false);

  const heroCopy = shopPageContent.hero;
  const isLongTitle = title.length > 9;

  // Preload photos 1 & 2 only after mount, then cross-fade every 6s
  React.useEffect(() => {
    if (photos.length <= 1) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let step = 0;
    const preloadTimer = window.setTimeout(() => {
      photos.slice(1).forEach((p) => {
        const img = new window.Image();
        img.src = p.src;
        if (p.bgSrc) {
          const bgImg = new window.Image();
          bgImg.src = p.bgSrc;
        }
      });
    }, 800);

    const cycle = window.setInterval(() => {
      step = (step + 1) % photos.length;
      setShowB((prev) => {
        const nextShowB = !prev;
        if (nextShowB) {
          setPhotoB(step);
        } else {
          setPhotoA(step);
        }
        return nextShowB;
      });
    }, 6000);

    return () => {
      window.clearTimeout(preloadTimer);
      window.clearInterval(cycle);
    };
  }, [photos]);

  React.useEffect(() => {
    if (!isShopPage) return;
    const wrap = titleWrapRef.current;
    const slot = phoneMascotSlotRef.current;
    if (!wrap || !slot) return;

    const updatePos = () => {
      const slotRect = slot.getBoundingClientRect();
      if (slotRect.width === 0) return;
      const wrapRect = wrap.getBoundingClientRect();
      setPhoneMascotPos({
        left: Math.round(slotRect.left - wrapRect.left),
        top: Math.round(slotRect.top - wrapRect.top),
      });
    };

    updatePos();
    document.fonts?.ready.then(updatePos);

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updatePos);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [isShopPage]);

  const scrollToGrid = () => {
    document
      .getElementById("collection-grid")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  const titleSizeClass = isLongTitle
    ? "text-[clamp(44px,14vw,96px)] sm:text-[clamp(64px,11vw,200px)] leading-[0.86] sm:leading-[0.82]"
    : "text-[34vw] sm:text-[clamp(96px,20vw,290px)] leading-[0.82]";

  const currentPhotoA = photos[photoA] ?? photos[0];
  const currentPhotoB = photos[photoB] ?? photos[0];

  return (
    <section
      ref={heroRef}
      data-transparent-header={true}
      className="relative bg-cream-50 -mt-16 lg:-mt-[72px] pt-[calc(64px+20px)] px-4 pb-6 lg:pt-[calc(72px+36px)] lg:px-12 lg:pb-10 overflow-hidden"
    >
      {/* Frosted background layers synced with letter rotation */}
      {currentPhotoA ? (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -inset-[60px] z-0 transition-opacity duration-[800ms] motion-reduce:transition-none",
            showB ? "opacity-0" : "opacity-100",
          )}
          style={frostedLayerStyle(currentPhotoA)}
        />
      ) : null}
      {photos.length > 1 && currentPhotoB ? (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -inset-[60px] z-0 transition-opacity duration-[800ms] motion-reduce:hidden",
            showB ? "opacity-100" : "opacity-0",
          )}
          style={frostedLayerStyle(currentPhotoB)}
        />
      ) : null}
      {/* Bottom cream veil for >= 4.5:1 small-text contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            "linear-gradient(180deg, transparent 60%, rgba(252,248,242,.80) 100%)",
        }}
      />
      <style>{`
        @keyframes cm-type-drift {
          0% { background-position: calc(var(--bg-x, 55%) - 4%) calc(var(--bg-y, 40%) - 4%); }
          100% { background-position: calc(var(--bg-x, 55%) + 4%) calc(var(--bg-y, 40%) + 4%); }
        }
        @keyframes cm-mascot-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes cm-sparkle-twinkle {
          0%, 100% { opacity: 0.5; transform: scale(0.95); }
          50% { opacity: 1; transform: scale(1.05); }
        }
        .cm-photo-type {
          background-size: cover;
          background-position: 50% 35%;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: cm-type-drift 18s ease-in-out infinite alternate;
        }
        @supports not (background-clip: text) {
          .cm-photo-type {
            color: #452104;
            background-image: none !important;
          }
        }
        .cm-mascot-float {
          animation: cm-mascot-float 4s ease-in-out infinite;
        }
        .cm-sparkle-twinkle {
          animation: cm-sparkle-twinkle 6s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .cm-photo-type,
          .cm-mascot-float,
          .cm-sparkle-twinkle {
            animation: none !important;
          }
        }
      `}</style>

      <div className="relative z-[1] max-w-[1440px] mx-auto">
        {/* 1, 2, 3) GIANT TITLE + MASCOT + SPARKLES */}
        <div className="relative flex justify-center items-center py-2 md:py-4">
          {/* 5 sparkles (3 on phone) */}
          {SPARKLES.map((sp, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={cn(
                "cm-sparkle-twinkle pointer-events-none select-none absolute leading-none",
                sp.colorClass,
                !sp.phoneShow && "hidden md:block",
              )}
              style={{
                top: "top" in sp ? sp.top : undefined,
                bottom: "bottom" in sp ? sp.bottom : undefined,
                left: "left" in sp ? sp.left : undefined,
                right: "right" in sp ? sp.right : undefined,
                fontSize: `${sp.size}px`,
                animationDelay: sp.delay,
              }}
            >
              ✦
            </span>
          ))}

          <div
            ref={titleWrapRef}
            className="relative inline-block max-w-full text-center"
          >
            {/* Real selectable H1 */}
            <h1
              className={cn(
                "cm-photo-type font-heading font-medium tracking-[-0.02em] text-center transition-opacity duration-[800ms] motion-reduce:transition-none",
                titleSizeClass,
                showB ? "opacity-0" : "opacity-100",
              )}
              style={currentPhotoA ? photoBgStyle(currentPhotoA) : undefined}
            >
              {isShopPage ? (
                <>
                  <span className="block sm:inline">Shop </span>
                  <span className="inline-flex items-end justify-center gap-2 sm:inline">
                    <span>all</span>
                    {/* Spacer keeps room for the phone mascot without fading with H1 */}
                    <span
                      ref={phoneMascotSlotRef}
                      aria-hidden="true"
                      className="sm:hidden inline-block w-[64px] h-[64px] shrink-0 mb-1"
                    />
                  </span>
                </>
              ) : (
                title
              )}
            </h1>

            {/* Cross-fade overlay copy */}
            {photos.length > 1 ? (
              <span
                aria-hidden="true"
                className={cn(
                  "cm-photo-type pointer-events-none select-none absolute inset-0 font-heading font-medium tracking-[-0.02em] text-center transition-opacity duration-[800ms] motion-reduce:hidden",
                  titleSizeClass,
                  showB ? "opacity-100" : "opacity-0",
                )}
                style={currentPhotoB ? photoBgStyle(currentPhotoB) : undefined}
              >
                {isShopPage ? (
                  <>
                    <span className="block sm:inline">Shop </span>
                    <span className="inline-flex items-end justify-center gap-2 sm:inline">
                      <span>all</span>
                      <span
                        aria-hidden="true"
                        className="sm:hidden inline-block w-[64px] shrink-0"
                      />
                    </span>
                  </>
                ) : (
                  title
                )}
              </span>
            ) : null}

            {/* Phone mascot placed outside fading H1 and overlay copy */}
            {isShopPage && phoneMascotPos ? (
              <div
                className="sm:hidden absolute z-[5] pointer-events-none"
                style={{ left: phoneMascotPos.left, top: phoneMascotPos.top }}
              >
                <FollowMascot
                  heroRef={heroRef}
                  className="w-[64px] h-auto"
                />
              </div>
            ) : null}

            {/* 2) Desktop/tablet mascot peeking bottom-right (plus phone on collections) */}
            <FollowMascot
              heroRef={heroRef}
              className={cn(
                "w-[64px] sm:w-[clamp(80px,10vw,150px)] h-auto",
                isShopPage
                  ? "hidden sm:block sm:absolute sm:-right-5 sm:-bottom-3"
                  : "mx-auto mt-2 sm:mt-0 sm:absolute sm:-right-5 sm:-bottom-3",
              )}
            />
          </div>
        </div>

        {/* 5) SEARCH BAR */}
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          className="mt-[26px] mx-auto w-full max-w-[520px]"
        >
          <label htmlFor="shop-hero-search" className="sr-only">
            {heroCopy.searchSrLabel}
          </label>
          <div className="flex items-center gap-3 rounded-full bg-cream-50 border-[1.5px] border-sand-300 px-[20px] py-[14px] focus-within:border-cocoa-900 transition-colors">
            <Search
              size={18}
              className="text-cocoa-700 shrink-0"
              aria-hidden="true"
            />
            <input
              id="shop-hero-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={heroCopy.searchPlaceholder}
              className="w-full bg-transparent font-body text-[14px] text-cocoa-900 placeholder:text-cocoa-500 focus:outline-none"
            />
          </div>
        </form>

        {/* 6) AGE CHIPS */}
        <div className="mt-[16px] flex items-center gap-2 overflow-x-auto pb-1 md:justify-center md:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {ages.map((age) => {
            const active = selectedAges.includes(age.id);
            return (
              <button
                key={age.id}
                type="button"
                onClick={() => {
                  onSelectAge(age.id);
                  scrollToGrid();
                }}
                className={cn(
                  "shrink-0 min-h-[40px] px-4 rounded-full border font-body font-bold text-[12px] tracking-[0.1em] uppercase transition-colors cursor-pointer whitespace-nowrap",
                  active
                    ? "bg-cocoa-900 border-cocoa-900 text-cream-50"
                    : "bg-cream-50 border-sand-300 text-cocoa-900 hover:border-cocoa-700",
                )}
              >
                {age.chipLabel}
              </button>
            );
          })}
        </div>

        {/* 7) BOTTOM ROW (3 parts) */}
        <div className="mt-[28px] flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          {/* Left: breadcrumb + 2 lines */}
          <div>
            <nav
              aria-label="Breadcrumb"
              className="font-body font-bold text-[11px] tracking-[0.14em] uppercase text-blush-700 flex items-center gap-1.5"
            >
              <Link href="/" className="hover:text-cocoa-900">
                {shopPageContent.breadcrumbHome}
              </Link>
              <span aria-hidden="true">/</span>
              {isShopPage ? (
                <span>{shopPageContent.breadcrumbShop}</span>
              ) : (
                <>
                  <Link href="/shop" className="hover:text-cocoa-900">
                    {shopPageContent.breadcrumbShop}
                  </Link>
                  <span aria-hidden="true">/</span>
                  <span>{title}</span>
                </>
              )}
            </nav>
            <p className="mt-1.5 font-body text-[15px] leading-[1.5] text-cocoa-700">
              {introLine1}
            </p>
            <p className="font-body text-[15px] leading-[1.5] text-cocoa-700">
              {introLine2}
            </p>
          </div>

          {/* Centre: quick buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onSelectNewIn();
                scrollToGrid();
              }}
              className="min-h-[44px] px-4 rounded-full bg-cocoa-900 text-cream-50 font-body font-bold text-[11px] tracking-[0.1em] uppercase hover:bg-cocoa-700 transition-colors cursor-pointer"
            >
              {heroCopy.quickLinks.newIn}
            </button>
            {isShopPage ? (
              <Link
                href="/gifting"
                className="min-h-[44px] px-4 rounded-full border border-sand-300 bg-cream-50 text-cocoa-900 font-body font-bold text-[11px] tracking-[0.1em] uppercase inline-flex items-center hover:border-cocoa-700 transition-colors"
              >
                {heroCopy.quickLinks.giftGuides}
              </Link>
            ) : showGiftGuides ? (
              <a
                href="#gift-guides"
                className="min-h-[44px] px-4 rounded-full border border-sand-300 bg-cream-50 text-cocoa-900 font-body font-bold text-[11px] tracking-[0.1em] uppercase inline-flex items-center hover:border-cocoa-700 transition-colors"
              >
                {heroCopy.quickLinks.giftGuides}
              </a>
            ) : (
              <Link
                href="/shop#gift-guides"
                className="min-h-[44px] px-4 rounded-full border border-sand-300 bg-cream-50 text-cocoa-900 font-body font-bold text-[11px] tracking-[0.1em] uppercase inline-flex items-center hover:border-cocoa-700 transition-colors"
              >
                {heroCopy.quickLinks.giftGuides}
              </Link>
            )}
            <Link
              href="/size-guide#height-wall"
              className="min-h-[44px] px-4 rounded-full border border-sand-300 bg-cream-50 text-cocoa-900 font-body font-bold text-[11px] tracking-[0.1em] uppercase inline-flex items-center hover:border-cocoa-700 transition-colors"
            >
              {heroCopy.quickLinks.findSize}
            </Link>
            <a
              href="#shop-occasions-heading"
              className="min-h-[44px] px-4 rounded-full border border-sand-300 bg-cream-50 text-cocoa-900 font-body font-bold text-[11px] tracking-[0.1em] uppercase inline-flex items-center hover:border-cocoa-700 transition-colors"
            >
              {heroCopy.quickLinks.occasions}
            </a>
          </div>

          {/* Right: live count + Scroll to shop ↓ */}
          <div className="lg:text-right">
            <p className="font-heading font-normal text-[30px] leading-tight text-cocoa-900 tabular-nums">
              {pieceCount}{" "}
              {pieceCount === 1
                ? collectionsPageContent.piecesUnitSingular
                : collectionsPageContent.piecesUnitPlural}
            </p>
            <button
              type="button"
              onClick={scrollToGrid}
              className="mt-0.5 font-body font-bold text-[11px] tracking-[0.12em] uppercase text-cocoa-700 hover:text-cocoa-900 cursor-pointer"
            >
              {heroCopy.scrollToShop}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
