"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeftToLine, ArrowRightToLine, SlidersHorizontal, X } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { ProductCard } from "@/components/product/ProductCard";
import { ShopLowerSections } from "@/components/shop/ShopExtras";
import { ShopMarquee } from "@/components/shop/ShopMarquee";
import { collectionsPageContent } from "@/content/pages/collections";
import { shopPageContent } from "@/content/pages/shop";
import { asset } from "@/lib/asset";
import {
  AGE_GROUPS,
  AGE_GROUP_BY_ID,
  CATEGORIES,
  COLOUR_SWATCHES,
  OCCASIONS,
  OCCASION_BY_SLUG,
  TYPE_BY_SLUG,
  getTypesForAges,
  slugifyType,
  type AgeGroupId,
  type GenderFilter,
  type ResolvedCollection,
  type SortOption,
} from "@/lib/catalog/taxonomy";
import type { SampleProduct } from "@/lib/mock/sample-products";
import { cn } from "@/lib/utils";

interface CollectionClientProps {
  mode: "shop" | "collection";
  collection?: ResolvedCollection;
  intro: string;
  allProducts: readonly SampleProduct[];
}

export function CollectionClient({
  mode,
  collection,
  intro,
  allProducts,
}: CollectionClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isShopPage = mode === "shop";
  const [visibleCount, setVisibleCount] = React.useState(12);
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [gridCols, setGridCols] = React.useState<2 | 3 | 4>(3);
  const [filterSheetOpen, setFilterSheetOpen] = React.useState(false);

  const selectedAges = React.useMemo<AgeGroupId[]>(() => {
    const raw = searchParams.get("age");
    if (raw !== null) {
      return raw
        .split(",")
        .map((s) => s.trim())
        .filter((s): s is AgeGroupId => s in AGE_GROUP_BY_ID);
    }
    return collection ? [...collection.defaults.ages] : [];
  }, [searchParams, collection]);

  const rawGenderParam = searchParams.get("gender");
  const selectedGender = React.useMemo<GenderFilter | null>(() => {
    if (rawGenderParam === "girl" || rawGenderParam === "boy") {
      return rawGenderParam;
    }
    if (rawGenderParam === "all") return null;
    if (collection?.kind === "category" && collection.category?.defaultGender) {
      // Only show as a selected filter if it came from an old-slug redirect, not on /collections/girls or /collections/boys
      if (collection.requestedSlug === collection.canonicalSlug) {
        return null;
      }
    }
    return collection?.defaults.gender ?? null;
  }, [rawGenderParam, collection]);

  const isForEveryoneSelected = rawGenderParam === "all";

  const selectedType = React.useMemo<string | null>(() => {
    const raw = searchParams.get("type");
    if (raw !== null) {
      return TYPE_BY_SLUG[raw] ?? (raw || null);
    }
    return collection?.defaults.type ?? null;
  }, [searchParams, collection]);

  const selectedOccasion = React.useMemo<string | null>(() => {
    const raw = searchParams.get("occasion");
    if (raw && raw in OCCASION_BY_SLUG) return raw;
    return null;
  }, [searchParams]);

  const selectedColour = React.useMemo<string | null>(() => {
    return searchParams.get("colour") || null;
  }, [searchParams]);

  const rawSortParam = searchParams.get("sort");
  const sortBy = React.useMemo<SortOption>(() => {
    if (
      rawSortParam === "featured" ||
      rawSortParam === "newest" ||
      rawSortParam === "price-asc" ||
      rawSortParam === "price-desc"
    ) {
      return rawSortParam;
    }
    return collection?.defaults.sort ?? "featured";
  }, [rawSortParam, collection]);

  const hasExplicitSort =
    rawSortParam !== null ||
    (collection ? collection.defaults.sort !== "featured" : false);

  const updateParams = React.useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v === null || v === "") {
          next.delete(k);
        } else {
          next.set(k, v);
        }
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      setVisibleCount(12);
    },
    [pathname, router, searchParams],
  );

  const clearAllFilters = () => {
    router.replace(pathname, { scroll: false });
    setVisibleCount(12);
  };

  // Scope products to collection (or all products on /shop)
  const scopedProducts = React.useMemo(() => {
    if (!collection) return allProducts;
    if (collection.kind === "category" && collection.category) {
      const catAges = new Set(collection.category.ages);
      const defGender = collection.category.defaultGender;
      return allProducts.filter((p) => {
        if (!p.ageGroups.some((a) => catAges.has(a))) return false;
        if (defGender && p.gender !== "unisex" && p.gender !== defGender) {
          return false;
        }
        return true;
      });
    }
    if (collection.kind === "occasion" && collection.occasion) {
      return allProducts.filter((p) =>
        p.occasions.includes(collection.occasion!.slug),
      );
    }
    if (collection.kind === "guide" && collection.guide) {
      return allProducts.filter((p) =>
        p.guides.includes(collection.guide!.slug),
      );
    }
    return allProducts;
  }, [allProducts, collection]);

  const collectionAges = React.useMemo(() => {
    if (collection?.kind === "category" && collection.category) {
      return collection.category.ages.map((id) => AGE_GROUP_BY_ID[id]);
    }
    return AGE_GROUPS;
  }, [collection]);

  const showGenderFilter = React.useMemo(() => {
    const activeAges =
      selectedAges.length > 0
        ? selectedAges
        : collectionAges.map((a) => a.id);
    return activeAges.some((id) => AGE_GROUP_BY_ID[id].hasGender);
  }, [selectedAges, collectionAges]);

  const availableTypes = React.useMemo(() => {
    const activeAges =
      selectedAges.length > 0
        ? selectedAges
        : collectionAges.map((a) => a.id);
    return getTypesForAges(activeAges, selectedGender);
  }, [selectedAges, collectionAges, selectedGender]);

  const filteredProducts = React.useMemo(() => {
    const list = scopedProducts.filter((p) => {
      if (
        selectedAges.length > 0 &&
        !selectedAges.some((a) => p.ageGroups.includes(a))
      ) {
        return false;
      }
      if (selectedGender) {
        if (p.gender !== "unisex" && p.gender !== selectedGender) {
          return false;
        }
      }
      if (selectedType && p.type !== selectedType) {
        return false;
      }
      if (selectedOccasion && !p.occasions.includes(selectedOccasion)) {
        return false;
      }
      if (
        selectedColour &&
        !p.colours.some((c) => c.toLowerCase() === selectedColour.toLowerCase())
      ) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "newest") {
      sorted.sort((a, b) => Number(b.isNew) - Number(a.isNew));
    } else if (sortBy === "price-asc") {
      sorted.sort(
        (a, b) => (a.priceSample ?? Infinity) - (b.priceSample ?? Infinity),
      );
    } else if (sortBy === "price-desc") {
      sorted.sort(
        (a, b) => (b.priceSample ?? -1) - (a.priceSample ?? -1),
      );
    }
    return sorted;
  }, [
    scopedProducts,
    selectedAges,
    selectedGender,
    selectedType,
    selectedOccasion,
    selectedColour,
    sortBy,
  ]);

  const activeFilterCount =
    selectedAges.length +
    (selectedGender ? 1 : 0) +
    (selectedType ? 1 : 0) +
    (selectedOccasion ? 1 : 0) +
    (selectedColour ? 1 : 0);

  const isBaby = collection?.canonicalSlug === "baby";
  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;
  const showLifestyleTile = filteredProducts.length >= 6;

  const desktopGridClass =
    gridCols === 2
      ? "lg:grid-cols-2"
      : gridCols === 4
        ? "lg:grid-cols-4"
        : "lg:grid-cols-3";

  const renderSidebarContent = () => (
    <div className="pb-4">
      {/* Category links in Fraunces 24px */}
      <nav aria-label="Categories" className="flex flex-col">
        <Link
          href="/shop"
          className="font-heading font-normal text-[24px] leading-[1.55] text-cocoa-900 inline-flex items-center gap-2 hover:text-blush-700 transition-colors"
        >
          {isShopPage ? (
            <span className="text-blush-500" aria-hidden="true">
              •
            </span>
          ) : null}
          <span>{collectionsPageContent.allChipLabel}</span>
        </Link>
        {CATEGORIES.map((cat) => {
          const isCurrent = collection?.canonicalSlug === cat.slug;
          return (
            <Link
              key={cat.slug}
              href={`/collections/${cat.slug}`}
              className="font-heading font-normal text-[24px] leading-[1.55] text-cocoa-900 inline-flex items-center gap-2 hover:text-blush-700 transition-colors"
            >
              {isCurrent ? (
                <span className="text-blush-500" aria-hidden="true">
                  •
                </span>
              ) : null}
              <span>{cat.title}</span>
            </Link>
          );
        })}
      </nav>

      {/* Age */}
      <div className="mt-[26px]">
        <p className="font-body font-bold text-[11px] tracking-[0.14em] uppercase text-blush-700 mb-1.5">
          {collectionsPageContent.sidebarGroups.age}
        </p>
        <div className="flex flex-col items-start">
          {collectionAges.map((age) => {
            const active = selectedAges.includes(age.id);
            return (
              <button
                key={age.id}
                type="button"
                onClick={() => {
                  const next = active
                    ? selectedAges.filter((a) => a !== age.id)
                    : [...selectedAges, age.id];
                  updateParams({
                    age: next.length > 0 ? next.join(",") : "",
                  });
                }}
                className={cn(
                  "font-body font-bold text-[11px] tracking-[0.1em] uppercase leading-[2.1] inline-flex items-center gap-1.5 cursor-pointer transition-colors",
                  active
                    ? "text-cocoa-900"
                    : "text-cocoa-700 hover:text-cocoa-900",
                )}
              >
                {active ? (
                  <span className="text-blush-500" aria-hidden="true">
                    •
                  </span>
                ) : null}
                <span>{age.chipLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Gender (6M+ only) */}
      {showGenderFilter ? (
        <div className="mt-[26px]">
          <p className="font-body font-bold text-[11px] tracking-[0.14em] uppercase text-blush-700 mb-1.5">
            {isBaby
              ? collectionsPageContent.sidebarGroups.genderBaby
              : collectionsPageContent.sidebarGroups.gender}
          </p>
          <div className="flex flex-col items-start">
            {collectionsPageContent.genderOptions.map((opt) => {
              const active =
                opt.id === "all"
                  ? isForEveryoneSelected
                  : selectedGender === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    updateParams({ gender: active ? null : opt.id })
                  }
                  className={cn(
                    "font-body font-bold text-[11px] tracking-[0.1em] uppercase leading-[2.1] inline-flex items-center gap-1.5 cursor-pointer transition-colors",
                    active
                      ? "text-cocoa-900"
                      : "text-cocoa-700 hover:text-cocoa-900",
                  )}
                >
                  {active ? (
                    <span className="text-blush-500" aria-hidden="true">
                      •
                    </span>
                  ) : null}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Type */}
      <div className="mt-[26px]">
        <p className="font-body font-bold text-[11px] tracking-[0.14em] uppercase text-blush-700 mb-1.5">
          {collectionsPageContent.sidebarGroups.type}
        </p>
        <div className="flex flex-col items-start">
          {availableTypes.map((typeLabel) => {
            const active = selectedType === typeLabel;
            return (
              <button
                key={typeLabel}
                type="button"
                onClick={() =>
                  updateParams({
                    type: active ? null : slugifyType(typeLabel),
                  })
                }
                className={cn(
                  "font-body font-bold text-[11px] tracking-[0.1em] uppercase leading-[2.1] inline-flex items-center gap-1.5 cursor-pointer text-left transition-colors",
                  active
                    ? "text-cocoa-900"
                    : "text-cocoa-700 hover:text-cocoa-900",
                )}
              >
                {active ? (
                  <span className="text-blush-500" aria-hidden="true">
                    •
                  </span>
                ) : null}
                <span>{typeLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Occasion */}
      {collection?.kind !== "occasion" ? (
        <div className="mt-[26px]">
          <p className="font-body font-bold text-[11px] tracking-[0.14em] uppercase text-blush-700 mb-1.5">
            {collectionsPageContent.sidebarGroups.occasion}
          </p>
          <div className="flex flex-col items-start">
            {OCCASIONS.map((occ) => {
              const active = selectedOccasion === occ.slug;
              return (
                <button
                  key={occ.slug}
                  type="button"
                  onClick={() =>
                    updateParams({ occasion: active ? null : occ.slug })
                  }
                  className={cn(
                    "font-body font-bold text-[11px] tracking-[0.1em] uppercase leading-[2.1] inline-flex items-center gap-1.5 cursor-pointer text-left transition-colors",
                    active
                      ? "text-cocoa-900"
                      : "text-cocoa-700 hover:text-cocoa-900",
                  )}
                >
                  {active ? (
                    <span className="text-blush-500" aria-hidden="true">
                      •
                    </span>
                  ) : null}
                  <span>{occ.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Colour (24px swatches) */}
      <div className="mt-[26px]">
        <p className="font-body font-bold text-[11px] tracking-[0.14em] uppercase text-blush-700 mb-2">
          {collectionsPageContent.sidebarGroups.colour}
        </p>
        <div className="flex flex-wrap gap-2">
          {COLOUR_SWATCHES.map((sw) => {
            const active =
              selectedColour?.toLowerCase() === sw.name.toLowerCase();
            return (
              <button
                key={sw.name}
                type="button"
                aria-label={sw.name}
                aria-pressed={active}
                title={sw.name}
                onClick={() =>
                  updateParams({ colour: active ? null : sw.name })
                }
                className={cn(
                  "w-6 h-6 rounded-full border border-cocoa-900/25 cursor-pointer transition-transform focus-visible:outline-2 focus-visible:outline-blush-700",
                  active && "ring-2 ring-cocoa-900 ring-offset-2",
                )}
                style={{ backgroundColor: sw.hex }}
              />
            );
          })}
        </div>
      </div>

      {/* Sort by */}
      <div className="mt-[26px]">
        <p className="font-body font-bold text-[11px] tracking-[0.14em] uppercase text-blush-700 mb-1.5">
          {collectionsPageContent.sidebarGroups.sort}
        </p>
        <div className="flex flex-col items-start">
          {collectionsPageContent.sortOptions.map((opt) => {
            const active = hasExplicitSort && sortBy === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateParams({ sort: active ? null : opt.id })}
                className={cn(
                  "font-body font-bold text-[11px] tracking-[0.1em] uppercase leading-[2.1] inline-flex items-center gap-1.5 cursor-pointer transition-colors",
                  active
                    ? "text-cocoa-900"
                    : "text-cocoa-700 hover:text-cocoa-900",
                )}
              >
                {active ? (
                  <span className="text-blush-500" aria-hidden="true">
                    •
                  </span>
                ) : null}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const bandImage =
    (collection
      ? collectionsPageContent.bandImageOverrides[collection.canonicalSlug]
      : undefined) ?? shopPageContent.band.image;

  return (
    <div className="bg-cream-50">
      {/* 1) TITLE BAND (light photo band, home-style transparent header) */}
      <section
        data-transparent-header={true}
        className="relative overflow-hidden bg-cream-50 min-h-[360px] lg:min-h-[420px] flex flex-col justify-end -mt-16 lg:-mt-[72px] pt-[calc(64px+26px)] px-[16px] pb-[30px] lg:pt-[calc(72px+44px)] lg:px-[48px] lg:pb-[46px]"
      >
        <Image
          src={bandImage.src}
          alt={bandImage.alt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
          style={{
            objectPosition: `${bandImage.focus?.x ?? 60}% ${bandImage.focus?.y ?? 35}%`,
          }}
        />
        {/* Cream wash overlay for contrast */}
        <div
          aria-hidden="true"
          className="lg:hidden absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, rgba(252,248,242,.55) 0%, rgba(252,248,242,.92) 55%, rgba(252,248,242,.96) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg, rgba(252,248,242,.94) 0%, rgba(252,248,242,.80) 38%, rgba(252,248,242,0) 70%)",
          }}
        />

        <div className="relative z-10 w-full max-w-[1440px] mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="font-body text-[11px] tracking-[0.12em] uppercase text-cocoa-700 flex items-center gap-1.5"
          >
            <Link href="/" className="hover:text-cocoa-900">
              {shopPageContent.breadcrumbHome}
            </Link>
            <span aria-hidden="true">/</span>
            {isShopPage ? (
              <span className="text-cocoa-900">
                {shopPageContent.breadcrumbShop}
              </span>
            ) : (
              <>
                <Link href="/shop" className="hover:text-cocoa-900">
                  {shopPageContent.breadcrumbShop}
                </Link>
                <span aria-hidden="true">/</span>
                <span className="text-cocoa-900">{collection?.title}</span>
              </>
            )}
          </nav>

          <div className="mt-4 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <h1 className="font-heading font-medium text-[46px] lg:text-[96px] leading-none tracking-[-0.02em] text-cocoa-900">
              {isShopPage ? (
                <>
                  {shopPageContent.titlePrefix}
                  <em className="italic text-blush-700">
                    {shopPageContent.titleItalic}
                  </em>
                </>
              ) : (
                collection?.title
              )}
            </h1>

            {intro ? (
              <p className="font-body text-[13.5px] leading-[1.5] text-cocoa-700 max-w-[340px] lg:text-right">
                {intro}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* 2) MOVING STRIP (MARQUEE) */}
      <ShopMarquee />

      {/* 3) CATEGORY PANELS (/shop only) */}
      {isShopPage ? (
        <section aria-label={shopPageContent.breadcrumbShop} className="w-full">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-0 w-full">
            {shopPageContent.categoryPanels.map((panel) => (
              <Link
                key={panel.slug}
                href={panel.href}
                className={cn(
                  "group relative aspect-[3/4] lg:aspect-[4/5] overflow-hidden block focus-visible:outline-2 focus-visible:outline-blush-500 focus-visible:outline-offset-[-2px]",
                  panel.bgClass || "bg-sand-100",
                )}
              >
                {panel.photo ? (
                  <Image
                    src={panel.photo}
                    alt={panel.alt}
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={asset("/brand/mascot.svg")}
                      alt={panel.alt}
                      className="w-[60%] h-auto object-contain opacity-90"
                    />
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(46,22,3,0.75) 0%, transparent 55%)",
                  }}
                />

                <div className="absolute inset-x-4 bottom-4 lg:inset-x-5 lg:bottom-5 flex items-end justify-between gap-2">
                  <div>
                    <h2 className="font-heading font-normal text-[22px] leading-tight text-cream-50">
                      {panel.title}
                    </h2>
                    <p className="mt-0.5 font-body text-[11px] tracking-[0.06em] uppercase text-cream-50/85">
                      {panel.line}
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="text-blush-500 text-[18px] leading-none transition-transform duration-300 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* 4) TOOLBAR + CHIPS */}
      <section className="pt-6 lg:pt-8">
        <Container>
          <div className="pb-3.5 border-b border-sand-300 flex items-center justify-between gap-4">
            {/* Left: desktop Hide/Show filters toggle, phone Filter (n) pill */}
            <div>
              <button
                type="button"
                onClick={() => setSidebarOpen((s) => !s)}
                className="hidden lg:inline-flex items-center gap-1.5 font-body font-bold text-[11px] tracking-[0.12em] uppercase text-cocoa-900 underline underline-offset-4 hover:text-blush-700 cursor-pointer min-h-[36px]"
              >
                {sidebarOpen ? (
                  <>
                    <ArrowLeftToLine size={14} aria-hidden="true" />
                    <span>{collectionsPageContent.hideFiltersLabel}</span>
                  </>
                ) : (
                  <>
                    <ArrowRightToLine size={14} aria-hidden="true" />
                    <span>{collectionsPageContent.showFiltersLabel}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setFilterSheetOpen(true)}
                className="lg:hidden min-h-[40px] px-4 rounded-full border border-sand-300 bg-cream-50 inline-flex items-center gap-1.5 font-body font-bold text-[11px] tracking-[0.1em] uppercase text-cocoa-900"
              >
                <SlidersHorizontal size={13} aria-hidden="true" />
                <span>
                  {collectionsPageContent.filterButtonLabel}
                  {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
                </span>
              </button>
            </div>

            {/* Centre: piece count */}
            <p className="font-body font-bold text-[11px] tracking-[0.12em] uppercase text-cocoa-500 tabular-nums">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1
                ? collectionsPageContent.piecesUnitSingular
                : collectionsPageContent.piecesUnitPlural}
            </p>

            {/* Right (desktop only): Grid 2/3/4 slider */}
            <div className="hidden lg:flex items-center gap-3">
              <label
                htmlFor="grid-cols-slider"
                className="font-body font-bold text-[11px] tracking-[0.12em] uppercase text-cocoa-700"
              >
                {collectionsPageContent.gridLabel}
              </label>
              <input
                id="grid-cols-slider"
                type="range"
                min={2}
                max={4}
                step={1}
                value={gridCols}
                onChange={(e) =>
                  setGridCols(Number(e.target.value) as 2 | 3 | 4)
                }
                aria-label={`${collectionsPageContent.gridLabel} columns`}
                className="w-20 accent-cocoa-900 cursor-pointer"
              />
            </div>
          </div>

          {/* Age chips row */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => updateParams({ age: "", gender: "all" })}
              className={cn(
                "shrink-0 min-h-[36px] px-3.5 rounded-full border font-body font-bold text-[11px] tracking-[0.1em] uppercase transition-colors cursor-pointer whitespace-nowrap",
                selectedAges.length === 0 && !selectedGender
                  ? "bg-cocoa-900 border-cocoa-900 text-cream-50"
                  : "bg-cream-50 border-sand-300 text-cocoa-900 hover:border-cocoa-700",
              )}
            >
              {collectionsPageContent.allChipLabel}
            </button>

            {collectionAges.map((age) => {
              if (isBaby && age.id === "6-12m") {
                const girlActive =
                  selectedAges.includes("6-12m") && selectedGender === "girl";
                const boyActive =
                  selectedAges.includes("6-12m") && selectedGender === "boy";
                return (
                  <React.Fragment key={age.id}>
                    <button
                      type="button"
                      onClick={() =>
                        updateParams({
                          age: girlActive ? "" : "6-12m",
                          gender: girlActive ? "all" : "girl",
                        })
                      }
                      className={cn(
                        "shrink-0 min-h-[36px] px-3.5 rounded-full border font-body font-bold text-[11px] tracking-[0.1em] uppercase transition-colors cursor-pointer whitespace-nowrap",
                        girlActive
                          ? "bg-cocoa-900 border-cocoa-900 text-cream-50"
                          : "bg-cream-50 border-sand-300 text-cocoa-900 hover:border-cocoa-700",
                      )}
                    >
                      {collectionsPageContent.babyGirl6to12Label}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateParams({
                          age: boyActive ? "" : "6-12m",
                          gender: boyActive ? "all" : "boy",
                        })
                      }
                      className={cn(
                        "shrink-0 min-h-[36px] px-3.5 rounded-full border font-body font-bold text-[11px] tracking-[0.1em] uppercase transition-colors cursor-pointer whitespace-nowrap",
                        boyActive
                          ? "bg-cocoa-900 border-cocoa-900 text-cream-50"
                          : "bg-cream-50 border-sand-300 text-cocoa-900 hover:border-cocoa-700",
                      )}
                    >
                      {collectionsPageContent.babyBoy6to12Label}
                    </button>
                  </React.Fragment>
                );
              }

              const active = selectedAges.includes(age.id);
              return (
                <button
                  key={age.id}
                  type="button"
                  onClick={() => {
                    const next = active ? [] : [age.id];
                    updateParams({
                      age: next.join(","),
                      gender: !age.hasGender ? "all" : null,
                    });
                  }}
                  className={cn(
                    "shrink-0 min-h-[36px] px-3.5 rounded-full border font-body font-bold text-[11px] tracking-[0.1em] uppercase transition-colors cursor-pointer whitespace-nowrap",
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
        </Container>
      </section>

      {/* 5 & 6) FILTER SIDEBAR + PRODUCT GRID */}
      <section className="pt-6 pb-10 lg:pt-8 lg:pb-14">
        <Container>
          <div
            className={cn(
              "grid grid-cols-1 items-start transition-all duration-300",
              sidebarOpen
                ? "lg:grid-cols-[230px_1fr] lg:gap-[40px]"
                : "lg:grid-cols-1",
            )}
          >
            {/* Desktop sidebar */}
            {sidebarOpen ? (
              <aside className="hidden lg:block">{renderSidebarContent()}</aside>
            ) : null}

            {/* Product grid */}
            <div className="min-w-0">
              {visibleProducts.length > 0 ? (
                <>
                  <div
                    className={cn(
                      "grid grid-cols-2 gap-x-[10px] gap-y-[22px] lg:gap-x-[18px] lg:gap-y-[34px]",
                      desktopGridClass,
                    )}
                  >
                    {visibleProducts.map((product, index) => (
                      <React.Fragment key={product.slug}>
                        {index === 2 && showLifestyleTile ? (
                          <div className="relative rounded-[14px] overflow-hidden bg-sand-100 aspect-[4/5] lg:aspect-auto lg:row-span-2 lg:min-h-[260px]">
                            <Image
                              src={shopPageContent.lifestyleTile.photo}
                              alt={shopPageContent.lifestyleTile.alt}
                              fill
                              sizes="(min-width: 1024px) 30vw, 45vw"
                              className="object-cover"
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-0"
                              style={{
                                background:
                                  "linear-gradient(to top, rgba(46,22,3,0.75) 0%, transparent 60%)",
                              }}
                            />
                            <p className="absolute left-4 right-4 bottom-4 lg:left-6 lg:right-6 lg:bottom-6 font-heading italic text-[17px] lg:text-[26px] leading-snug text-cream-50">
                              {shopPageContent.lifestyleTile.quote}
                            </p>
                          </div>
                        ) : null}
                        <ProductCard product={product} />
                      </React.Fragment>
                    ))}
                  </div>

                  {hasMore ? (
                    <div className="mt-10 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((c) => c + 12)}
                        className="min-h-[44px] px-7 rounded-full border-[1.5px] border-cocoa-900 text-cocoa-900 font-body font-bold text-[11px] tracking-[0.12em] uppercase hover:bg-cocoa-900 hover:text-cream-50 transition-colors cursor-pointer"
                      >
                        {collectionsPageContent.showMoreLabel}
                      </button>
                    </div>
                  ) : null}
                </>
              ) : (
                <div className="rounded-[24px] bg-sand-100 px-6 py-12 text-center">
                  <p className="font-heading font-normal text-[22px] text-cocoa-900">
                    {collectionsPageContent.emptyHeading}
                  </p>
                  {activeFilterCount > 0 ? (
                    <button
                      type="button"
                      onClick={clearAllFilters}
                      className="mt-5 min-h-[44px] px-6 rounded-full bg-cocoa-900 text-cream-50 font-body font-bold text-[11px] tracking-[0.12em] uppercase hover:bg-cocoa-700 transition-colors cursor-pointer"
                    >
                      {collectionsPageContent.clearAllLabel}
                    </button>
                  ) : null}
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* 7, 8, 9, 10) LOWER SHARED SECTIONS */}
      <ShopLowerSections
        products={allProducts}
        showGiftGuides={isShopPage || collection?.kind === "guide"}
        initialGuideSlug={collection?.guide?.slug}
      />

      {/* FAQ section (hidden when faqItems is empty) */}
      {!isShopPage && collectionsPageContent.faqItems.length > 0 ? (
        <section className="py-12 lg:py-16">
          <Container>
            <h2 className="font-heading font-normal text-[28px] lg:text-[36px] text-cocoa-900">
              {collectionsPageContent.faqHeadingPrefix}
              <em className="italic text-blush-700">
                {collectionsPageContent.faqHeadingItalic}
              </em>
            </h2>
            <div className="mt-5 divide-y divide-sand-300 max-w-[760px]">
              {collectionsPageContent.faqItems.map((item) => (
                <details key={item.question} className="py-4">
                  <summary className="font-body font-semibold text-[15px] text-cocoa-900 cursor-pointer">
                    {item.question}
                  </summary>
                  <p className="mt-2 font-body text-[14px] text-cocoa-700 leading-relaxed">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {/* Phone Filter Bottom Sheet */}
      {filterSheetOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={collectionsPageContent.filterButtonLabel}
          className="lg:hidden fixed inset-0 z-50 bg-cocoa-900/45 flex items-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFilterSheetOpen(false);
          }}
        >
          <div className="w-full max-h-[85vh] rounded-t-[24px] bg-cream-50 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-sand-300">
              <h2 className="font-heading font-normal text-[22px] text-cocoa-900">
                {collectionsPageContent.filterButtonLabel}
              </h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setFilterSheetOpen(false)}
                className="w-11 h-11 rounded-full inline-flex items-center justify-center text-cocoa-900 hover:bg-sand-100"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {renderSidebarContent()}
            </div>
            <div className="px-5 py-4 border-t border-sand-300 bg-cream-50 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  clearAllFilters();
                  setFilterSheetOpen(false);
                }}
                className="min-h-[44px] px-4 font-body font-bold text-[11px] tracking-[0.12em] uppercase text-cocoa-700 underline underline-offset-4"
              >
                {collectionsPageContent.clearAllLabel}
              </button>
              <button
                type="button"
                onClick={() => setFilterSheetOpen(false)}
                className="flex-1 min-h-[48px] px-5 rounded-full bg-cocoa-900 text-cream-50 font-body font-bold text-[11px] tracking-[0.12em] uppercase"
              >
                {collectionsPageContent.showPiecesPrefix}{" "}
                {filteredProducts.length}{" "}
                {filteredProducts.length === 1
                  ? collectionsPageContent.piecesUnitSingular
                  : collectionsPageContent.piecesUnitPlural}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
