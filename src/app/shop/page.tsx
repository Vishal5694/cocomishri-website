import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { GiftGuideRail } from "@/components/shop/GiftGuideRail";
import { BrandImage } from "@/components/ui/BrandImage";
import { shopPageContent } from "@/content/pages/shop";
import {
  AGE_GROUPS,
  CATEGORIES,
  GIFT_GUIDES,
  OCCASIONS,
} from "@/lib/catalog/taxonomy";
import { SAMPLE_PRODUCTS } from "@/lib/mock/sample-products";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: shopPageContent.metaTitle,
  description: shopPageContent.metaDescription,
};

const GUIDE_PANEL_CLASSES = [
  "bg-sand-100",
  "bg-blush-100",
  "bg-sand-100",
  "bg-cream-50 border border-sand-300",
  "bg-sage-100",
] as const;

const OCCASION_TILE_CLASSES = [
  "bg-blush-100",
  "bg-sand-100",
  "bg-sage-100",
] as const;

export default function ShopPage() {
  const showSamples = SAMPLE_PRODUCTS.length > 0;

  return (
    <div className="bg-cream-50 pb-16 lg:pb-24">
      {/* a) Eyebrow + H1 + lead */}
      <section className="pt-8 pb-8 lg:pt-12 lg:pb-12">
        <Container>
          <p className="font-body font-bold text-[12px] tracking-[0.18em] uppercase text-blush-700">
            {shopPageContent.eyebrow}
          </p>
          <h1 className="mt-2 font-heading font-normal text-[36px] lg:text-[54px] leading-[1.08] tracking-[-0.015em] text-cocoa-900">
            {shopPageContent.titlePrefix}
            <em className="italic text-blush-700">
              {shopPageContent.titleItalic}
            </em>
          </h1>
          <p className="mt-3 font-body text-[16px] lg:text-[18px] text-cocoa-700 max-w-[540px]">
            {shopPageContent.lead}
          </p>
        </Container>
      </section>

      {/* b) 4 Category tiles */}
      <section aria-label={shopPageContent.eyebrow} className="pb-12 lg:pb-16">
        <Container>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-5">
            {CATEGORIES.map((cat) => {
              const media = shopPageContent.categoryImages[cat.slug];
              return (
                <Link
                  key={cat.slug}
                  href={`/collections/${cat.slug}`}
                  className="group relative aspect-[3/4] rounded-[24px] overflow-hidden bg-sand-100 block focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                >
                  {media.isPhoto ? (
                    <Image
                      src={media.src}
                      alt={media.alt}
                      fill
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  ) : (
                    <BrandImage
                      altOverride={media.alt}
                      ratioOverride="3/4"
                      className={cn(
                        "w-full h-full",
                        media.placeholderTone === "blush"
                          ? "bg-blush-100"
                          : "bg-sage-100",
                      )}
                    />
                  )}
                  <div className="absolute inset-x-2.5 bottom-2.5 lg:inset-x-3 lg:bottom-3 rounded-[16px] bg-cream-50/94 px-3.5 py-3 shadow-sm">
                    <h2 className="font-heading font-normal text-[19px] leading-tight text-cocoa-900">
                      {cat.title}
                    </h2>
                    <p className="mt-0.5 font-body text-[13px] text-cocoa-700">
                      {cat.subtitle}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      {/* c) Shop by age */}
      <section aria-labelledby="shop-by-age-heading" className="pb-14 lg:pb-20">
        <Container>
          <h2
            id="shop-by-age-heading"
            className="font-heading font-normal text-[28px] lg:text-[36px] leading-[1.12] text-cocoa-900"
          >
            {shopPageContent.ageHeadingPrefix}
            <em className="italic text-blush-700">
              {shopPageContent.ageHeadingItalic}
            </em>
          </h2>
          <div className="mt-5 grid grid-cols-3 lg:grid-cols-6 gap-2.5 lg:gap-4">
            {AGE_GROUPS.map((age) => (
              <Link
                key={age.id}
                href={`/collections/${age.category}?age=${age.id}`}
                className="rounded-[16px] bg-sand-100 px-3 py-4 lg:px-4 lg:py-5 min-h-[76px] flex flex-col justify-center text-center hover:bg-blush-100 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
              >
                <span className="font-heading font-normal text-[17px] leading-snug text-cocoa-900">
                  {age.chipLabel}
                </span>
                <span className="mt-1 font-body text-[12px] text-cocoa-700">
                  {age.smallLabel}
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* d) Gift guides (hidden when no sample products exist) */}
      {showSamples ? (
        <section
          aria-labelledby="shop-gift-guides-heading"
          className="pb-14 lg:pb-20"
        >
          <Container>
            <p className="font-body font-bold text-[12px] tracking-[0.18em] uppercase text-blush-700">
              {shopPageContent.giftsEyebrow}
            </p>
            <h2
              id="shop-gift-guides-heading"
              className="mt-2 font-heading font-normal text-[28px] lg:text-[38px] leading-[1.12] text-cocoa-900"
            >
              {shopPageContent.giftsHeadingPrefix}
              <em className="italic text-blush-700">
                {shopPageContent.giftsHeadingItalic}
              </em>
            </h2>

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
              {GIFT_GUIDES.map((guide, index) => {
                const guideProducts = SAMPLE_PRODUCTS.filter((p) =>
                  p.guides.includes(guide.slug),
                );
                if (guideProducts.length === 0) return null;

                const isWide = guide.slug === "gifts-unsure-size";
                const panelClass =
                  GUIDE_PANEL_CLASSES[index % GUIDE_PANEL_CLASSES.length];

                return (
                  <div
                    key={guide.slug}
                    className={cn(
                      "rounded-[24px] px-[14px] py-[18px] lg:px-[24px] lg:py-[26px]",
                      panelClass,
                      isWide && "lg:col-span-2",
                    )}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-heading font-normal text-[21px] leading-snug text-cocoa-900">
                          {guide.title}
                        </h3>
                        <p className="mt-1 font-body text-[13px] text-cocoa-700">
                          {guide.line}
                        </p>
                      </div>
                      <Link
                        href={`/collections/${guide.slug}`}
                        className="shrink-0 min-h-[44px] inline-flex items-center gap-1 font-body font-bold text-[12px] tracking-[0.08em] uppercase text-cocoa-900 hover:text-blush-700 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 rounded-[8px] px-1"
                      >
                        <span>{shopPageContent.viewAllLabel}</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </div>

                    {isWide ? (
                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5 lg:gap-3">
                        {shopPageContent.unsureSizeHelpers.map((helper) => (
                          <Link
                            key={helper.title}
                            href={helper.href}
                            className="rounded-[16px] bg-cream-50 border border-sand-300 px-4 py-3.5 hover:border-blush-500 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700"
                          >
                            <p className="font-heading font-normal text-[16px] text-cocoa-900">
                              {helper.title}
                            </p>
                            <p className="mt-0.5 font-body text-[12.5px] text-cocoa-700">
                              {helper.line}
                            </p>
                          </Link>
                        ))}
                      </div>
                    ) : null}

                    <GiftGuideRail products={guideProducts} wide={isWide} />
                  </div>
                );
              })}
            </div>
          </Container>
        </section>
      ) : null}

      {/* e) Occasions */}
      <section aria-labelledby="shop-occasions-heading">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-body font-bold text-[12px] tracking-[0.18em] uppercase text-blush-700">
                {shopPageContent.occasionsEyebrow}
              </p>
              <h2
                id="shop-occasions-heading"
                className="mt-2 font-heading font-normal text-[28px] lg:text-[38px] leading-[1.12] text-cocoa-900"
              >
                {shopPageContent.occasionsHeadingPrefix}
                <em className="italic text-blush-700">
                  {shopPageContent.occasionsHeadingItalic}
                </em>
              </h2>
            </div>
            <Link
              href={shopPageContent.allOccasionsHref}
              className="min-h-[44px] inline-flex items-center gap-1.5 font-body font-bold text-[12px] tracking-[0.08em] uppercase text-cocoa-900 hover:text-blush-700 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 rounded-[8px] px-1"
            >
              <span>{shopPageContent.allOccasionsLabel}</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
            {OCCASIONS.map((occ, idx) => (
              <Link
                key={occ.slug}
                href={`/collections/${occ.slug}`}
                className={cn(
                  "rounded-[18px] p-4 lg:p-5 min-h-[96px] flex flex-col justify-between hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
                  OCCASION_TILE_CLASSES[idx % OCCASION_TILE_CLASSES.length],
                )}
              >
                <h3 className="font-heading font-normal text-[17px] leading-snug text-cocoa-900">
                  {occ.title}
                </h3>
                <p className="mt-2 font-body text-[12.5px] text-cocoa-700">
                  {occ.line}
                </p>
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
