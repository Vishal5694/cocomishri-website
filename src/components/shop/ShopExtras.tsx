import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { GiftGuidesTabs } from "@/components/shop/GiftGuidesTabs";
import { OccasionIcon } from "@/components/shop/OccasionIcon";
import { shopPageContent } from "@/content/pages/shop";
import { OCCASIONS } from "@/lib/catalog/taxonomy";
import type { SampleProduct } from "@/lib/mock/sample-products";
import { cn } from "@/lib/utils";

const OCCASION_TONES = [
  "bg-sand-100",
  "bg-blush-100",
  "bg-sage-100",
] as const;

interface ShopLowerSectionsProps {
  products: readonly SampleProduct[];
  showGiftGuides: boolean;
  initialGuideSlug?: string;
}

export function ShopLowerSections({
  products,
  showGiftGuides,
  initialGuideSlug,
}: ShopLowerSectionsProps) {
  const { helpBanner, trustRow, allOccasionsCard, occasionPhotos } =
    shopPageContent;

  return (
    <>
      {/* 7) HELP SPLIT BANNER */}
      <section aria-labelledby="shop-help-heading" className="pt-4 lg:pt-8">
        <div className="lg:mx-[48px] lg:mt-[44px] bg-[#2E1603] text-cream-50 overflow-hidden grid grid-cols-1 lg:grid-cols-2">
          <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[420px]">
            <Image
              src={helpBanner.photo}
              alt={helpBanner.alt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="px-6 py-10 lg:px-14 lg:py-16 flex flex-col justify-center">
            <p className="font-body font-bold text-[11px] tracking-[0.18em] uppercase text-blush-500">
              {helpBanner.eyebrow}
            </p>
            <h2
              id="shop-help-heading"
              className="mt-2 font-heading font-normal text-[32px] lg:text-[56px] leading-[1.06] text-cream-50"
            >
              {helpBanner.headingPrefix}
              <em className="italic text-blush-500">
                {helpBanner.headingItalic}
              </em>
            </h2>
            <p className="mt-4 font-body text-[15px] lg:text-[16px] leading-[1.6] text-cream-50/85 max-w-[440px]">
              {helpBanner.body}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={helpBanner.primaryCta.href}
                className="min-h-[44px] px-6 rounded-full bg-blush-500 text-[#2E1603] font-body font-bold text-[11px] tracking-[0.12em] uppercase inline-flex items-center justify-center hover:bg-blush-100 transition-colors"
              >
                {helpBanner.primaryCta.label}
              </Link>
              <a
                href={helpBanner.secondaryCta.href}
                className="min-h-[44px] px-6 rounded-full border border-cream-50/60 text-cream-50 font-body font-bold text-[11px] tracking-[0.12em] uppercase inline-flex items-center justify-center hover:bg-cream-50/10 transition-colors"
              >
                {helpBanner.secondaryCta.label}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 8) TRUST ROW */}
      <section className="py-10 lg:py-12 border-b border-sand-300">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-sand-300 text-center">
            {trustRow.map((item) => (
              <div key={item.title} className="py-4 md:py-2 md:px-6">
                <p className="font-heading font-normal text-[20px] text-cocoa-900">
                  {item.title}
                </p>
                <p className="mt-1 font-body text-[13px] text-cocoa-700">
                  {item.line}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 9) GIFT GUIDES AS TABS */}
      {showGiftGuides ? (
        <GiftGuidesTabs
          products={products}
          initialGuideSlug={initialGuideSlug}
        />
      ) : null}

      {/* 10) OCCASIONS STRIP */}
      <section
        aria-labelledby="shop-occasions-heading"
        className="py-12 lg:py-16"
      >
        <Container>
          <p className="font-body font-bold text-[11px] tracking-[0.18em] uppercase text-blush-700">
            {shopPageContent.occasionsEyebrow}
          </p>
          <h2
            id="shop-occasions-heading"
            className="mt-2 font-heading font-normal text-[30px] lg:text-[48px] leading-[1.08] text-cocoa-900"
          >
            {shopPageContent.occasionsHeadingPrefix}
            <em className="italic text-blush-700">
              {shopPageContent.occasionsHeadingItalic}
            </em>
          </h2>

          <div className="mt-6 flex gap-3 lg:gap-4 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-2">
            {OCCASIONS.map((occ, idx) => {
              const photo = occasionPhotos[occ.slug];
              const toneClass = OCCASION_TONES[idx % OCCASION_TONES.length];

              return (
                <Link
                  key={occ.slug}
                  href={`/collections/${occ.slug}`}
                  className={cn(
                    "snap-start shrink-0 w-[39%] sm:w-[27%] lg:w-[calc((100%-80px)/6)] aspect-[3/4] rounded-[14px] relative overflow-hidden p-3.5 flex flex-col justify-end group focus-visible:outline-2 focus-visible:outline-blush-700",
                    !photo && toneClass,
                  )}
                >
                  {photo ? (
                    <>
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        sizes="(min-width: 1024px) 16vw, 40vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(to top, rgba(46,22,3,0.78) 0%, transparent 60%)",
                        }}
                      />
                    </>
                  ) : (
                    <div className="absolute top-3 right-3 text-blush-700">
                      <OccasionIcon slug={occ.slug} />
                    </div>
                  )}

                  <div className="relative z-10">
                    <h3
                      className={cn(
                        "font-heading font-normal text-[18px] leading-snug",
                        photo ? "text-cream-50" : "text-cocoa-900",
                      )}
                    >
                      {occ.title}
                    </h3>
                    <p
                      className={cn(
                        "mt-0.5 font-body text-[11px]",
                        photo ? "text-cream-50/85" : "text-cocoa-700",
                      )}
                    >
                      {occ.line}
                    </p>
                  </div>
                </Link>
              );
            })}

            {/* All occasions card */}
            <Link
              href={allOccasionsCard.href}
              className="snap-start shrink-0 w-[39%] sm:w-[27%] lg:w-[calc((100%-80px)/6)] aspect-[3/4] rounded-[14px] bg-[#2E1603] text-cream-50 p-3.5 flex flex-col justify-end hover:bg-cocoa-700 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700"
            >
              <h3 className="font-heading font-normal text-[18px] leading-snug text-cream-50">
                {allOccasionsCard.title}
              </h3>
              <p className="mt-0.5 font-body text-[11px] text-cream-50/80">
                {allOccasionsCard.line}
              </p>
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
