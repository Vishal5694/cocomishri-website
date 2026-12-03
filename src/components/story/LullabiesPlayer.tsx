"use client";

import * as React from "react";
import { Music } from "lucide-react";
import { asset } from "@/lib/asset";
import { Sparkle } from "@/components/ui/sparkle";
import { SampleTag } from "./StoryHeaderDivider";
import { cn } from "@/lib/utils";

export interface LullabyViewItem {
  title: string;
  description: string;
  spotifyUrl: string | null;
}

interface LullabiesPlayerProps {
  playlists: readonly LullabyViewItem[];
  isSample: boolean;
}

function toSpotifyEmbedUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("open.spotify.com")) {
      if (parsed.pathname.startsWith("/embed/")) {
        return parsed.toString();
      }
      return `https://open.spotify.com/embed${parsed.pathname}${parsed.search}`;
    }
  } catch {
    // Fallback to raw URL
  }
  return url;
}

export function LullabiesPlayer({ playlists, isSample }: LullabiesPlayerProps) {
  const [selectedIdx, setSelectedIdx] = React.useState(0);
  const [shouldLoadIframe, setShouldLoadIframe] = React.useState(false);
  const panelRef = React.useRef<HTMLDivElement>(null);

  const active = playlists[selectedIdx] ?? playlists[0];
  const firstPlayableUrl = playlists.find((p) => Boolean(p.spotifyUrl))?.spotifyUrl;

  React.useEffect(() => {
    const el = panelRef.current;
    if (!el || shouldLoadIframe) return;
    if (typeof IntersectionObserver === "undefined") {
      setShouldLoadIframe(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoadIframe(true);
          observer.disconnect();
        }
      },
      { rootMargin: "120px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoadIframe]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[38%_1fr] gap-8 lg:gap-10 items-center">
      {/* LEFT 38% */}
      <div className="bg-cream-50 space-y-4">
        <div className="space-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset("/brand/mascot.svg")}
            alt="Cocomishri mascot"
            width={96}
            height={96}
            className="w-24 h-24 object-contain"
          />
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-caramel-700">
            OUR STORY
          </p>
          <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-cocoa-700">
            Mishri lullabies
          </p>
        </div>

        <h1 className="font-heading italic text-[32px] leading-[1.15] font-medium text-cocoa-900">
          The sound of Cocomishri
        </h1>

        <p className="text-base text-cocoa-700">
          Playlists for naps, play and car rides.
        </p>

        {firstPlayableUrl ? (
          <div className="pt-2">
            <a
              href={firstPlayableUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-6 rounded-pill border border-cocoa-900 text-cocoa-900 text-xs font-semibold tracking-[0.08em] uppercase inline-flex items-center gap-2 hover:bg-cocoa-900 hover:text-cream-50 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              <Music size={15} aria-hidden="true" />
              <span>PLAY ON SPOTIFY</span>
            </a>
          </div>
        ) : null}
      </div>

      {/* RIGHT 62% */}
      <div
        ref={panelRef}
        className="relative rounded-[16px] bg-blush-100 p-6 sm:p-8 lg:p-10 overflow-hidden"
      >
        {/* Decorative sparkles */}
        <Sparkle
          size={20}
          className="absolute top-5 left-6 text-caramel-500/25 pointer-events-none"
          aria-hidden="true"
        />
        <Sparkle
          size={20}
          className="absolute bottom-6 right-7 text-caramel-500/25 pointer-events-none"
          aria-hidden="true"
        />
        <Sparkle
          size={16}
          className="hidden sm:block absolute top-10 right-12 text-caramel-500/20 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[520px] w-full mx-auto space-y-5">
          {/* Playlist switcher */}
          <div
            className="flex flex-wrap items-center justify-center gap-2"
            role="tablist"
            aria-label="Choose a playlist"
          >
            {playlists.map((pl, idx) => {
              const selected = idx === selectedIdx;
              return (
                <button
                  key={pl.title}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedIdx(idx)}
                  className={cn(
                    "min-h-[44px] px-4 rounded-pill text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
                    selected
                      ? "bg-cocoa-900 text-cream-50"
                      : "bg-cream-50 text-cocoa-900 border border-sand-300 hover:bg-sand-100"
                  )}
                >
                  {pl.title}
                </button>
              );
            })}
          </div>

          {/* Player */}
          {active ? (
            active.spotifyUrl && shouldLoadIframe ? (
              <iframe
                src={toSpotifyEmbedUrl(active.spotifyUrl)}
                title={`${active.title} playlist`}
                height={352}
                loading="lazy"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                className="w-full rounded-[12px] border-0"
              />
            ) : active.spotifyUrl ? (
              <div
                aria-hidden="true"
                className="w-full h-[352px] rounded-[12px] bg-sand-100"
              />
            ) : (
              <div className="relative rounded-[12px] bg-caramel-500 text-cream-50 p-6 space-y-5 shadow-sm">
                {isSample ? (
                  <div className="flex justify-start">
                    <SampleTag />
                  </div>
                ) : null}

                <div className="space-y-1">
                  <h2 className="font-heading text-2xl font-medium text-cream-50">
                    {active.title}
                  </h2>
                  <p className="text-sm text-cream-50/90">
                    {active.description}
                  </p>
                </div>

                <ul className="space-y-2.5 border-t border-cream-50/20 pt-4">
                  {[1, 2, 3].map((row) => (
                    <li
                      key={row}
                      className="flex items-center justify-between text-sm text-cream-50/75 border-b border-cream-50/15 pb-2 last:border-b-0 last:pb-0"
                    >
                      <span>Song name — Artist</span>
                      <span aria-hidden="true" className="text-xs">
                        0:00
                      </span>
                    </li>
                  ))}
                </ul>

                <p className="text-xs font-medium text-cream-50/90 pt-1">
                  Playlist link to be added
                </p>
              </div>
            )
          ) : null}
        </div>
      </div>
    </div>
  );
}
