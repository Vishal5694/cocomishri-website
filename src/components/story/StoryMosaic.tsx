"use client";

import * as React from "react";
import Image from "next/image";
import { asset } from "@/lib/asset";
import {
  resolveStoryImage,
  type StoryImageKey,
} from "@/lib/story/story-images";
import { cn } from "@/lib/utils";

type TileRatio = "short" | "tall";

interface MosaicTileProps {
  imageKey: StoryImageKey;
  ratio: TileRatio;
  colIndex: number;
}

function MosaicTile({ imageKey, ratio, colIndex }: MosaicTileProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  // Default visible in SSR/initial HTML so there is no flash if JS is off
  const [revealed, setRevealed] = React.useState(true);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      return;
    }

    setRevealed(false);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { src, alt } = resolveStoryImage(imageKey);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${colIndex * 60}ms` }}
      className={cn(
        "relative w-full overflow-hidden bg-sand-100 transition-[opacity,transform] duration-[600ms] ease-out motion-reduce:transition-none motion-reduce:transform-none",
        ratio === "short" ? "aspect-[8/9]" : "aspect-[2/3]",
        revealed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-[12px]"
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width:768px) 25vw, 50vw"
          loading="lazy"
          className="object-cover"
        />
      ) : (
        <div className="flex items-center justify-center w-full h-full bg-sand-100">
          <Image
            src={asset("/brand/mascot.svg")}
            alt={alt}
            width={96}
            height={96}
            loading="lazy"
            className="w-20 h-20 object-contain opacity-80"
          />
        </div>
      )}
    </div>
  );
}

export function StoryMosaic() {
  return (
    <div className="w-full px-[6px] md:px-[12px]">
      {/* Desktop: 4 columns (col1: short+tall, col2: tall+short, col3: short+tall, col4: tall+short) */}
      <div className="hidden md:grid grid-cols-4 gap-[8px]">
        <div className="flex flex-col gap-[16px]">
          <MosaicTile imageKey="mosaic-1" ratio="short" colIndex={0} />
          <MosaicTile imageKey="mosaic-2" ratio="tall" colIndex={0} />
        </div>
        <div className="flex flex-col gap-[16px]">
          <MosaicTile imageKey="mosaic-3" ratio="tall" colIndex={1} />
          <MosaicTile imageKey="mosaic-4" ratio="short" colIndex={1} />
        </div>
        <div className="flex flex-col gap-[16px]">
          <MosaicTile imageKey="mosaic-5" ratio="short" colIndex={2} />
          <MosaicTile imageKey="mosaic-6" ratio="tall" colIndex={2} />
        </div>
        <div className="flex flex-col gap-[16px]">
          <MosaicTile imageKey="mosaic-7" ratio="tall" colIndex={3} />
          <MosaicTile imageKey="mosaic-8" ratio="short" colIndex={3} />
        </div>
      </div>

      {/* Phone: 2 columns, all 8 photos (col A: 1,2,5,6; col B: 3,4,7,8) */}
      <div className="grid grid-cols-2 gap-[6px] md:hidden">
        <div className="flex flex-col gap-[6px]">
          <MosaicTile imageKey="mosaic-1" ratio="short" colIndex={0} />
          <MosaicTile imageKey="mosaic-2" ratio="tall" colIndex={0} />
          <MosaicTile imageKey="mosaic-5" ratio="short" colIndex={0} />
          <MosaicTile imageKey="mosaic-6" ratio="tall" colIndex={0} />
        </div>
        <div className="flex flex-col gap-[6px]">
          <MosaicTile imageKey="mosaic-3" ratio="tall" colIndex={1} />
          <MosaicTile imageKey="mosaic-4" ratio="short" colIndex={1} />
          <MosaicTile imageKey="mosaic-7" ratio="tall" colIndex={1} />
          <MosaicTile imageKey="mosaic-8" ratio="short" colIndex={1} />
        </div>
      </div>
    </div>
  );
}
