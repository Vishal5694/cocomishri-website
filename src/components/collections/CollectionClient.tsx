"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown, ChevronDown, LayoutGrid, X } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { ProductCard } from "@/components/product/ProductCard";
import { ShopCategories } from "@/components/shop/ShopCategories";
import { ShopLowerSections } from "@/components/shop/ShopExtras";
import { ShopHero } from "@/components/shop/ShopHero";
import { ShopMarquee } from "@/components/shop/ShopMarquee";
import { ShopTheLookBanner } from "@/components/shop/ShopTheLookBanner";
import { collectionsPageContent } from "@/content/pages/collections";
import { shopPageContent } from "@/content/pages/shop";
import {
  AGE_GROUPS,
  AGE_GROUP_BY_ID,
  CATEGORIES,
  COLOUR_SWATCHES,
  OCCASIONS,
  OCCASION_BY_SLUG,
  TYPE_BY_SLUG,
  getSizesForAges,
  getTypesForAges,
  type AgeGroupId,
  type CategorySlug,
  type GenderFilter,
  type ResolvedCollection,
  type SortOption,
} from "@/lib/catalog/taxonomy";
import type { SampleProduct } from "@/lib/mock/sample-products";
import { cn } from "@/lib/utils";

type FilterKey =
  | "age"
  | "type"
  | "occasion"
  | "colour"
  | "size"
  | "gender"
  | "sort";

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
  const [gridCols, setGridCols] = React.useState<3 | 4>(4);
  const [openFilter, setOpenFilter] = React.useState<FilterKey | null>(null);
  const [stickyTop, setStickyTop] = React.useState(0);
  const [dropdownPos, setDropdownPos] = React.useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);
  const barRef = React.useRef<HTMLDivElement>(null);
  const gridSectionRef = React.useRef<HTMLDivElement>(null);
  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const triggerRefs = React.useRef<Partial<Record<FilterKey, HTMLButtonElement | null>>>({});

  React.useEffect(() => {
    const updateStickyTop = () => {
      const header = document.querySelector("header");
      if (!header) {
        setStickyTop(0);
        return;
      }
      const bottom = Math.max(0, Math.round(header.getBoundingClientRect().bottom));
      setStickyTop(bottom);
    };
    updateStickyTop();
    window.addEventListener("scroll", updateStickyTop, { passive: true });
    window.addEventListener("resize", updateStickyTop, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateStickyTop);
      window.removeEventListener("resize", updateStickyTop);
    };
  }, []);

  const updateDropdownPosition = React.useCallback((key: FilterKey | null) => {
    if (!key || typeof window === "undefined" || window.innerWidth < 1024) {
      setDropdownPos(null);
      return;
    }
    const trigger = triggerRefs.current[key];
    if (!trigger) {
      setDropdownPos(null);
      return;
    }
    const barRect = barRef.current?.getBoundingClientRect();
    const gridRect = gridSectionRef.current?.getBoundingClientRect();
    if (
      barRect &&
      (barRect.bottom < 0 || barRect.top > window.innerHeight)
    ) {
      setOpenFilter(null);
      return;
    }
    if (gridRect && barRect && gridRect.bottom < barRect.bottom) {
      setOpenFilter(null);
      return;
    }
    const rect = trigger.getBoundingClientRect();
    const width = key === "sort" ? 240 : 300;
    const left =
      key === "sort"
        ? Math.max(16, rect.right - width)
        : Math.min(rect.left, window.innerWidth - width - 16);
    setDropdownPos({
      top: rect.bottom + 8,
      left,
      width,
    });
  }, []);

  React.useEffect(() => {
    updateDropdownPosition(openFilter);
    if (!openFilter) return;
    const onScrollOrResize = () => updateDropdownPosition(openFilter);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenFilter(null);
    };
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        window.innerWidth >= 1024 &&
        !barRef.current?.contains(target) &&
        !dropdownRef.current?.contains(target)
      ) {
        setOpenFilter(null);
      }
    };
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [openFilter, updateDropdownPosition]);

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

  const selectedSizes = React.useMemo<string[]>(() => {
    const raw = searchParams.get("size");
    if (!raw) return [];
    return raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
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
    setOpenFilter(null);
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

  const availableSizes = React.useMemo(() => {
    const activeAges =
      selectedAges.length > 0
        ? selectedAges
        : collectionAges.map((a) => a.id);
    return getSizesForAges(activeAges);
  }, [selectedAges, collectionAges]);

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
      if (
        selectedSizes.length > 0 &&
        !selectedSizes.some((s) => p.sizes.includes(s))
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
    selectedSizes,
    sortBy,
  ]);

  const activeFilterCount =
    selectedAges.length +
    (selectedGender ? 1 : 0) +
    (selectedType ? 1 : 0) +
    (selectedOccasion ? 1 : 0) +
    (selectedColour ? 1 : 0) +
    selectedSizes.length;

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;

  const productsById = React.useMemo(
    () => Object.fromEntries(allProducts.map((p) => [p.id, p])),
    [allProducts],
  );

  const matchingLooks = React.useMemo(() => {
    const filteredIds = new Set(filteredProducts.map((p) => p.id));
    return shopPageContent.looks.filter(
      (look) =>
        look.hotspots.length > 0 &&
        look.hotspots.every((spot) => filteredIds.has(spot.productId)),
    );
  }, [filteredProducts]);

  const desktopGridClass = gridCols === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4";

  const currentSortLabel =
    collectionsPageContent.sortOptions.find((o) => o.id === sortBy)?.label ??
    collectionsPageContent.sortOptions[0].label;

  const heroPhotos = collection
    ? (collectionsPageContent.heroPhotoOverrides[collection.canonicalSlug] ?? [
        collectionsPageContent.defaultHeroPhoto,
      ])
    : shopPageContent.hero.photos;

  const heroTitle = isShopPage
    ? shopPageContent.hero.title
    : (collection?.title ?? shopPageContent.hero.title);

  const heroIntro1 = isShopPage
    ? shopPageContent.hero.introLine1
    : intro || shopPageContent.hero.introLine1;

  const heroIntro2 = isShopPage
    ? shopPageContent.hero.introLine2
    : collectionsPageContent.heroTestLine;

  const categoryCounts = React.useMemo<Record<CategorySlug, number>>(() => {
    const out: Record<CategorySlug, number> = {
      baby: 0,
      toddler: 0,
      girls: 0,
      boys: 0,
    };
    for (const cat of CATEGORIES) {
      const catAges = new Set(cat.ages);
      out[cat.slug] = allProducts.filter((p) => {
        if (!p.ageGroups.some((a) => catAges.has(a))) return false;
        if (
          cat.defaultGender &&
          p.gender !== "unisex" &&
          p.gender !== cat.defaultGender
        ) {
          return false;
        }
        return true;
      }).length;
    }
    return out;
  }, [allProducts]);

  const renderFilterOptions = (key: FilterKey) => {
    if (key === "age") {
      return (
        <div className="flex flex-wrap gap-2">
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
                    age: next.length > 0 ? next.join(",") : null,
                  });
                }}
                className={cn(
                  "min-h-[36px] px-3.5 rounded-full border font-body font-semibold text-[12px] transition-colors cursor-pointer",
                  active
                    ? "bg-cocoa-900 text-cream-50 border-cocoa-900"
                    : "bg-cream-50 text-cocoa-900 border-sand-300 hover:border-cocoa-900",
                )}
              >
                {age.chipLabel}
              </button>
            );
          })}
        </div>
      );
    }

    if (key === "type") {
      return (
        <div className="flex flex-wrap gap-2 max-h-[260px] overflow-y-auto">
          {availableTypes.map((typeName) => {
            const active = selectedType === typeName;
            return (
              <button
                key={typeName}
                type="button"
                onClick={() =>
                  updateParams({ type: active ? null : typeName })
                }
                className={cn(
                  "min-h-[36px] px-3.5 rounded-full border font-body font-semibold text-[12px] transition-colors cursor-pointer",
                  active
                    ? "bg-cocoa-900 text-cream-50 border-cocoa-900"
                    : "bg-cream-50 text-cocoa-900 border-sand-300 hover:border-cocoa-900",
                )}
              >
                {typeName}
              </button>
            );
          })}
        </div>
      );
    }

    if (key === "occasion") {
      return (
        <div className="flex flex-wrap gap-2">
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
                  "min-h-[36px] px-3.5 rounded-full border font-body font-semibold text-[12px] transition-colors cursor-pointer",
                  active
                    ? "bg-cocoa-900 text-cream-50 border-cocoa-900"
                    : "bg-cream-50 text-cocoa-900 border-sand-300 hover:border-cocoa-900",
                )}
              >
                {occ.title}
              </button>
            );
          })}
        </div>
      );
    }

    if (key === "colour") {
      return (
        <div className="flex flex-wrap gap-2.5">
          {COLOUR_SWATCHES.map((sw) => {
            const active =
              selectedColour?.toLowerCase() === sw.name.toLowerCase();
            return (
              <button
                key={sw.name}
                type="button"
                onClick={() =>
                  updateParams({ colour: active ? null : sw.name })
                }
                className={cn(
                  "min-h-[36px] pl-2 pr-3 rounded-full border inline-flex items-center gap-2 font-body font-semibold text-[12px] transition-colors cursor-pointer",
                  active
                    ? "bg-cocoa-900 text-cream-50 border-cocoa-900"
                    : "bg-cream-50 text-cocoa-900 border-sand-300 hover:border-cocoa-900",
                )}
              >
                <span
                  className="w-4 h-4 rounded-full border border-cocoa-900/20 shrink-0"
                  style={{ backgroundColor: sw.hex }}
                  aria-hidden="true"
                />
                <span>{sw.name}</span>
              </button>
            );
          })}
        </div>
      );
    }

    if (key === "size") {
      return (
        <div className="flex flex-wrap gap-2">
          {availableSizes.map((size) => {
            const active = selectedSizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                onClick={() => {
                  const next = active
                    ? selectedSizes.filter((s) => s !== size)
                    : [...selectedSizes, size];
                  updateParams({
                    size: next.length > 0 ? next.join(",") : null,
                  });
                }}
                className={cn(
                  "min-h-[36px] px-3.5 rounded-full border font-body font-semibold text-[12px] transition-colors cursor-pointer",
                  active
                    ? "bg-cocoa-900 text-cream-50 border-cocoa-900"
                    : "bg-cream-50 text-cocoa-900 border-sand-300 hover:border-cocoa-900",
                )}
              >
                {size}
              </button>
            );
          })}
        </div>
      );
    }

    if (key === "gender") {
      return (
        <div className="flex flex-wrap gap-2">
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
                  "min-h-[36px] px-3.5 rounded-full border font-body font-semibold text-[12px] transition-colors cursor-pointer",
                  active
                    ? "bg-cocoa-900 text-cream-50 border-cocoa-900"
                    : "bg-cream-50 text-cocoa-900 border-sand-300 hover:border-cocoa-900",
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-1">
        {collectionsPageContent.sortOptions.map((opt) => {
          const active = sortBy === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                updateParams({ sort: opt.id === "featured" ? null : opt.id });
                setOpenFilter(null);
              }}
              className={cn(
                "w-full text-left px-3 py-2 rounded-[10px] font-body text-[13px] transition-colors cursor-pointer",
                active
                  ? "bg-cocoa-900 text-cream-50 font-bold"
                  : "text-cocoa-900 hover:bg-sand-100",
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    );
  };

  const clearGroup = (key: FilterKey) => {
    if (key === "age") updateParams({ age: null });
    else if (key === "type") updateParams({ type: null });
    else if (key === "occasion") updateParams({ occasion: null });
    else if (key === "colour") updateParams({ colour: null });
    else if (key === "size") updateParams({ size: null });
    else if (key === "gender") updateParams({ gender: null });
    else if (key === "sort") updateParams({ sort: null });
  };

  const filterPills: { key: FilterKey; label: string; count: number }[] = [
    {
      key: "age",
      label: collectionsPageContent.sidebarGroups.age,
      count: selectedAges.length,
    },
    {
      key: "type",
      label: collectionsPageContent.sidebarGroups.type,
      count: selectedType ? 1 : 0,
    },
    {
      key: "occasion",
      label: collectionsPageContent.sidebarGroups.occasion,
      count: selectedOccasion ? 1 : 0,
    },
    {
      key: "colour",
      label: collectionsPageContent.sidebarGroups.colour,
      count: selectedColour ? 1 : 0,
    },
    {
      key: "size",
      label: collectionsPageContent.sidebarGroups.size,
      count: selectedSizes.length,
    },
    ...(showGenderFilter
      ? [
          {
            key: "gender" as const,
            label: collectionsPageContent.sidebarGroups.gender,
            count: selectedGender || isForEveryoneSelected ? 1 : 0,
          },
        ]
      : []),
  ];

  const filterSheetTitle =
    openFilter === "sort"
      ? collectionsPageContent.sidebarGroups.sort
      : filterPills.find((p) => p.key === openFilter)?.label ?? "";

  return (
    <div className="bg-cream-50">
      {/* 1) GIANT TYPE WITH PHOTO INSIDE (Option E+) */}
      <ShopHero
        isShopPage={isShopPage}
        title={heroTitle}
        introLine1={heroIntro1}
        introLine2={heroIntro2}
        photos={heroPhotos}
        ages={collectionAges}
        selectedAges={selectedAges}
        onSelectAge={(ageId) => {
          const active = selectedAges.includes(ageId);
          const next = active ? [] : [ageId];
          updateParams({
            age: next.join(","),
            gender: !AGE_GROUP_BY_ID[ageId].hasGender ? "all" : null,
          });
        }}
        onSelectNewIn={() => updateParams({ sort: "newest" })}
        pieceCount={filteredProducts.length}
        showGiftGuides={isShopPage || collection?.kind === "guide"}
      />

      {/* 2) MOVING STRIP (MARQUEE) */}
      <ShopMarquee />

      {/* 3) EXPANDING PANELS WITH HEIGHT RULER (/shop only) */}
      {isShopPage ? <ShopCategories counts={categoryCounts} /> : null}

      {/* 4) STICKY FILTER BAR + 4-COL GRID */}
      <div id="collection-grid" ref={gridSectionRef} className="relative">
        {/* Sticky filter bar */}
        <div
          ref={barRef}
          className="sticky z-30 bg-cream-50 border-b border-sand-300 py-3 transition-[top] duration-150"
          style={{ top: stickyTop }}
        >
          <Container>
            <div className="flex items-center justify-between gap-2 lg:gap-3">
              {/* Left: Filter pills (horizontal scroll + right fade on phone, overflow-visible on desktop) */}
              <div className="relative flex-1 min-w-0 lg:flex-initial">
                <div className="flex items-center gap-2 overflow-x-auto lg:overflow-visible no-scrollbar py-[2px] px-[2px] pr-8 lg:pr-[2px]">
                  {filterPills.map((pill) => {
                    const isOpen = openFilter === pill.key;
                    const hasActive = pill.count > 0;
                    return (
                      <div key={pill.key} className="relative shrink-0">
                        <button
                          ref={(el) => {
                            triggerRefs.current[pill.key] = el;
                          }}
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() =>
                            setOpenFilter((cur) =>
                              cur === pill.key ? null : pill.key,
                            )
                          }
                          className={cn(
                            "min-h-[36px] px-3.5 rounded-full border inline-flex items-center gap-1.5 font-body font-bold text-[12px] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blush-700",
                            hasActive || isOpen
                              ? "bg-cocoa-900 text-cream-50 border-cocoa-900"
                              : "bg-cream-50 text-cocoa-900 border-sand-300 hover:border-cocoa-900",
                          )}
                        >
                          <span>{pill.label}</span>
                          {pill.count > 0 ? (
                            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-blush-500 text-cream-50 font-body font-bold text-[10px] inline-flex items-center justify-center tabular-nums">
                              {pill.count}
                            </span>
                          ) : (
                            <ChevronDown size={13} aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div
                  aria-hidden="true"
                  className="lg:hidden pointer-events-none absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-cream-50 to-transparent"
                />
              </div>

              {/* Right: Piece count (desktop), Sort (icon on phone, pill on desktop), Grid toggle (desktop) */}
              <div className="flex items-center gap-2 lg:gap-3 shrink-0">
                <p className="hidden lg:block font-body font-bold text-[11px] tracking-[0.12em] uppercase text-cocoa-500 tabular-nums whitespace-nowrap">
                  {filteredProducts.length}{" "}
                  {filteredProducts.length === 1
                    ? collectionsPageContent.piecesUnitSingular
                    : collectionsPageContent.piecesUnitPlural}
                </p>

                {/* Phone round Sort icon button */}
                <button
                  type="button"
                  aria-label={`${collectionsPageContent.sortButtonPrefix} ${currentSortLabel}`}
                  aria-expanded={openFilter === "sort"}
                  onClick={() =>
                    setOpenFilter((cur) => (cur === "sort" ? null : "sort"))
                  }
                  className={cn(
                    "lg:hidden w-10 h-10 rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer",
                    sortBy !== "featured" || openFilter === "sort"
                      ? "bg-cocoa-900 text-cream-50 border-cocoa-900"
                      : "bg-cream-50 text-cocoa-900 border-sand-300",
                  )}
                >
                  <ArrowUpDown size={16} aria-hidden="true" />
                </button>

                {/* Desktop Sort pill button */}
                <div className="hidden lg:block relative">
                  <button
                    ref={(el) => {
                      triggerRefs.current.sort = el;
                    }}
                    type="button"
                    aria-expanded={openFilter === "sort"}
                    onClick={() =>
                      setOpenFilter((cur) => (cur === "sort" ? null : "sort"))
                    }
                    className="min-h-[36px] px-3 rounded-full border border-sand-300 bg-cream-50 hover:border-cocoa-900 inline-flex items-center gap-1.5 font-body font-bold text-[11px] tracking-[0.06em] uppercase text-cocoa-900 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blush-700"
                  >
                    <span>
                      {collectionsPageContent.sortButtonPrefix} {currentSortLabel}
                    </span>
                    <ChevronDown size={13} aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setGridCols((c) => (c === 4 ? 3 : 4))}
                  aria-label={`${collectionsPageContent.gridLabel}: ${gridCols}`}
                  className="hidden lg:inline-flex min-h-[36px] px-3 rounded-full border border-sand-300 bg-cream-50 hover:border-cocoa-900 items-center gap-1.5 font-body font-bold text-[11px] tracking-[0.08em] uppercase text-cocoa-900 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blush-700"
                >
                  <LayoutGrid size={13} aria-hidden="true" />
                  <span>
                    {collectionsPageContent.gridLabel} {gridCols}
                  </span>
                </button>
              </div>
            </div>

            {/* Applied filter pills */}
            {activeFilterCount > 0 || hasExplicitSort ? (
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                {selectedAges.map((ageId) => (
                  <button
                    key={ageId}
                    type="button"
                    onClick={() => {
                      const next = selectedAges.filter((a) => a !== ageId);
                      updateParams({
                        age: next.length > 0 ? next.join(",") : null,
                      });
                    }}
                    className="rounded-full bg-blush-100 text-cocoa-900 px-3 py-1 font-body font-semibold text-[12px] inline-flex items-center gap-1.5 hover:bg-blush-200 cursor-pointer"
                  >
                    <span>{AGE_GROUP_BY_ID[ageId].chipLabel}</span>
                    <X size={12} aria-hidden="true" />
                  </button>
                ))}

                {selectedType ? (
                  <button
                    type="button"
                    onClick={() => updateParams({ type: null })}
                    className="rounded-full bg-blush-100 text-cocoa-900 px-3 py-1 font-body font-semibold text-[12px] inline-flex items-center gap-1.5 hover:bg-blush-200 cursor-pointer"
                  >
                    <span>{selectedType}</span>
                    <X size={12} aria-hidden="true" />
                  </button>
                ) : null}

                {selectedOccasion ? (
                  <button
                    type="button"
                    onClick={() => updateParams({ occasion: null })}
                    className="rounded-full bg-blush-100 text-cocoa-900 px-3 py-1 font-body font-semibold text-[12px] inline-flex items-center gap-1.5 hover:bg-blush-200 cursor-pointer"
                  >
                    <span>
                      {OCCASION_BY_SLUG[selectedOccasion]?.title ??
                        selectedOccasion}
                    </span>
                    <X size={12} aria-hidden="true" />
                  </button>
                ) : null}

                {selectedColour ? (
                  <button
                    type="button"
                    onClick={() => updateParams({ colour: null })}
                    className="rounded-full bg-blush-100 text-cocoa-900 px-3 py-1 font-body font-semibold text-[12px] inline-flex items-center gap-1.5 hover:bg-blush-200 cursor-pointer"
                  >
                    <span>{selectedColour}</span>
                    <X size={12} aria-hidden="true" />
                  </button>
                ) : null}

                {selectedSizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => {
                      const next = selectedSizes.filter((s) => s !== size);
                      updateParams({
                        size: next.length > 0 ? next.join(",") : null,
                      });
                    }}
                    className="rounded-full bg-blush-100 text-cocoa-900 px-3 py-1 font-body font-semibold text-[12px] inline-flex items-center gap-1.5 hover:bg-blush-200 cursor-pointer"
                  >
                    <span>{size}</span>
                    <X size={12} aria-hidden="true" />
                  </button>
                ))}

                {selectedGender || isForEveryoneSelected ? (
                  <button
                    type="button"
                    onClick={() => updateParams({ gender: null })}
                    className="rounded-full bg-blush-100 text-cocoa-900 px-3 py-1 font-body font-semibold text-[12px] inline-flex items-center gap-1.5 hover:bg-blush-200 cursor-pointer"
                  >
                    <span>
                      {collectionsPageContent.genderOptions.find(
                        (g) =>
                          g.id === (isForEveryoneSelected ? "all" : selectedGender),
                      )?.label ?? selectedGender}
                    </span>
                    <X size={12} aria-hidden="true" />
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="ml-1 font-body font-bold text-[11px] tracking-[0.1em] uppercase text-blush-700 underline underline-offset-4 cursor-pointer"
                >
                  {collectionsPageContent.clearAllLabel}
                </button>
              </div>
            ) : null}
          </Container>
        </div>

        {/* Product Grid */}
        <section className="pt-6 pb-10 lg:pt-8 lg:pb-14">
          <Container>
            {visibleProducts.length > 0 ? (
              <>
                <div
                  className={cn(
                    "grid grid-cols-2 gap-x-[10px] gap-y-[22px] lg:gap-x-[18px] lg:gap-y-[30px]",
                    desktopGridClass,
                  )}
                >
                  {visibleProducts.map((product, index) => {
                    const lookIndex =
                      (index + 1) % 8 === 0
                        ? Math.floor((index + 1) / 8) - 1
                        : -1;
                    const lookForSlot =
                      lookIndex >= 0 ? matchingLooks[lookIndex] : undefined;

                    return (
                      <React.Fragment key={product.slug}>
                        <ProductCard product={product} />
                        {lookForSlot ? (
                          <ShopTheLookBanner
                            look={lookForSlot}
                            productsById={productsById}
                          />
                        ) : null}
                      </React.Fragment>
                    );
                  })}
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
          </Container>
        </section>
      </div>

      {/* 7, 8, 9, 10) LOWER SHARED SECTIONS */}
      <ShopLowerSections
        products={allProducts}
        isShopPage={isShopPage}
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
      {openFilter ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={filterSheetTitle}
          className="lg:hidden fixed inset-0 z-50 bg-cocoa-900/45 flex items-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpenFilter(null);
          }}
        >
          <div className="w-full max-h-[80vh] rounded-t-[24px] bg-cream-50 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-sand-300">
              <h2 className="font-heading font-normal text-[22px] text-cocoa-900">
                {filterSheetTitle}
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setOpenFilter(null)}
                className="w-11 h-11 rounded-full inline-flex items-center justify-center text-cocoa-900 hover:bg-sand-100"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {renderFilterOptions(openFilter)}
            </div>
            <div className="px-5 py-4 border-t border-sand-300 bg-cream-50 flex items-center gap-3">
              <button
                type="button"
                onClick={() => clearGroup(openFilter)}
                className="min-h-[44px] px-4 font-body font-bold text-[11px] tracking-[0.12em] uppercase text-cocoa-700 underline underline-offset-4"
              >
                {collectionsPageContent.clearLabel}
              </button>
              <button
                type="button"
                onClick={() => setOpenFilter(null)}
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

      {/* Desktop Portaled Dropdown */}
      {openFilter && dropdownPos && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={dropdownRef}
              className="hidden lg:block fixed z-[60] rounded-[18px] bg-cream-50 border border-sand-300 p-4 shadow-xl"
              style={{
                top: dropdownPos.top,
                left: dropdownPos.left,
                width: dropdownPos.width,
              }}
            >
              {openFilter !== "sort" ? (
                <div className="flex items-center justify-between mb-3">
                  <span className="font-body font-bold text-[11px] tracking-[0.12em] uppercase text-cocoa-500">
                    {filterSheetTitle}
                  </span>
                  {(filterPills.find((p) => p.key === openFilter)?.count ?? 0) >
                  0 ? (
                    <button
                      type="button"
                      onClick={() => clearGroup(openFilter)}
                      className="font-body font-bold text-[11px] uppercase tracking-[0.08em] text-blush-700 hover:underline cursor-pointer"
                    >
                      {collectionsPageContent.clearLabel}
                    </button>
                  ) : null}
                </div>
              ) : null}
              {renderFilterOptions(openFilter)}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
