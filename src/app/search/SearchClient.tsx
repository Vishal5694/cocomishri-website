"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X, MessageCircle, ChevronRight } from "lucide-react";
import { col } from "@/lib/navigation";
import { SEARCH_INDEX } from "@/lib/search/search-index";
import { searchSite, type SearchHit } from "@/lib/search/searchSite";
import { getSuggestions } from "@/lib/search/getSuggestions";
import { saveRecentSearch } from "@/lib/search/recent";
import { images } from "@/lib/images";
import { drawerImages } from "@/lib/drawer-images";
import imageLoader from "@/lib/image-loader";
import { siteConfig } from "@/lib/site-config";
import { useMediaQuery } from "@/lib/ui/useMediaQuery";
import { cn } from "@/lib/utils";

const popularChips = [
  col("Naming ceremony", "naming-ceremony"),
  col("First birthday", "first-birthday"),
  col("Festive", "festive"),
  col("Sets", "baby-girls-sets"),
  col("Dresses", "girls-dresses"),
  col("Nightwear", "nightwear"),
  col("Sibling matching", "sibling-matching"),
];

const ageChips = [
  col("0–6 months", "age-0-6m"),
  col("6–12 months", "age-6-12m"),
  col("1–2 years", "age-1-2y"),
  col("2–4 years", "girls-2-4y"),
  col("4–6 years", "girls-4-6y"),
  col("6–8 years", "girls-6-8y"),
  col("8–12 years", "girls-8-12y"),
];

function resolveEntryImageSrc(
  imageKey: SearchHit["entry"]["imageKey"]
): { src: string; alt: string } | null {
  if (!imageKey) return null;
  const isDev = process.env.NODE_ENV !== "production";
  const showSample =
    isDev || process.env.NEXT_PUBLIC_SHOW_SAMPLE_IMAGES === "true";

  const entry =
    (drawerImages as Record<string, { src: string | null; sampleSrc: string | null; alt: string }>)[
      imageKey
    ] ??
    (images as Record<string, { src: string | null; sampleSrc: string | null; alt: string }>)[
      imageKey
    ];

  if (!entry) return null;
  const src = entry.src || (showSample ? entry.sampleSrc : null);
  if (!src) return null;
  return { src, alt: entry.alt };
}

