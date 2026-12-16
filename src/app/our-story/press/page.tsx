import type { Metadata } from "next";
import Image from "next/image";
import { PRESS, PRESS_PAGE_COPY } from "@/lib/story/press";
import { PRESS_SAMPLE, isSampleStoriesEnabled } from "@/lib/story/samples";
import { Container } from "@/components/layout/Container";
import { MoreFromStory } from "@/components/story/MoreFromStory";
import {
  SampleTag,
  StorySplitHeader,
} from "@/components/story/StoryHeaderDivider";
import { asset } from "@/lib/asset";

export const metadata: Metadata = {
  title: PRESS_PAGE_COPY.title,
  description: PRESS_PAGE_COPY.description,
  ...(PRESS.length === 0 ? { robots: { index: false, follow: false } } : {}),
};

function formatPressDate(iso: string | null): string {
  if (!iso) return "Date to be added";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function PressPage() {
  const showSample = PRESS.length === 0 && isSampleStoriesEnabled;
  const realSorted = [...PRESS].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const items = showSample
    ? PRESS_SAMPLE
    : realSorted.map((p) => ({ ...p, cover: undefined as string | undefined }));

  return (
    <section className="w-full bg-cream-50 py-12 lg:py-16">
      <Container>
        <StorySplitHeader
          smallLine={PRESS_PAGE_COPY.headerSmallLine}
          bigLine={PRESS_PAGE_COPY.headerBigLine}
        />

        <div className="mt-10">
          {items.length === 0 ? (
            <div className="rounded-[16px] border border-sand-300 bg-sand-100/60 p-8 text-center">
              <p className="text-base text-cocoa-700">
                Press features will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((item, idx) => {
                const cardInner = (
                  <article className="h-full rounded-[12px] bg-sand-100 p-3 flex flex-col gap-3 transition-transform duration-200 group-hover:-translate-y-0.5 motion-reduce:transition-none">
                    <div className="relative aspect-[4/3] rounded-[8px] overflow-hidden bg-cream-50">
                      {item.cover ? (
                        <Image
                          src={item.cover}
                          alt={item.title}
                          width={640}
                          height={480}
                          className="w-full h-full object-cover"
                        />
                      ) : null}
                      {showSample ? (
                        <div className="absolute top-2.5 left-2.5">
                          <SampleTag />
                        </div>
                      ) : null}
                    </div>

                    <div className="px-1 pb-2 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[12px] uppercase">
                        <span className="text-cocoa-700">
                          {formatPressDate(item.date)}
                        </span>
                        {item.showLogo && item.logo ? (
                          <Image
                            src={asset(item.logo)}
                            alt={item.publication}
                            width={100}
                            height={24}
                            className="h-5 w-auto object-contain"
                          />
                        ) : (
                          <span className="font-semibold text-cocoa-900">
                            {item.publication}
                          </span>
                        )}
                      </div>

                      <h2 className="font-heading text-[20px] leading-snug font-medium text-cocoa-900 line-clamp-3">
                        {item.title}
                      </h2>
                    </div>
                  </article>
                );

                return item.url ? (
                  <a
                    key={`${item.publication}-${idx}`}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block rounded-[12px] focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                  >
                    {cardInner}
                  </a>
                ) : (
                  <div key={`${item.publication}-${idx}`}>{cardInner}</div>
                );
              })}
            </div>
          )}
        </div>

        <MoreFromStory excludeHref="/our-story/press" />
      </Container>
    </section>
  );
}
