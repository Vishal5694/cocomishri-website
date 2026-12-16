import Link from "next/link";
import { MishriCrystalIcon } from "@/components/story/DashedEmblem";
import type {
  BandTone,
  CollectionBand as CollectionBandData,
} from "@/lib/catalog/collection-bands";
import { cn } from "@/lib/utils";

const TONE_BG: Record<BandTone, string> = {
  blush: "bg-blush-700",
  caramel: "bg-caramel-700",
  sage: "bg-sage-700",
  cocoa: "bg-cocoa-900",
};

export function CollectionBandV2({ band }: { band: CollectionBandData }) {
  const headingId = `collection-band-v2-${band.slug}`;

  return (
    <section
      aria-labelledby={headingId}
      className="w-full mt-[56px] lg:mt-[96px]"
    >
      <div className="max-w-[1320px] mx-auto px-6 lg:px-10">
        <div
          className={cn(
            "rounded-[4px] p-[28px] lg:p-[40px] text-cream-50 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 lg:gap-8",
            TONE_BG[band.tone]
          )}
        >
          <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-5 min-w-0">
            <MishriCrystalIcon
              size={24}
              className="text-cream-50 shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0 space-y-1">
              <h2
                id={headingId}
                className="font-heading italic font-normal text-[24px] lg:text-[28px] leading-[1.15] !text-cream-50"
              >
                Part of {band.title}
              </h2>
              <p className="font-body font-normal text-[14.5px] leading-[1.6] text-cream-50/90 max-w-[560px]">
                {band.line}
              </p>
            </div>
          </div>

          <Link
            href={`/collections/${band.slug}`}
            className="group shrink-0 self-start lg:self-center min-h-[44px] inline-flex items-center font-body font-semibold text-[12px] tracking-[0.16em] uppercase text-cream-50 hover:no-underline focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-4"
          >
            <span className="inline-flex items-center gap-1.5 border-b border-cream-50/70 group-hover:border-cream-50 pb-1 transition-colors duration-200 motion-reduce:transition-none">
              <span>Shop the edit</span>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-200 group-hover:translate-x-[3px] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
              >
                &rarr;
              </span>
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
