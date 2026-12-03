import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { asset } from "@/lib/asset";
import { STORIES } from "@/lib/story/journal";
import { StoryPageShell } from "@/components/story/StoryPageShell";

export const metadata: Metadata = {
  title: "Little stories",
  description: "Notes for parents, from our family to yours.",
  ...(STORIES.length === 0
    ? { robots: { index: false, follow: false } }
    : {}),
};

function formatStoryDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function JournalPage() {
  return (
    <StoryPageShell
      title="Little stories"
      intro="Notes for parents, from our family to yours."
      currentHref="/journal"
    >
      {STORIES.length === 0 ? (
        <div className="rounded-[16px] border border-sand-300 bg-sand-100/60 p-8 text-center">
          <p className="text-base text-cocoa-700">
            Our first stories are on the way.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {STORIES.map((story) => (
            <article
              key={story.slug}
              className="rounded-[16px] border border-sand-300 bg-white overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[3/2] bg-sand-100 overflow-hidden">
                  {story.cover ? (
                    <Image
                      src={asset(story.cover)}
                      alt={story.title}
                      width={600}
                      height={400}
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="p-5 space-y-2">
                  <p className="text-xs text-cocoa-700">
                    {formatStoryDate(story.date)}
                  </p>
                  <h2 className="font-heading text-xl font-medium text-cocoa-900">
                    {story.title}
                  </h2>
                  <p className="text-sm text-cocoa-700 leading-relaxed">
                    {story.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5">
                <Link
                  href={`/journal/${story.slug}`}
                  className="min-h-[44px] inline-flex items-center text-sm font-semibold text-blush-700 underline underline-offset-2 hover:text-cocoa-900 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                >
                  Read story
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </StoryPageShell>
  );
}