export function SearchClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = React.useState(initialQuery);
  const [cols, setCols] = React.useState<2 | 4>(4);
  const [sortBy, setSortBy] = React.useState("featured");

  const isSmUp = useMediaQuery("(min-width: 640px)", true);
  const placeholder = isSmUp
    ? "Search rompers, kurtas, gifts, ages…"
    : "Search…";

  const [prevInitial, setPrevInitial] = React.useState(initialQuery);
  if (prevInitial !== initialQuery) {
    setPrevInitial(initialQuery);
    setQuery(initialQuery);
  }

  const trimmedInitial = initialQuery.trim();
  const hasQuery = Boolean(trimmedInitial);

  const results = React.useMemo(
    () => searchSite(trimmedInitial, SEARCH_INDEX),
    [trimmedInitial]
  );

  // TODO (Phase 5): products from Supabase; log zero-result searches.
  const products = React.useMemo(
    () => getSuggestions(trimmedInitial),
    [trimmedInitial]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      saveRecentSearch(trimmed);
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/search");
    }
  };

  const handleClear = () => {
    setQuery("");
  };

  const whatsAppUrl = `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(
    trimmedInitial
      ? `Hi, I'm looking for: ${trimmedInitial}`
      : "Hi Cocomishri, I need help finding an outfit."
  )}`;

  const renderCardGroup = (title: string, hits: SearchHit[]) => {
    if (hits.length === 0) return null;
    return (
      <section className="space-y-4">
        <h2 className="font-body font-bold text-[12px] uppercase tracking-[0.18em] text-cocoa-700">
          {title}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {hits.map((hit) => {
            const media = resolveEntryImageSrc(hit.entry.imageKey);
            return (
              <Link
                key={hit.entry.id}
                href={hit.entry.href}
                className="group bg-sand-100 rounded-[18px] p-4 flex flex-col justify-between gap-3 hover:bg-sand-300/40 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
              >
                {media && (
                  <div className="aspect-[4/3] w-full rounded-[12px] overflow-hidden bg-cream-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageLoader({
                        src: media.src,
                        width: 480,
                        quality: 75,
                      })}
                      alt={media.alt || hit.entry.label}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                )}
                <div>
                  <p className="font-heading text-[18px] leading-snug text-cocoa-900 group-hover:text-blush-700 transition-colors">
                    {hit.entry.label}
                  </p>
                  {hit.entry.hint && (
                    <p className="mt-1 font-body text-[12px] text-cocoa-700">
                      {hit.entry.hint}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-10">
      {/* Header + Search bar */}
      <div className="max-w-2xl mx-auto text-center space-y-6">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-medium text-cocoa-900">
          {hasQuery ? `Results for “${trimmedInitial}”` : "Search"}
        </h1>

        <form onSubmit={handleSubmit} className="relative flex items-center w-full">
          <label htmlFor="search-page-input" className="sr-only">
            Search
          </label>
          <input
            id="search-page-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            suppressHydrationWarning
            className="w-full h-12 pl-5 pr-24 rounded-pill bg-sand-100 border border-cocoa-500 text-cocoa-900 placeholder:text-cocoa-500 text-base focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2 transition-colors"
          />

          <div className="absolute right-1 flex items-center gap-0.5">
            {query.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear search"
                className="size-10 flex items-center justify-center rounded-pill text-cocoa-700 hover:text-cocoa-900 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
              >
                <X size={18} strokeWidth={1.5} />
              </button>
            )}
            <button
              type="submit"
              aria-label="Submit search"
              className="size-11 shrink-0 flex items-center justify-center rounded-pill text-cocoa-900 hover:text-blush-700 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              <Search size={20} strokeWidth={1.5} />
            </button>
          </div>
        </form>

        {hasQuery && results.ageNote && (
          <p className="font-body text-[14px] text-cocoa-700">
            {results.ageNote} —{" "}
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-blush-700 underline underline-offset-4"
            >
              Chat with us on WhatsApp
            </a>
          </p>
        )}

        {hasQuery && results.didYouMean && (
          <p className="font-body text-[14px] text-cocoa-700">
            Did you mean{" "}
            <Link
              href={results.didYouMean.href}
              className="font-bold text-blush-700 underline underline-offset-4"
            >
              {results.didYouMean.label}
            </Link>
            ?
          </p>
        )}
      </div>

      {/* Results vs Empty */}
      {hasQuery && results.totalCount > 0 ? (
        <div className="space-y-10">
          {renderCardGroup("Categories", results.categories)}
          {renderCardGroup("By age", results.ages)}
          {renderCardGroup("Occasions", results.occasions)}

          {results.help.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-body font-bold text-[12px] uppercase tracking-[0.18em] text-cocoa-700">
                Help
              </h2>
              <ul className="divide-y divide-sand-300 border-y border-sand-300 max-w-2xl">
                {results.help.map((hit) => (
                  <li key={hit.entry.id}>
                    <Link
                      href={hit.entry.href}
                      className="min-h-[48px] flex items-center justify-between font-body text-[15px] font-medium text-cocoa-900 hover:text-blush-700"
                    >
                      <span>{hit.entry.label}</span>
                      <ChevronRight
                        size={16}
                        className="text-cocoa-500"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Prepared Phase 5 product grid (hidden until products exist) */}
          {products.length > 0 ? (
            <section className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2 text-xs font-semibold text-cocoa-700">
                  {["Department", "Age", "Category", "Size", "Price"].map(
                    (f) => (
                      <span
                        key={f}
                        className="px-3 py-1.5 rounded-pill border border-sand-300 bg-cream-50"
                      >
                        {f}
                      </span>
                    )
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <select
                    aria-label="Sort products"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="min-h-[40px] px-3 rounded-pill border border-sand-300 bg-cream-50 text-xs font-semibold text-cocoa-900"
                  >
                    <option value="featured">Featured</option>
                    <option value="newest">Newest</option>
                    <option value="price-asc">Price low–high</option>
                    <option value="price-desc">Price high–low</option>
                  </select>
                  <div className="inline-flex rounded-pill border border-sand-300 p-0.5">
                    {([2, 4] as const).map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setCols(n)}
                        className={cn(
                          "px-2.5 py-1 rounded-pill text-xs font-bold",
                          cols === n
                            ? "bg-cocoa-900 text-cream-50"
                            : "text-cocoa-700"
                        )}
                      >
                        {n} col
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <section className="bg-sand-100 rounded-[20px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-heading text-[22px] text-cocoa-900">
                  Products are coming soon
                </h2>
                <p className="font-body text-[14px] text-cocoa-700">
                  Can&apos;t find what you&apos;re looking for? Message us on
                  WhatsApp and we&apos;ll help you out.
                </p>
              </div>
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-6 py-3 rounded-pill bg-cocoa-900 text-cream-50 font-body font-bold text-[12px] uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 shrink-0 hover:bg-cocoa-700 transition-colors"
              >
                <MessageCircle size={16} aria-hidden="true" />
                <span>Ask on WhatsApp</span>
              </a>
            </section>
          )}
        </div>
      ) : (
        /* Empty state */
        <div className="max-w-2xl mx-auto text-center space-y-8">
          {hasQuery && !results.ageNote && (
            <p className="font-body text-[16px] text-cocoa-700">
              We couldn&apos;t find any matches for &ldquo;{trimmedInitial}&rdquo;. Try
              one of these popular searches or ask us on WhatsApp.
            </p>
          )}

          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-cocoa-700">
              Popular searches
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {popularChips.map((chip) => (
                <Link
                  key={chip.href}
                  href={chip.href}
                  className="min-h-[44px] px-4 rounded-pill border border-sand-300 text-cocoa-700 hover:text-cocoa-900 hover:border-cocoa-700 inline-flex items-center text-sm font-medium transition-colors"
                >
                  {chip.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-cocoa-700">
              Shop by age
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {ageChips.map((chip) => (
                <Link
                  key={chip.href}
                  href={chip.href}
                  className="min-h-[44px] px-4 rounded-pill bg-cream-50 border border-sand-300 text-cocoa-900 hover:bg-sand-100 inline-flex items-center text-sm font-medium transition-colors"
                >
                  {chip.label}
                </Link>
              ))}
            </div>
          </div>

          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-6 py-3 rounded-pill bg-cocoa-900 text-cream-50 font-body font-bold text-[12px] uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 hover:bg-cocoa-700 transition-colors"
          >
            <MessageCircle size={16} aria-hidden="true" />
            <span>Ask us on WhatsApp</span>
          </a>
        </div>
      )}
    </div>
  );
}
