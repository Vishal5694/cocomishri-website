"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  X,
  Clock,
  Tag,
  Calendar,
  Sparkles,
  HelpCircle,
  MessageCircle,
} from "lucide-react";
import { Panel } from "./Panel";
import { Container } from "./Container";
import { BrandImage } from "@/components/ui/BrandImage";
import { col } from "@/lib/navigation";
import { getSuggestions } from "@/lib/search/getSuggestions";
import { SEARCH_INDEX } from "@/lib/search/search-index";
import { searchSite, type SearchHit } from "@/lib/search/searchSite";
import {
  getRecentSearches,
  saveRecentSearch,
  clearRecentSearches,
} from "@/lib/search/recent";
import { siteConfig } from "@/lib/site-config";
import { useMediaQuery } from "@/lib/ui/useMediaQuery";
import type { ImageKey } from "@/lib/images";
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

const categoryTiles: {
  label: string;
  imageKey: ImageKey;
  href: string;
}[] = [
  {
    label: "New in",
    imageKey: "occasion-naming-ceremony",
    href: "/collections/baby-new-in",
  },
  {
    label: "Baby + Toddler",
    imageKey: "product-1",
    href: "/collections/baby-toddler",
  },
  {
    label: "Girls",
    imageKey: "product-6",
    href: "/collections/girls",
  },
  {
    label: "Boys",
    imageKey: "occasion-everyday-comfort",
    href: "/collections/boys",
  },
  {
    label: "Festive",
    imageKey: "occasion-festive",
    href: "/collections/festive",
  },
  {
    label: "Gift shop",
    imageKey: "gifting",
    href: "/gifting",
  },
];

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;
  const firstWord = trimmed.split(/\s+/)[0];
  if (!firstWord || firstWord.length < 2) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(firstWord.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <strong className="font-bold text-cocoa-900">
        {text.slice(idx, idx + firstWord.length)}
      </strong>
      {text.slice(idx + firstWord.length)}
    </>
  );
}

function GroupIcon({ group }: { group: SearchHit["entry"]["group"] }) {
  if (group === "age") {
    return (
      <Calendar
        size={16}
        strokeWidth={1.6}
        className="text-caramel-700 shrink-0"
        aria-hidden="true"
      />
    );
  }
  if (group === "occasion") {
    return (
      <Sparkles
        size={16}
        strokeWidth={1.6}
        className="text-blush-700 shrink-0"
        aria-hidden="true"
      />
    );
  }
  if (group === "help") {
    return (
      <HelpCircle
        size={16}
        strokeWidth={1.6}
        className="text-cocoa-700 shrink-0"
        aria-hidden="true"
      />
    );
  }
  return (
    <Tag
      size={16}
      strokeWidth={1.6}
      className="text-caramel-700 shrink-0"
      aria-hidden="true"
    />
  );
}

interface SearchPanelProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLElement | null> | HTMLElement | null;
}

