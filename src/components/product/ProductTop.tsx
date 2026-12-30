"use client";

import * as React from "react";
import { BuyPanel } from "@/components/product/BuyPanel";
import { GalleryViewer } from "@/components/product/GalleryViewer";
import { ProductGallery } from "@/components/product/ProductGallery";
import type { ProductDetail } from "@/lib/catalog/product-detail";

interface ProductTopProps {
  product: ProductDetail;
}

export function ProductTop({ product }: ProductTopProps) {
  const gallery = React.useMemo(
    () =>
      (product.gallery && product.gallery.length > 0
        ? product.gallery
        : product.images
      ).slice(0, 10),
    [product.gallery, product.images],
  );

  const [viewerState, setViewerState] = React.useState<{
    open: boolean;
    index: number;
    target: HTMLElement | null;
  }>({ open: false, index: 0, target: null });

  return (
    <>
      <section aria-label={product.name} className="w-full bg-sand-100">
        <div className="px-3 py-4 lg:p-[20px]">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_440px] xl:grid-cols-[1fr_1fr_480px] gap-[10px]">
            <ProductGallery
              images={gallery}
              productName={product.name}
              onOpenViewer={(index, target) =>
                setViewerState({ open: true, index, target })
              }
            />

            <div className="lg:sticky lg:top-[88px] lg:self-start lg:max-h-[calc(100vh-108px)] lg:overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <BuyPanel product={product} />
            </div>
          </div>
        </div>
      </section>

      <GalleryViewer
        open={viewerState.open}
        images={gallery}
        initialIndex={viewerState.index}
        returnTarget={viewerState.target}
        onClose={() => setViewerState((prev) => ({ ...prev, open: false }))}
      />
    </>
  );
}
