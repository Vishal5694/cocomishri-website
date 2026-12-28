import { FirstsTimeline } from "@/components/shop/FirstsTimeline";
import { GiftGuidesTabs } from "@/components/shop/GiftGuidesTabs";
import { MixMatch } from "@/components/shop/MixMatch";
import type { SampleProduct } from "@/lib/mock/sample-products";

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
  return (
    <>
      {/* 9) MIX & MATCH (/shop) OR GIFT GUIDES AS TABS (guide pages) */}
      {isShopPage ? (
        <MixMatch products={products} />
      ) : showGiftGuides ? (
        <GiftGuidesTabs
          products={products}
          initialGuideSlug={initialGuideSlug}
        />
      ) : null}

      {/* 10) ALL THEIR FIRSTS TIMELINE */}
      <FirstsTimeline products={products} />
    </>
  );
}