export function SearchPanel({ isOpen, onClose, triggerRef }: SearchPanelProps) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [debouncedQuery, setDebouncedQuery] = React.useState("");
  const [recentSearches, setRecentSearches] = React.useState<string[]>([]);
  const [activeIndex, setActiveIndex] = React.useState(-1);
  const [prevIsOpen, setPrevIsOpen] = React.useState(isOpen);

  const inputRef = React.useRef<HTMLInputElement>(null);
  const isSmUp = useMediaQuery("(min-width: 640px)", true);
  const placeholder = isSmUp
    ? "Search rompers, kurtas, gifts, ages…"
    : "Search…";

  if (prevIsOpen !== isOpen) {
    setPrevIsOpen(isOpen);
    if (!isOpen) {
      setQuery("");
      setDebouncedQuery("");
      setActiveIndex(-1);
    }
  }

  React.useEffect(() => {
    if (isOpen) {
      setRecentSearches(getRecentSearches());
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // 120ms debounce for typing suggestions
  React.useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setDebouncedQuery("");
      setActiveIndex(-1);
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedQuery(trimmed);
      setActiveIndex(-1);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [query]);

  const results = React.useMemo(
    () => searchSite(debouncedQuery, SEARCH_INDEX),
    [debouncedQuery]
  );

  const productSuggestions = React.useMemo(
    () => getSuggestions(debouncedQuery),
    [debouncedQuery]
  );

  const flatHits = React.useMemo(
    () => [
      ...results.categories,
      ...results.ages,
      ...results.occasions,
      ...results.help,
    ],
    [results]
  );

  const commitQuery = (q: string, href?: string) => {
    const trimmed = q.trim();
    if (trimmed) {
      setRecentSearches(saveRecentSearch(trimmed));
    }
    if (href) {
      router.push(href);
    } else if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    }
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeIndex >= 0 && flatHits[activeIndex]) {
      commitQuery(debouncedQuery || query, flatHits[activeIndex].entry.href);
      return;
    }
    const trimmed = query.trim();
    if (trimmed) {
      commitQuery(trimmed);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (flatHits.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatHits.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev <= 0 ? flatHits.length - 1 : prev - 1
      );
    }
  };

  const handleReset = () => {
    setQuery("");
    setDebouncedQuery("");
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const handleClearRecent = () => {
    clearRecentSearches();
    setRecentSearches([]);
  };

  const hasTyped = debouncedQuery.length > 0;
  const listboxId = "search-suggestions-listbox";
  const activeOptionId =
    activeIndex >= 0 && flatHits[activeIndex]
      ? `search-opt-${flatHits[activeIndex].entry.id}`
      : undefined;

  const whatsAppUrl = `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(
    `Hi, I'm looking for: ${debouncedQuery || query.trim()}`
  )}`;

  let runningIndex = -1;
  const renderGroup = (title: string, hits: SearchHit[]) => {
    if (hits.length === 0) return null;
    return (
      <div className="space-y-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cocoa-700 px-2">
          {title}
        </p>
        <ul className="divide-y divide-sand-300/60">
          {hits.map((hit) => {
            runningIndex += 1;
            const idx = runningIndex;
            const isHighlighted = idx === activeIndex;
            const optId = `search-opt-${hit.entry.id}`;
            return (
              <li
                key={hit.entry.id}
                id={optId}
                role="option"
                aria-selected={isHighlighted}
              >
                <Link
                  href={hit.entry.href}
                  onClick={() => {
                    if (debouncedQuery) {
                      setRecentSearches(saveRecentSearch(debouncedQuery));
                    }
                    onClose();
                  }}
                  className={cn(
                    "min-h-[48px] sm:min-h-[44px] px-2.5 py-2 rounded-[10px] flex items-center justify-between gap-3 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
                    isHighlighted
                      ? "bg-sand-100 text-cocoa-900"
                      : "hover:bg-sand-100 text-cocoa-900"
                  )}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <GroupIcon group={hit.entry.group} />
                    <span className="font-body text-[14px] truncate">
                      <HighlightMatch
                        text={hit.entry.label}
                        query={debouncedQuery}
                      />
                    </span>
                  </span>
                  {hit.entry.hint && (
                    <span className="font-body text-[12px] text-cocoa-500 shrink-0">
                      {hit.entry.hint}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    );
  };

  return (
    <Panel
      isOpen={isOpen}
      onClose={onClose}
      titleId="search-panel-heading"
      side="top"
      triggerRef={triggerRef}
      className="fixed inset-x-0 top-0 sm:top-16 lg:top-[72px] bottom-0 sm:bottom-auto sm:max-h-[85vh] w-full bg-cream-50 border-b border-sand-300 shadow-xl overflow-y-auto"
    >
      <Container className="py-4 sm:py-6 lg:py-8 space-y-6">
        <h2 id="search-panel-heading" className="sr-only">
          Search
        </h2>

        {/* Screen reader live count */}
        <div aria-live="polite" className="sr-only">
          {hasTyped
            ? flatHits.length > 0
              ? `${flatHits.length} suggestions`
              : "No suggestions"
            : ""}
        </div>

        {/* Sticky input row */}
        <div className="sticky top-0 z-10 bg-cream-50 pt-1 pb-2">
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-b border-cocoa-900"
          >
            <label htmlFor="header-search-input" className="sr-only">
              Search
            </label>
            <input
              ref={inputRef}
              id="header-search-input"
              type="text"
              role="combobox"
              aria-expanded={hasTyped && flatHits.length > 0}
              aria-controls={listboxId}
              aria-activedescendant={activeOptionId}
              aria-autocomplete="list"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder={placeholder}
              suppressHydrationWarning
              className="flex-1 h-14 bg-transparent rounded-none text-[18px] text-cocoa-900 placeholder:text-cocoa-500 focus:outline-none"
            />

            {query.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[44px] px-2 text-sm font-semibold text-cocoa-700 hover:text-cocoa-900 underline underline-offset-4 shrink-0"
              >
                Reset
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="size-11 flex items-center justify-center rounded-pill text-cocoa-900 hover:bg-sand-100 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              <X size={22} strokeWidth={1.5} />
            </button>
          </form>
        </div>

        {/* Empty state vs Typing state */}
        {!hasTyped ? (
          <div className="space-y-8 pb-4">
            {/* YOUR RECENT SEARCHES */}
            {recentSearches.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-cocoa-700">
                    Your recent searches
                  </p>
                  <button
                    type="button"
                    onClick={handleClearRecent}
                    className="min-h-[36px] px-2 text-xs font-semibold text-cocoa-700 hover:text-cocoa-900 underline underline-offset-4"
                  >
                    Clear
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setQuery(term);
                        setDebouncedQuery(term);
                        inputRef.current?.focus();
                      }}
                      className="min-h-[44px] px-4 rounded-pill bg-sand-100 border border-sand-300 hover:border-cocoa-700 text-cocoa-900 inline-flex items-center gap-2 text-sm font-medium transition-colors"
                    >
                      <Clock
                        size={14}
                        strokeWidth={1.6}
                        className="text-cocoa-500 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{term}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* POPULAR SEARCHES */}
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-cocoa-700">
                Popular searches
              </p>
              <div className="flex flex-wrap gap-2">
                {popularChips.map((chip) => (
                  <Link
                    key={chip.href}
                    href={chip.href}
                    onClick={onClose}
                    className="min-h-[44px] px-4 rounded-pill border border-sand-300 text-cocoa-700 hover:text-cocoa-900 hover:border-cocoa-700 inline-flex items-center text-sm font-medium transition-colors select-none focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                  >
                    {chip.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* SHOP BY AGE */}
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-cocoa-700">
                Shop by age
              </p>
              <div className="flex flex-wrap gap-2">
                {ageChips.map((chip) => (
                  <Link
                    key={chip.href}
                    href={chip.href}
                    onClick={onClose}
                    className="min-h-[44px] px-4 rounded-pill bg-cream-50 border border-sand-300 text-cocoa-900 hover:bg-sand-100 inline-flex items-center text-sm font-medium transition-colors select-none focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                  >
                    {chip.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* SHOP BY CATEGORY photo tiles */}
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.1em] text-cocoa-700">
                Shop by category
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {categoryTiles.map((tile) => (
                  <Link
                    key={tile.href}
                    href={tile.href}
                    onClick={onClose}
                    className="group space-y-2 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2 rounded-[16px]"
                  >
                    <BrandImage
                      imageKey={tile.imageKey}
                      ratioOverride="4/5"
                      sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw"
                      className="w-full rounded-[16px] overflow-hidden transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <p className="font-heading text-sm font-medium text-cocoa-900 group-hover:text-blush-700 transition-colors">
                      {tile.label}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : flatHits.length === 0 ? (
          /* No results */
          <div className="space-y-6 pb-4">
            {results.ageNote ? (
              <p className="font-heading text-[20px] text-cocoa-900">
                {results.ageNote}
              </p>
            ) : (
              <p className="font-heading text-[20px] text-cocoa-900">
                We couldn&apos;t find &ldquo;{debouncedQuery}&rdquo;
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {popularChips.map((chip) => (
                <Link
                  key={chip.href}
                  href={chip.href}
                  onClick={onClose}
                  className="min-h-[44px] px-4 rounded-pill border border-sand-300 text-cocoa-700 hover:text-cocoa-900 inline-flex items-center text-sm font-medium"
                >
                  {chip.label}
                </Link>
              ))}
            </div>
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-2 font-body font-semibold text-sm text-blush-700 underline underline-offset-4"
            >
              <MessageCircle size={16} aria-hidden="true" />
              <span>Can&apos;t find it? Ask us on WhatsApp</span>
            </a>
          </div>
        ) : (
          /* Typing suggestions: Left grouped listbox + Right Products block */
          <div className="space-y-5 pb-4">
            {results.ageNote && (
              <p className="font-body text-[13px] text-cocoa-700">
                {results.ageNote}{" "}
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

            {results.didYouMean && (
              <p className="font-body text-[13px] text-cocoa-700">
                Did you mean{" "}
                <Link
                  href={results.didYouMean.href}
                  onClick={() => {
                    setRecentSearches(saveRecentSearch(debouncedQuery));
                    onClose();
                  }}
                  className="font-bold text-blush-700 underline underline-offset-4"
                >
                  {results.didYouMean.label}
                </Link>
                ?
              </p>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-6">
              <div
                id={listboxId}
                role="listbox"
                aria-label="Search suggestions"
                className="space-y-5"
              >
                {renderGroup("Categories", results.categories)}
                {renderGroup("By age", results.ages)}
                {renderGroup("Occasions", results.occasions)}
                {renderGroup("Help", results.help)}
              </div>

              {/* PRODUCTS block */}
              <div className="space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-cocoa-700">
                  Products
                </p>
                {productSuggestions.length === 0 && (
                  <div className="bg-sand-100 rounded-[16px] p-5 space-y-3">
                    <p className="font-heading text-[18px] text-cocoa-900">
                      Products are coming soon
                    </p>
                    <p className="font-body text-[13px] text-cocoa-700">
                      Browse our categories or chat with us directly for help
                      finding an outfit.
                    </p>
                    <a
                      href={whatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] inline-flex items-center gap-2 font-body font-bold text-[13px] text-blush-700 underline underline-offset-4"
                    >
                      <MessageCircle size={16} aria-hidden="true" />
                      <span>Can&apos;t find it? Ask us on WhatsApp</span>
                    </a>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-sand-300">
              <button
                type="button"
                onClick={() => commitQuery(debouncedQuery)}
                className="min-h-[44px] inline-flex items-center font-body text-[13px] font-semibold text-cocoa-700 hover:text-cocoa-900 underline underline-offset-4"
              >
                Press Enter to see all results for &ldquo;{debouncedQuery}&rdquo;
              </button>
            </div>
          </div>
        )}
      </Container>
    </Panel>
  );
}
