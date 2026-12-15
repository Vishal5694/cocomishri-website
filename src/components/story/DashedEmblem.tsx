import { Sparkle } from "@/components/ui/sparkle";
import { cn } from "@/lib/utils";

export interface MishriCrystalIconProps {
  size?: number;
  className?: string;
}

export function MishriCrystalIcon({
  size = 16,
  className,
}: MishriCrystalIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
      className={cn("text-caramel-700 shrink-0", className)}
    >
      <path d="M12 2.5 19.5 8 16.5 20h-9L4.5 8z" />
      <path d="M4.5 8h15M12 2.5 9 8l3 12 3-12z" />
    </svg>
  );
}

export interface DashedEmblemProps {
  icon?: "sparkle" | "crystal";
  className?: string;
}

export function DashedEmblem({
  icon = "sparkle",
  className,
}: DashedEmblemProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex flex-row md:flex-col items-center justify-center my-6 md:my-0 w-full md:w-[140px] shrink-0",
        className
      )}
    >
      <span className="w-[5px] h-[5px] rounded-full bg-cocoa-900 shrink-0" />
      <span className="w-[42px] h-0 border-t md:w-0 md:h-[42px] md:border-t-0 md:border-l border-dashed border-cocoa-900 shrink-0" />
      <span className="w-[38px] h-[38px] rounded-full border border-dashed border-cocoa-900 flex items-center justify-center shrink-0">
        {icon === "crystal" ? (
          <MishriCrystalIcon size={16} />
        ) : (
          <Sparkle size={16} className="text-caramel-700" />
        )}
      </span>
      <span className="w-[42px] h-0 border-t md:w-0 md:h-[42px] md:border-t-0 md:border-l border-dashed border-cocoa-900 shrink-0" />
      <span className="w-[5px] h-[5px] rounded-full bg-cocoa-900 shrink-0" />
    </div>
  );
}
