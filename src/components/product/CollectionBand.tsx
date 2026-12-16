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

export function CollectionBand({ band }: { band: CollectionBandData }) {
  const headingId = `collection-band-${band.slug}`;

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "w-full py-[52px] lg:py-[72px] px-6 text-center text-cream-50",
        TONE_BG[band.tone]
      )}
    >
      <div className="max-w-[720px] mx-auto">
        <div className="flex justify-center mb-[14px]" aria-hidden="true">
          <MishriCrystalIcon size={26} className="text-cream-50" />
        </div>

        <h2
          id={headingId}
          className="font-heading italic font-normal text-[32px] lg:text-[44px] leading-[1.1] !text-cream-50 mb-[12px]"
        >
          {band.title}
        </h2>

        <p className="max-w-[520px] mx-auto font-body font-normal text-[15.5px] leading-[1.6] text-cream-50/90">
          {band.line}
        </p>

        <div className="mt-[22px] flex justify-center">
          <Link
            href={`/collections/${band.slug}`}
            className="group min-h-[44px] inline-flex items-center font-body font-semibold text-[12px] tracking-[0.16em] uppercase text-cream-50 hover:no-underline focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-4"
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
