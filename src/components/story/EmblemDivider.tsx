import { Sparkle } from "@/components/ui/sparkle";

export function EmblemDivider() {
  return (
    <div
      aria-hidden="true"
      className="relative flex items-center justify-center my-4 md:my-0 w-full md:w-[80px] h-11 md:h-[124px] shrink-0"
    >
      {/* Horizontal dotted line on phone */}
      <span className="md:hidden w-full border-t border-dotted border-cocoa-500" />
      {/* Vertical dotted line on desktop */}
      <span className="hidden md:block h-full border-l border-dotted border-cocoa-500" />

      <span className="absolute w-11 h-11 rounded-full bg-cream-50 border border-dotted border-cocoa-500 flex items-center justify-center">
        <Sparkle size={16} className="text-caramel-500" />
      </span>
    </div>
  );
}
