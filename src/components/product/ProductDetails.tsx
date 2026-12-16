import Image from "next/image";
import { cropStyle } from "@/lib/catalog/image-crop";
import type { ProductDetailFeature } from "@/lib/catalog/product-detail";

export function ProductDetails({
  items,
}: {
  items?: readonly ProductDetailFeature[];
}) {
  if (!items || items.length === 0) {
    return null;
  }

  const cards = items.slice(0, 3);
  const headingId = "product-details-heading";

  return (
    <section
      aria-labelledby={headingId}
      className="w-full bg-cream-50 py-[56px] lg:py-[96px]"
    >
      <div className="max-w-[1110px] mx-auto px-6">
        <div className="flex items-center gap-[20px] mb-[36px]">
          <h2
            id={headingId}
            className="font-heading font-normal text-[28px] lg:text-[34px] leading-[1.15] text-cocoa-900 whitespace-nowrap"
          >
            The details
          </h2>
          <span aria-hidden="true" className="flex-1 h-px bg-sand-300" />
        </div>

        <div className="flex md:grid md:grid-cols-3 gap-[12px] md:gap-[24px] overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-2 md:pb-0">
          {cards.map((card) => (
            <article
              key={`${card.label}-${card.title}`}
              className="shrink-0 w-[80vw] md:w-auto snap-start"
            >
              <div className="relative w-full aspect-[4/5] overflow-hidden bg-sand-100">
                <Image
                  src={card.image.src}
                  alt={card.image.alt}
                  fill
                  loading="lazy"
                  sizes={`${Math.min(
                    1920,
                    Math.round(380 * (card.image.zoom ?? 1))
                  )}px`}
                  className="object-cover"
                  style={cropStyle(card.image.focus, card.image.zoom)}
                />
              </div>

              <p className="font-body font-semibold text-[10.5px] tracking-[0.18em] uppercase text-blush-700 mt-[18px] mb-[8px]">
                {card.label}
              </p>
              <h3 className="font-heading font-normal text-[22px] leading-[1.2] text-cocoa-900 mb-[8px]">
                {card.title}
              </h3>
              <p className="font-body font-normal text-[14.5px] leading-[1.6] text-cocoa-700">
                {card.line}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
