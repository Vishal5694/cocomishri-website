import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { asset } from "@/lib/asset";
import { JOURNAL_PAGE_COPY, STORIES } from "@/lib/story/journal";
import { STORIES_SAMPLE, isSampleStoriesEnabled } from "@/lib/story/samples";
import { Container } from "@/components/layout/Container";
import { MoreFromStory } from "@/components/story/MoreFromStory";
import {
  SampleTag,
  StorySplitHeader,
} from "@/components/story/StoryHeaderDivider";

export const metadata: Metadata = {
  title: JOURNAL_PAGE_COPY.title,
  description: JOURNAL_PAGE_COPY.description,
  ...(STORIES.length === 0
    ? { robots: { index: false, follow: false } }
    : {}),
};

function formatStoryDate(iso: string | null): string {
  if (!iso) return "Date to be added";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function JournalPage() {
  const showSample = STORIES.length === 0 && isSampleStoriesEnabled;
  const items = showSample ? STORIES_SAMPLE : STORIES;

  return (
    <section className="w-full bg-cream-50 py-12 lg:py-16">
      <Container>
        <StorySplitHeader
          smallLine={JOURNAL_PAGE_COPY.headerSmallLine}
          bigLine={JOURNAL_PAGE_COPY.headerBigLine}
        />

        <div className="mt-10">
          {items.length === 0 ? (
            <div className="rounded-[16px] border border-sand-300 bg-sand-100/60 p-8 text-center">
              <p className="text-base text-cocoa-700">
                Our first stories are on the way.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {items.map((story) => (
                <article
                  key={story.slug}
                  className="flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="relative aspect-[3/2] rounded-[12px] overflow-hidden bg-sand-100">
                      {story.cover ? (
                        <Image
                          src={
                            story.cover.startsWith("http")
                              ? story.cover
                              : asset(story.cover)
                          }
                          alt={story.title}
                          width={600}
                          height={400}
                          className="w-full h-full object-cover"
                        />
                      ) : null}
                      {showSample ? (
                        <div className="absolute top-2.5 left-2.5">
                          <SampleTag />
                        </div>
                      ) : null}
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-xs text-cocoa-700">
                        {formatStoryDate(story.date)}
                      </p>
                      <h2 className="font-heading text-[22px] leading-snug font-medium text-cocoa-900">
                        {story.title}
                      </h2>
                      <p className="text-sm text-cocoa-700 leading-relaxed">
                        {story.excerpt}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/journal/${story.slug}`}
                    className="min-h-[44px] inline-flex items-center self-start text-sm font-semibold text-blush-700 underline underline-offset-2 hover:text-cocoa-900 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                  >
                    Read story
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>

        <MoreFromStory excludeHref="/journal" />
      </Container>
    </section>
  );
}
