import type { Metadata } from "next";
import Image from "next/image";
import { ExternalLink } from "lucide-react";
import { asset } from "@/lib/asset";
import { PRESS } from "@/lib/story/press";
import { StoryPageShell } from "@/components/story/StoryPageShell";

export const metadata: Metadata = {
  title: "In the press",
  description: "Where Cocomishri has been featured.",
  ...(PRESS.length === 0 ? { robots: { index: false, follow: false } } : {}),
};

function formatPressDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function PressPage() {
  const sorted = [...PRESS].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <StoryPageShell title="In the press" currentHref="/our-story/press">
      {sorted.length === 0 ? (
        <div className="rounded-[16px] border border-sand-300 bg-sand-100/60 p-8 text-center">
          <p className="text-base text-cocoa-700">
            Press features will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sorted.map((item) => (
            <article
              key={`${item.publication}-${item.title}`}
              className="rounded-[16px] border border-sand-300 bg-white p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                {item.showLogo && item.logo ? (
                  <Image
                    src={asset(item.logo)}
                    alt={item.publication}
                    width={140}
                    height={36}
                    className="h-8 w-auto object-contain"
                  />
                ) : null}

                <p className="text-[13px] font-semibold tracking-[0.06em] uppercase text-caramel-700">
                  {item.publication}
                </p>

                <h2 className="font-heading text-[20px] font-medium text-cocoa-900 leading-snug">
                  {item.title}
                </h2>

                <p className="text-xs text-cocoa-700">
                  {formatPressDate(item.date)}
                </p>
              </div>

              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-blush-700 underline underline-offset-2 hover:text-cocoa-900 self-start focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
              >
                <span>Read the article</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </article>
          ))}
        </div>
      )}
    </StoryPageShell>
  );
}
