import * as React from "react";
import { cn } from "@/lib/utils";

interface StripedFrameProps {
  children: React.ReactNode;
  className?: string;
}

export function StripedFrame({ children, className }: StripedFrameProps) {
  return (
    <div
      className={cn("p-[14px] rounded-[6px]", className)}
      style={{
        backgroundImage:
          "repeating-linear-gradient(45deg, var(--color-sand-100), var(--color-sand-100) 16px, var(--color-sand-300) 16px, var(--color-sand-300) 32px)",
      }}
    >
      <div className="bg-cream-50 p-[20px] md:p-[40px]">{children}</div>
    </div>
  );
}
