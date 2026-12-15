import * as React from "react";
import { MishriCrystalIcon } from "./DashedEmblem";
import { cn } from "@/lib/utils";

export interface DoubleCrystalFrameProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}

export function DoubleCrystalFrame({
  children,
  className,
  innerClassName,
}: DoubleCrystalFrameProps) {
  return (
    <div
      className={cn(
        "max-w-[1140px] mx-auto border border-sand-300 rounded-[6px] p-[10px]",
        className
      )}
    >
      <div
        className={cn(
          "relative border border-sand-300 rounded-[4px] py-[28px] px-[20px] md:py-[56px] md:px-[60px]",
          innerClassName
        )}
      >
        <span
          aria-hidden="true"
          className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-cream-50 px-[14px] flex items-center justify-center"
        >
          <MishriCrystalIcon size={20} />
        </span>

        {children}

        <span
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 bg-cream-50 px-[14px] flex items-center justify-center"
        >
          <MishriCrystalIcon size={20} />
        </span>
      </div>
    </div>
  );
}
