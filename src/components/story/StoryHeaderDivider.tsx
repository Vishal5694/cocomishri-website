import { Sparkle } from "@/components/ui/sparkle";

export function SampleTag() {
  return (
    <span className="inline-block rounded-pill bg-caramel-100 text-caramel-700 text-[11px] font-semibold tracking-[0.08em] uppercase px-2.5 py-0.5">
      Sample
    </span>
  );
}

interface StorySplitHeaderProps {
  eyebrow?: string;
  smallLine: string;
  bigLine: string;
}

export function StorySplitHeader({
  eyebrow = "OUR STORY",
  smallLine,
  bigLine,
}: StorySplitHeaderProps) {
  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-caramel-700">
          {eyebrow}
        </p>
        <p className="font-body text-[14px] font-semibold tracking-[0.2em] uppercase text-cocoa-700">
          {smallLine}
        </p>
        <h1 className="font-heading text-[34px] md:text-[48px] leading-[1.1] font-medium text-cocoa-900">
          {bigLine}
        </h1>
      </div>

      <div className="relative flex items-center justify-center py-2">
        <div
          aria-hidden="true"
          className="w-full border-t-2 border-dotted border-sand-300"
        />
        <span
          aria-hidden="true"
          className="absolute w-14 h-14 rounded-full bg-cream-50 border border-dotted border-cocoa-500 flex items-center justify-center"
        >
          <Sparkle size={20} className="text-caramel-500" />
        </span>
      </div>
    </div>
  );
}
