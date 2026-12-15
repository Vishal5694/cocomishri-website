import { Sparkle } from "@/components/ui/sparkle";

export function DashedEmblem() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-row md:flex-col items-center justify-center my-6 md:my-0 w-full md:w-[140px] shrink-0"
    >
      <span className="w-[5px] h-[5px] rounded-full bg-cocoa-900 shrink-0" />
      <span className="w-[42px] h-0 border-t md:w-0 md:h-[42px] md:border-t-0 md:border-l border-dashed border-cocoa-900 shrink-0" />
      <span className="w-[38px] h-[38px] rounded-full border border-dashed border-cocoa-900 flex items-center justify-center shrink-0">
        <Sparkle size={16} className="text-caramel-700" />
      </span>
      <span className="w-[42px] h-0 border-t md:w-0 md:h-[42px] md:border-t-0 md:border-l border-dashed border-cocoa-900 shrink-0" />
      <span className="w-[5px] h-[5px] rounded-full bg-cocoa-900 shrink-0" />
    </div>
  );
}
