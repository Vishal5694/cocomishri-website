import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { GiftGuidesTabs } from "@/components/shop/GiftGuidesTabs";
import { MixMatch } from "@/components/shop/MixMatch";
import { OccasionIcon } from "@/components/shop/OccasionIcon";
import { SizeWall } from "@/components/shop/SizeWall";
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
  isShopPage?: boolean;
  initialGuideSlug?: string;
}

export function ShopLowerSections({
  products,
  showGiftGuides,
  isShopPage = false,
  initialGuideSlug,
}: ShopLowerSectionsProps) {
  const { allOccasionsCard, occasionPhotos } = shopPageContent;

  return (
    <>
      {/* 7) SIZE WALL */}
      <SizeWall />

      {/* 9) MIX & MATCH (/shop) OR GIFT GUIDES AS TABS (guide pages) */}
      {isShopPage ? (
        <MixMatch products={products} />
      ) : showGiftGuides ? (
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
