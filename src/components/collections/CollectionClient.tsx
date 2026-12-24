"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { ProductCard } from "@/components/product/ProductCard";
import { collectionsPageContent } from "@/content/pages/collections";
import {
  AGE_GROUPS,
  AGE_GROUP_BY_ID,
  COLOUR_SWATCHES,
  OCCASIONS,
  OCCASION_BY_SLUG,
  PRICE_BUCKETS,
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
  collection: ResolvedCollection;
  intro: string;
  allProducts: readonly SampleProduct[];
}

function CollapsibleGroup({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <div className="border-b border-sand-300/80 py-3.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="w-full min-h-[44px] flex items-center justify-between text-left font-body font-bold text-[13px] tracking-[0.06em] uppercase text-cocoa-900 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 rounded-[6px]"
      >
        <span>{title}</span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={cn(
            "text-cocoa-700 transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>
      {open ? <div className="pt-2 pb-1">{children}</div> : null}
    </div>
  );
}

export function CollectionClient({
  collection,
  intro,
  allProducts,
}: CollectionClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [visibleCount, setVisibleCount] = React.useState(12);
  const [filterSheetOpen, setFilterSheetOpen] = React.useState(false);
  const [sortSheetOpen, setSortSheetOpen] = React.useState(false);

  // Read URL params, falling back to collection.defaults when params aren't set
  const selectedAges = React.useMemo<AgeGroupId[]>(() => {
    const raw = searchParams.get("age");
    if (raw !== null) {
      return raw
        .split(",")
        .map((s) => s.trim())
        .filter((s): s is AgeGroupId => s in AGE_GROUP_BY_ID);
    }
    return [...collection.defaults.ages];
  }, [searchParams, collection.defaults.ages]);

  const selectedGender = React.useMemo<GenderFilter | null>(() => {
    const raw = searchParams.get("gender");
    if (raw === "girl" || raw === "boy") return raw;
    if (raw === "all") return null;
    return collection.defaults.gender;
  }, [searchParams, collection.defaults.gender]);

  const selectedType = React.useMemo<string | null>(() => {
    const raw = searchParams.get("type");
    if (raw !== null) {
      return TYPE_BY_SLUG[raw] ?? (raw || null);
    }
    return collection.defaults.type;
  }, [searchParams, collection.defaults.type]);

  const selectedOccasion = React.useMemo<string | null>(() => {
    const raw = searchParams.get("occasion");
    if (raw && raw in OCCASION_BY_SLUG) return raw;
    return null;
  }, [searchParams]);

  const selectedColour = React.useMemo<string | null>(() => {
    return searchParams.get("colour") || null;
  }, [searchParams]);

  const inStockOnly = searchParams.get("inStock") === "1";

  const sortBy = React.useMemo<SortOption>(() => {
    const raw = searchParams.get("sort");
    if (
      raw === "featured" ||
      raw === "newest" ||
      raw === "price-asc" ||
      raw === "price-desc"
    ) {
      return raw;
    }
    return collection.defaults.sort;
  }, [searchParams, collection.defaults.sort]);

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

  // Base products scoped to this collection
  const scopedProducts = React.useMemo(() => {
    if (collection.kind === "category" && collection.category) {
      const catAges = new Set(collection.category.ages);
      return allProducts.filter(
        (p) =>
          p.category === collection.category!.slug ||
          p.ageGroups.some((a) => catAges.has(a)),
      );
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

  // Ages available for this collection
  const collectionAges = React.useMemo(() => {
    if (collection.kind === "category" && collection.category) {
      return collection.category.ages.map((id) => AGE_GROUP_BY_ID[id]);
    }
    return AGE_GROUPS;
  }, [collection]);

  // Gender filter is only relevant when 6-12m, 1-5y, or 5-12y is active/possible
  const showGenderFilter = React.useMemo(() => {
    const activeAges =
      selectedAges.length > 0
        ? selectedAges
        : collectionAges.map((a) => a.id);
    return activeAges.some((id) => AGE_GROUP_BY_ID[id].hasGender);
  }, [selectedAges, collectionAges]);

  // Types available for the current ages + gender
  const availableTypes = React.useMemo(() => {
    const activeAges =
      selectedAges.length > 0
        ? selectedAges
        : collectionAges.map((a) => a.id);
    return getTypesForAges(activeAges, selectedGender);
  }, [selectedAges, collectionAges, selectedGender]);

  // Apply all filters + sort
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
      if (inStockOnly && !p.inStock) {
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
    inStockOnly,
    sortBy,
  ]);

  const appliedChips = React.useMemo(() => {
    const chips: { key: string; label: string; onRemove: () => void }[] = [];
    for (const ageId of selectedAges) {
      chips.push({
        key: `age-${ageId}`,
        label: AGE_GROUP_BY_ID[ageId].chipLabel,
        onRemove: () => {
          const remaining = selectedAges.filter((a) => a !== ageId);
          updateParams({
            age: remaining.length > 0 ? remaining.join(",") : "",
          });
        },
      });
    }
    if (selectedGender) {
      const genderLabel =
        collectionsPageContent.genderOptions.find(
          (g) => g.id === selectedGender,
        )?.label ?? selectedGender;
      chips.push({
        key: `gender-${selectedGender}`,
        label: genderLabel,
        onRemove: () => updateParams({ gender: "all" }),
      });
    }
    if (selectedType) {
      chips.push({
        key: `type-${selectedType}`,
        label: selectedType,
        onRemove: () => updateParams({ type: null }),
      });
    }
    if (selectedOccasion) {
      chips.push({
        key: `occ-${selectedOccasion}`,
        label: OCCASION_BY_SLUG[selectedOccasion]?.title ?? selectedOccasion,
        onRemove: () => updateParams({ occasion: null }),
      });
    }
    if (selectedColour) {
      chips.push({
        key: `col-${selectedColour}`,
        label: selectedColour,
        onRemove: () => updateParams({ colour: null }),
      });
    }
    if (inStockOnly) {
      chips.push({
        key: "stock",
        label: collectionsPageContent.inStockLabel,
        onRemove: () => updateParams({ inStock: null }),
      });
    }
    return chips;
  }, [
    selectedAges,
    selectedGender,
    selectedType,
    selectedOccasion,
    selectedColour,
    inStockOnly,
    updateParams,
  ]);

  const activeFilterCount = appliedChips.length;
  const activeSortLabel =
    collectionsPageContent.sortOptions.find((s) => s.id === sortBy)?.label ??
    collectionsPageContent.sortOptions[0].label;

  const isBaby = collection.canonicalSlug === "baby";
  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  const renderSidebarFilters = () => (
    <div>
      {/* Age */}
      <CollapsibleGroup title={collectionsPageContent.sidebarGroups.age}>
        <div className="flex flex-col gap-1">
          {collectionAges.map((age) => {
            const checked = selectedAges.includes(age.id);
            return (
              <label
                key={age.id}
                className="min-h-[40px] flex items-center gap-2.5 font-body text-[14px] text-cocoa-900 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => {
                    const next = checked
                      ? selectedAges.filter((a) => a !== age.id)
                      : [...selectedAges, age.id];
                    updateParams({
                      age: next.length > 0 ? next.join(",") : "",
                    });
                  }}
                  className="w-4 h-4 accent-cocoa-900 rounded"
                />
                <span>
                  {age.chipLabel}{" "}
                  <span className="text-cocoa-500 text-[12px]">
                    ({age.smallLabel})
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </CollapsibleGroup>

      {/* Gender (only when relevant) */}
      {showGenderFilter ? (
        <CollapsibleGroup
          title={
            isBaby
              ? collectionsPageContent.sidebarGroups.genderBaby
              : collectionsPageContent.sidebarGroups.gender
          }
        >
          <div className="flex flex-col gap-1">
            {collectionsPageContent.genderOptions.map((opt) => {
              const isSelected =
                opt.id === "all"
                  ? selectedGender === null
                  : selectedGender === opt.id;
              return (
                <label
                  key={opt.id}
                  className="min-h-[40px] flex items-center gap-2.5 font-body text-[14px] text-cocoa-900 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="collection-gender"
                    checked={isSelected}
                    onChange={() => updateParams({ gender: opt.id })}
                    className="w-4 h-4 accent-cocoa-900"
                  />
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>
        </CollapsibleGroup>
      ) : null}

      {/* Type */}
      <CollapsibleGroup title={collectionsPageContent.sidebarGroups.type}>
        <div className="flex flex-col gap-1">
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
                  "min-h-[38px] px-2.5 rounded-[10px] text-left font-body text-[14px] transition-colors cursor-pointer",
                  active
                    ? "bg-cocoa-900 text-cream-50 font-semibold"
                    : "text-cocoa-900 hover:bg-sand-100",
                )}
              >
                {typeLabel}
              </button>
            );
          })}
        </div>
      </CollapsibleGroup>

      {/* Occasion */}
      {collection.kind !== "occasion" ? (
        <CollapsibleGroup
          title={collectionsPageContent.sidebarGroups.occasion}
          defaultOpen={false}
        >
          <div className="flex flex-col gap-1">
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
                    "min-h-[38px] px-2.5 rounded-[10px] text-left font-body text-[14px] transition-colors cursor-pointer",
                    active
                      ? "bg-cocoa-900 text-cream-50 font-semibold"
                      : "text-cocoa-900 hover:bg-sand-100",
                  )}
                >
                  {occ.title}
                </button>
              );
            })}
          </div>
        </CollapsibleGroup>
      ) : null}

      {/* Colour */}
      <CollapsibleGroup title={collectionsPageContent.sidebarGroups.colour}>
        <div className="flex flex-wrap gap-2.5 pt-1">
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
                  "w-8 h-8 rounded-full flex items-center justify-center transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700",
                  active && "ring-2 ring-cocoa-900 ring-offset-2",
                )}
              >
                <span
                  className="w-6 h-6 rounded-full border border-cocoa-900/25 block"
                  style={{ backgroundColor: sw.hex }}
                />
              </button>
            );
          })}
        </div>
      </CollapsibleGroup>

      {/* Price (hidden when PRICE_BUCKETS is empty) */}
      {PRICE_BUCKETS.length > 0 ? (
        <CollapsibleGroup title={collectionsPageContent.sidebarGroups.price}>
          <div />
        </CollapsibleGroup>
      ) : null}

      {/* Availability */}
      <CollapsibleGroup
        title={collectionsPageContent.sidebarGroups.availability}
      >
        <label className="min-h-[40px] flex items-center gap-2.5 font-body text-[14px] text-cocoa-900 cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={() =>
              updateParams({ inStock: inStockOnly ? null : "1" })
            }
            className="w-4 h-4 accent-cocoa-900 rounded"
          />
          <span>{collectionsPageContent.inStockLabel}</span>
        </label>
      </CollapsibleGroup>
    </div>
  );

  return (
    <div className="bg-cream-50 pb-16 lg:pb-24">
      {/* Header: Breadcrumb + H1 + intro */}
      <section className="pt-6 pb-5 lg:pt-10 lg:pb-8">
        <Container>
          <nav
            aria-label="Breadcrumb"
            className="font-body text-[12px] text-cocoa-500 flex items-center gap-1.5"
          >
            <Link href="/" className="hover:text-cocoa-900">
              {collectionsPageContent.breadcrumbHome}
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/shop" className="hover:text-cocoa-900">
              {collectionsPageContent.breadcrumbShop}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-cocoa-900">{collection.title}</span>
          </nav>

          <h1 className="mt-2 font-heading font-normal text-[36px] lg:text-[54px] leading-[1.08] tracking-[-0.015em] text-cocoa-900">
            {collection.title}
          </h1>
          {intro ? (
            <p className="mt-2.5 font-body text-[15px] lg:text-[17px] text-cocoa-700 max-w-[580px]">
              {intro}
            </p>
          ) : null}

          {/* Row 1 chips: Ages */}
          <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => updateParams({ age: "", gender: "all" })}
              className={cn(
                "shrink-0 min-h-[40px] lg:min-h-[40px] px-4 rounded-full border-[1.5px] font-body text-[14px] transition-colors cursor-pointer whitespace-nowrap",
                selectedAges.length === 0 && !selectedGender
                  ? "bg-cocoa-900 border-cocoa-900 text-cream-50 font-semibold"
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
                        "shrink-0 min-h-[40px] px-4 rounded-full border-[1.5px] font-body text-[14px] transition-colors cursor-pointer whitespace-nowrap",
                        girlActive
                          ? "bg-cocoa-900 border-cocoa-900 text-cream-50 font-semibold"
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
                        "shrink-0 min-h-[40px] px-4 rounded-full border-[1.5px] font-body text-[14px] transition-colors cursor-pointer whitespace-nowrap",
                        boyActive
                          ? "bg-cocoa-900 border-cocoa-900 text-cream-50 font-semibold"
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
                    "shrink-0 min-h-[40px] px-4 rounded-full border-[1.5px] font-body text-[14px] transition-colors cursor-pointer whitespace-nowrap",
                    active
                      ? "bg-cocoa-900 border-cocoa-900 text-cream-50 font-semibold"
                      : "bg-cream-50 border-sand-300 text-cocoa-900 hover:border-cocoa-700",
                  )}
                >
                  {age.chipLabel}
                </button>
              );
            })}
          </div>

          {/* Row 2 chips: Types */}
          <div className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
                    "shrink-0 min-h-[40px] px-4 rounded-full border-[1.5px] font-body text-[14px] transition-colors cursor-pointer whitespace-nowrap",
                    active
                      ? "bg-cocoa-900 border-cocoa-900 text-cream-50 font-semibold"
                      : "bg-cream-50 border-sand-300 text-cocoa-900 hover:border-cocoa-700",
                  )}
                >
                  {typeLabel}
                </button>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Phone sticky Filter / Sort bar */}
      <div className="lg:hidden sticky top-16 z-20 bg-cream-50/95 backdrop-blur-sm border-y border-sand-300/70 py-2.5">
        <Container>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setFilterSheetOpen(true)}
              className="min-h-[44px] px-4 rounded-full border-[1.5px] border-sand-300 bg-cream-50 inline-flex items-center justify-center gap-2 font-body font-semibold text-[14px] text-cocoa-900"
            >
              <SlidersHorizontal size={15} aria-hidden="true" />
              <span>
                {collectionsPageContent.filterButtonLabel}
                {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSortSheetOpen(true)}
              className="min-h-[44px] px-4 rounded-full border-[1.5px] border-sand-300 bg-cream-50 inline-flex items-center justify-center gap-1.5 font-body font-semibold text-[14px] text-cocoa-900 truncate"
            >
              <span className="truncate">
                {collectionsPageContent.sortButtonPrefix} {activeSortLabel}
              </span>
              <ChevronDown size={15} aria-hidden="true" className="shrink-0" />
            </button>
          </div>
        </Container>
      </div>

      {/* Main content: Desktop sidebar + grid */}
      <section className="pt-5 lg:pt-2">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] lg:gap-9 items-start">
            {/* Desktop sidebar */}
            <aside className="hidden lg:block sticky top-24">
              {renderSidebarFilters()}
            </aside>

            {/* Right: applied pills + count + sort + grid */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
                <p className="font-body text-[14px] text-cocoa-700 tabular-nums">
                  {filteredProducts.length}{" "}
                  {filteredProducts.length === 1
                    ? collectionsPageContent.piecesUnitSingular
                    : collectionsPageContent.piecesUnitPlural}
                </p>

                {/* Desktop sort pill */}
                <div className="hidden lg:flex items-center gap-2">
                  <label
                    htmlFor="collection-sort-select"
                    className="font-body text-[13px] text-cocoa-700"
                  >
                    {collectionsPageContent.sortButtonPrefix}
                  </label>
                  <select
                    id="collection-sort-select"
                    value={sortBy}
                    onChange={(e) => updateParams({ sort: e.target.value })}
                    className="min-h-[40px] rounded-full border-[1.5px] border-sand-300 bg-cream-50 px-4 font-body font-semibold text-[13.5px] text-cocoa-900 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700"
                  >
                    {collectionsPageContent.sortOptions.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Applied filter pills */}
              {appliedChips.length > 0 ? (
                <div className="pb-5 flex flex-wrap items-center gap-2">
                  {appliedChips.map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      onClick={chip.onRemove}
                      className="min-h-[36px] px-3 py-1 rounded-full bg-blush-100 text-cocoa-900 inline-flex items-center gap-1.5 font-body text-[13px] hover:bg-blush-500/25 transition-colors cursor-pointer"
                    >
                      <span>{chip.label}</span>
                      <X size={13} aria-hidden="true" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="min-h-[36px] px-2 font-body font-semibold text-[13px] text-blush-700 underline underline-offset-4 hover:text-cocoa-900 cursor-pointer"
                  >
                    {collectionsPageContent.clearAllLabel}
                  </button>
                </div>
              ) : null}

              {/* Product grid or empty state */}
              {visibleProducts.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 lg:grid-cols-3 min-[1440px]:grid-cols-4 gap-x-[10px] gap-y-[16px] lg:gap-x-[18px] lg:gap-y-[28px]">
                    {visibleProducts.map((product) => (
                      <ProductCard key={product.slug} product={product} />
                    ))}
                  </div>

                  {hasMore ? (
                    <div className="mt-10 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((c) => c + 12)}
                        className="min-h-[44px] px-7 rounded-full border-[1.5px] border-cocoa-900 text-cocoa-900 font-body font-semibold text-[14px] hover:bg-cocoa-900 hover:text-cream-50 transition-colors cursor-pointer"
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
                      className="mt-5 min-h-[44px] px-6 rounded-full bg-cocoa-900 text-cream-50 font-body font-semibold text-[14px] hover:bg-cocoa-700 transition-colors cursor-pointer"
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

      {/* FAQ section (hidden when faqItems is empty) */}
      {collectionsPageContent.faqItems.length > 0 ? (
        <section className="pt-14 lg:pt-20">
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
            <div className="flex-1 overflow-y-auto px-5 py-2">
              {renderSidebarFilters()}
            </div>
            <div className="px-5 py-4 border-t border-sand-300 bg-cream-50 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  clearAllFilters();
                  setFilterSheetOpen(false);
                }}
                className="min-h-[44px] px-4 font-body font-semibold text-[14px] text-cocoa-700 underline underline-offset-4"
              >
                {collectionsPageContent.clearAllLabel}
              </button>
              <button
                type="button"
                onClick={() => setFilterSheetOpen(false)}
                className="flex-1 min-h-[48px] px-5 rounded-full bg-cocoa-900 text-cream-50 font-body font-semibold text-[14px]"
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

      {/* Phone Sort Bottom Sheet */}
      {sortSheetOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sort"
          className="lg:hidden fixed inset-0 z-50 bg-cocoa-900/45 flex items-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSortSheetOpen(false);
          }}
        >
          <div className="w-full rounded-t-[24px] bg-cream-50 p-5">
            <div className="flex items-center justify-between pb-3 border-b border-sand-300">
              <h2 className="font-heading font-normal text-[20px] text-cocoa-900">
                {collectionsPageContent.sortButtonPrefix}
              </h2>
              <button
                type="button"
                aria-label="Close sort"
                onClick={() => setSortSheetOpen(false)}
                className="w-11 h-11 rounded-full inline-flex items-center justify-center text-cocoa-900 hover:bg-sand-100"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="pt-2 flex flex-col gap-1">
              {collectionsPageContent.sortOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    updateParams({ sort: opt.id });
                    setSortSheetOpen(false);
                  }}
                  className={cn(
                    "min-h-[48px] px-4 rounded-[14px] text-left font-body text-[15px]",
                    sortBy === opt.id
                      ? "bg-cocoa-900 text-cream-50 font-semibold"
                      : "text-cocoa-900 hover:bg-sand-100",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
