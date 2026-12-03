"use client";

import * as React from "react";

interface SpotifyEmbedCardProps {
  title: string;
  description: string;
  spotifyUrl: string;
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

export function SpotifyEmbedCard({
  title,
  description,
  spotifyUrl,
}: SpotifyEmbedCardProps) {
  const cardRef = React.useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = React.useState(false);

  React.useEffect(() => {
    const el = cardRef.current;
    if (!el || shouldLoad) return;

    if (typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "120px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  const embedUrl = toSpotifyEmbedUrl(spotifyUrl);

  return (
    <article
      ref={cardRef}
      className="rounded-[16px] border border-sand-300 bg-white p-5 space-y-4"
    >
      <div className="space-y-1">
        <h2 className="font-heading text-xl font-medium text-cocoa-900">
          {title}
        </h2>
        <p className="text-sm text-cocoa-700">{description}</p>
      </div>

      {shouldLoad ? (
        <iframe
          src={embedUrl}
          title={`${title} playlist`}
          height={152}
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          className="w-full rounded-[12px] border-0"
        />
      ) : (
        <div
          aria-hidden="true"
          className="w-full h-[152px] rounded-[12px] bg-sand-100"
        />
      )}
    </article>
  );
}
