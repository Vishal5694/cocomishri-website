import type { Metadata } from "next";
import { LULLABIES_PAGE_COPY, PLAYLISTS } from "@/lib/story/lullabies";
import { PLAYLISTS_SAMPLE, isSampleStoriesEnabled } from "@/lib/story/samples";
import { Container } from "@/components/layout/Container";
import { MoreFromStory } from "@/components/story/MoreFromStory";
import { LullabiesPlayer } from "@/components/story/LullabiesPlayer";

export const metadata: Metadata = {
  title: LULLABIES_PAGE_COPY.title,
  description: LULLABIES_PAGE_COPY.description,
  ...(PLAYLISTS.length === 0
    ? { robots: { index: false, follow: false } }
    : {}),
};

export default function LullabiesPage() {
  const showSample = PLAYLISTS.length === 0 && isSampleStoriesEnabled;
  const items = showSample ? PLAYLISTS_SAMPLE : PLAYLISTS;

  return (
    <section className="w-full bg-cream-50 py-12 lg:py-16">
      <Container>
        {items.length === 0 ? (
          <div className="space-y-8">
            <div className="max-w-[640px] space-y-3">
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-caramel-700">
                {LULLABIES_PAGE_COPY.eyebrow}
              </p>
              <h1 className="font-heading text-[34px] lg:text-[46px] leading-[1.15] font-medium text-cocoa-900">
                {LULLABIES_PAGE_COPY.title}
              </h1>
              <p className="text-base lg:text-[17px] text-cocoa-700">
                {LULLABIES_PAGE_COPY.description}
              </p>
            </div>
            <div className="rounded-[16px] border border-sand-300 bg-sand-100/60 p-8 text-center">
              <p className="text-base text-cocoa-700">
                {LULLABIES_PAGE_COPY.emptyMessage}
              </p>
            </div>
          </div>
        ) : (
          <LullabiesPlayer playlists={items} isSample={showSample} />
        )}

        <MoreFromStory excludeHref="/our-story/lullabies" />
      </Container>
    </section>
  );
}
