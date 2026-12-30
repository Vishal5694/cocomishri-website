"use client";

import * as React from "react";
import { BuyPanel } from "@/components/product/BuyPanel";
import { GalleryViewer } from "@/components/product/GalleryViewer";
import { ProductGallery } from "@/components/product/ProductGallery";
import type { ProductDetail } from "@/lib/catalog/product-detail";
import { cn } from "@/lib/utils";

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

  const panelColRef = React.useRef<HTMLDivElement>(null);
  const [fitsViewport, setFitsViewport] = React.useState(true);

  React.useEffect(() => {
    const el = panelColRef.current;
    if (!el) return;
    const check = () => {
      // Reserve 80px top header clearance + 12px bottom margin
      setFitsViewport(el.scrollHeight <= window.innerHeight - 92);
    };
    check();
    window.addEventListener("resize", check);
    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(check) : null;
    ro?.observe(el);
    return () => {
      window.removeEventListener("resize", check);
      ro?.disconnect();
    };
  }, [product.slug]);

  return (
    <>
      <section aria-label={product.name} className="w-full bg-sand-100">
        <div className="p-3">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_496px] gap-[8px]">
            <ProductGallery
              images={gallery}
              productName={product.name}
              onOpenViewer={(index, target) =>
                setViewerState({ open: true, index, target })
              }
            />

            <div
              ref={panelColRef}
              className={cn(
                "lg:sticky",
                fitsViewport
                  ? "lg:bottom-[12px] lg:top-auto lg:self-end"
                  : "lg:top-[80px] lg:self-start lg:max-h-[calc(100vh-92px)] lg:overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
              )}
            >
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
