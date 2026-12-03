"use client";

import * as React from "react";
import { StoryPicture } from "./StoryPicture";
import { cn } from "@/lib/utils";

export function StoryMosaic() {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fadeClass = cn(
    "transition-opacity duration-500 ease-out motion-reduce:transition-none motion-reduce:opacity-100",
    visible ? "opacity-100" : "opacity-0"
  );

  return (
    <div
      ref={containerRef}
      className={cn("max-w-[1240px] mx-auto px-2 sm:px-4", fadeClass)}
    >
      {/* Desktop: 4 columns masonry (col1: tall+short, col2: short+tall, col3: tall+short, col4: short+tall) */}
      <div className="hidden md:grid grid-cols-4 gap-[8px]">
        <div className="flex flex-col gap-[8px]">
          <div className="relative aspect-[3/4] overflow-hidden bg-sand-100">
            <StoryPicture imageKey="mosaic-1" sizes="310px" />
          </div>
          <div className="relative aspect-[4/3] overflow-hidden bg-sand-100">
            <StoryPicture imageKey="mosaic-2" sizes="310px" />
          </div>
        </div>

        <div className="flex flex-col gap-[8px]">
          <div className="relative aspect-[4/3] overflow-hidden bg-sand-100">
            <StoryPicture imageKey="mosaic-3" sizes="310px" />
          </div>
          <div className="relative aspect-[3/4] overflow-hidden bg-sand-100">
            <StoryPicture imageKey="mosaic-4" sizes="310px" />
          </div>
        </div>

        <div className="flex flex-col gap-[8px]">
          <div className="relative aspect-[3/4] overflow-hidden bg-sand-100">
            <StoryPicture imageKey="mosaic-5" sizes="310px" />
          </div>
          <div className="relative aspect-[4/3] overflow-hidden bg-sand-100">
            <StoryPicture imageKey="mosaic-6" sizes="310px" />
          </div>
        </div>

        <div className="flex flex-col gap-[8px]">
          <div className="relative aspect-[4/3] overflow-hidden bg-sand-100">
            <StoryPicture imageKey="mosaic-7" sizes="310px" />
          </div>
          <div className="relative aspect-[3/4] overflow-hidden bg-sand-100">
            <StoryPicture imageKey="mosaic-8" sizes="310px" />
          </div>
        </div>
      </div>

      {/* Phone: 2 columns, show 6 */}
      <div className="grid grid-cols-2 gap-[8px] md:hidden">
        <div className="flex flex-col gap-[8px]">
          <div className="relative aspect-[3/4] overflow-hidden bg-sand-100">
            <StoryPicture imageKey="mosaic-1" sizes="50vw" />
          </div>
          <div className="relative aspect-[4/3] overflow-hidden bg-sand-100">
            <StoryPicture imageKey="mosaic-2" sizes="50vw" />
          </div>
          <div className="relative aspect-[3/4] overflow-hidden bg-sand-100">
            <StoryPicture imageKey="mosaic-5" sizes="50vw" />
          </div>
        </div>

        <div className="flex flex-col gap-[8px]">
          <div className="relative aspect-[4/3] overflow-hidden bg-sand-100">
            <StoryPicture imageKey="mosaic-3" sizes="50vw" />
          </div>
          <div className="relative aspect-[3/4] overflow-hidden bg-sand-100">
            <StoryPicture imageKey="mosaic-4" sizes="50vw" />
          </div>
          <div className="relative aspect-[4/3] overflow-hidden bg-sand-100">
            <StoryPicture imageKey="mosaic-6" sizes="50vw" />
          </div>
        </div>
      </div>
    </div>
  );
}
