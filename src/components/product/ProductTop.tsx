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
  const [stickyMetrics, setStickyMetrics] = React.useState<{
    top: number;
    taller: boolean;
  }>({ top: 96, taller: false });

  React.useEffect(() => {
    const el = panelColRef.current;
    if (!el) return;
    const measure = () => {
      const h = el.scrollHeight;
      const vh = window.innerHeight;
      const taller = h > vh - 108;
      const top = Math.max(96, Math.round(vh - h - 12));
      setStickyMetrics({ top, taller });
    };
    measure();
    window.addEventListener("resize", measure);
    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => {
      window.removeEventListener("resize", measure);
      ro?.disconnect();
    };
  }, [product.slug]);

  return (
    <>
      <section
        aria-label={product.name}
        data-floating-header="true"
        className="w-full bg-sand-100"
      >
        <div className="p-3">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_496px] gap-[8px]">
            <ProductGallery
              images={gallery}
              productName={product.name}
              onOpenViewer={(index, target) =>
                setViewerState({ open: true, index, target })
              }
            />

            <div>
              {/* Desktop spacer so the buy panel starts lower on initial load */}
              <div
                aria-hidden="true"
                className="hidden lg:block"
                style={{ height: "max(0px, calc(40vh - 120px))" }}
              />
              <div
                ref={panelColRef}
                style={{ top: `${stickyMetrics.top}px` }}
                className={cn(
                  "lg:sticky",
                  stickyMetrics.taller &&
                    "lg:max-h-[calc(100vh-108px)] lg:overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                )}
              >
                <BuyPanel product={product} />
              </div>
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
