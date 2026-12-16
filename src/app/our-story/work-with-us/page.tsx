import type { Metadata } from "next";
import Image from "next/image";
import { Mail, MessageCircle } from "lucide-react";
import { asset } from "@/lib/asset";
import { CAREERS, CAREERS_PAGE_COPY } from "@/lib/story/careers";
import { WORKSHOP_PHOTO } from "@/lib/story/family";
import {
  CAREERS_SAMPLE,
  WORKSHOP_PHOTO_SAMPLE,
  isSampleStoriesEnabled,
} from "@/lib/story/samples";
import { Container } from "@/components/layout/Container";
import { MoreFromStory } from "@/components/story/MoreFromStory";
import { SampleTag } from "@/components/story/StoryHeaderDivider";
import { Sparkle } from "@/components/ui/sparkle";
import { cn } from "@/lib/utils";

const hasRealContent =
  CAREERS.roles.length > 0 ||
  CAREERS.departments.length > 0 ||
  Boolean(CAREERS.intro);

export const metadata: Metadata = {
  title: CAREERS_PAGE_COPY.title,
  description: CAREERS_PAGE_COPY.description,
  ...(!hasRealContent ? { robots: { index: false, follow: false } } : {}),
};

const CARD_BACKGROUNDS = ["bg-sand-100", "bg-blush-100", "bg-sage-100"] as const;

export default function WorkWithUsPage() {
  const showSample = !hasRealContent && isSampleStoriesEnabled;
  const intro = hasRealContent
    ? CAREERS.intro
    : showSample
      ? CAREERS_SAMPLE.intro
      : null;
  const departments = hasRealContent
    ? CAREERS.departments
    : showSample
      ? CAREERS_SAMPLE.departments
      : [];
  const location = hasRealContent
    ? CAREERS.location
    : showSample
      ? CAREERS_SAMPLE.location
      : null;
  const heroSrc = WORKSHOP_PHOTO
    ? asset(WORKSHOP_PHOTO)
    : showSample
      ? WORKSHOP_PHOTO_SAMPLE
      : null;
  const apply = hasRealContent ? CAREERS.apply : null;
  const applyHref = apply?.email
    ? `mailto:${apply.email}`
    : apply?.whatsapp
      ? `https://wa.me/${apply.whatsapp}`
      : null;

  return (
    <section className="w-full bg-cream-50 py-10 lg:py-16">
      <Container>
        <div className="space-y-10">
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-caramel-700">
            {CAREERS_PAGE_COPY.eyebrow}
          </p>

          {!hasRealContent && !showSample ? (
            <div className="space-y-6">
              <h1 className="font-heading text-[34px] lg:text-[46px] leading-[1.15] font-medium text-cocoa-900">
                {CAREERS_PAGE_COPY.title}
              </h1>
              <div className="rounded-[16px] border border-sand-300 bg-sand-100/60 p-8 text-center">
                <p className="text-base text-cocoa-700">
                  {CAREERS_PAGE_COPY.emptyMessage}
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Hero */}
              <div className="relative w-full aspect-[4/5] md:aspect-[16/7] rounded-[16px] overflow-hidden bg-sand-100">
                {heroSrc ? (
                  <Image
                    src={heroSrc}
                    alt="Work with us at Cocomishri"
                    fill
                    sizes="(min-width: 1024px) 1200px, 100vw"
                    className="object-cover"
                  />
                ) : null}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-cocoa-900/35"
                />
                {showSample ? (
                  <div className="absolute top-3.5 left-3.5 z-10">
                    <SampleTag />
                  </div>
                ) : null}
                <div className="relative z-10 h-full flex items-center justify-center p-6 text-center">
                  <h1 className="font-heading text-[34px] md:text-[44px] leading-[1.15] font-medium text-cream-50">
                    Work with us
                  </h1>
                </div>
              </div>

              {/* Intro + Apply now */}
              <div className="max-w-[720px] mx-auto text-center space-y-5">
                {intro ? (
                  <p className="font-heading italic text-[22px] md:text-[24px] leading-snug text-cocoa-900">
                    {intro}
                  </p>
                ) : null}

                {applyHref ? (
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {apply?.email ? (
                      <a
                        href={`mailto:${apply.email}`}
                        className="min-h-[44px] px-6 rounded-pill border border-cocoa-900 text-cocoa-900 text-xs font-semibold tracking-[0.08em] uppercase inline-flex items-center gap-2 hover:bg-cocoa-900 hover:text-cream-50 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                      >
                        <Mail size={15} aria-hidden="true" />
                        <span>APPLY NOW</span>
                      </a>
                    ) : null}
                    {apply?.whatsapp ? (
                      <a
                        href={`https://wa.me/${apply.whatsapp}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] px-6 rounded-pill border border-cocoa-900 text-cocoa-900 text-xs font-semibold tracking-[0.08em] uppercase inline-flex items-center gap-2 hover:bg-cocoa-900 hover:text-cream-50 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                      >
                        <MessageCircle size={15} aria-hidden="true" />
                        <span>APPLY NOW</span>
                      </a>
                    ) : null}
                  </div>
                ) : showSample ? (
                  <div>
                    <span
                      role="link"
                      aria-disabled="true"
                      title="How to apply will be added soon"
                      className="min-h-[44px] px-6 rounded-pill border border-cocoa-900/40 text-cocoa-900/55 text-xs font-semibold tracking-[0.08em] uppercase inline-flex items-center justify-center cursor-not-allowed select-none"
                    >
                      APPLY NOW
                    </span>
                  </div>
                ) : null}
              </div>

              {/* 3 Department cards */}
              {departments.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {departments.map((dept, idx) => (
                    <article
                      key={dept.title}
                      className={cn(
                        "relative rounded-[16px] p-6 sm:p-8 text-center flex flex-col justify-between gap-6",
                        CARD_BACKGROUNDS[idx % CARD_BACKGROUNDS.length]
                      )}
                    >
                      {showSample ? (
                        <div className="absolute top-3 left-3">
                          <SampleTag />
                        </div>
                      ) : null}

                      <div className="space-y-3 pt-3">
                        <div className="flex justify-center">
                          <Sparkle
                            size={20}
                            className="text-cocoa-700"
                            aria-hidden="true"
                          />
                        </div>
                        <h2 className="font-heading text-[26px] md:text-[28px] leading-tight font-medium text-cocoa-900">
                          {dept.title}
                        </h2>
                        <p className="text-[14px] text-cocoa-700 leading-relaxed">
                          {dept.text}
                        </p>
                      </div>

                      <div className="border-t border-cocoa-900/15 pt-4 space-y-1.5">
                        <p className="text-[11px] font-semibold tracking-[0.15em] uppercase text-cocoa-700">
                          ROLES INCLUDE
                        </p>
                        <p className="text-[14px] font-semibold text-cocoa-900">
                          {dept.roles.join(" | ")}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              ) : null}

              {/* Real open roles list if populated */}
              {CAREERS.roles.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {CAREERS.roles.map((role) => (
                    <article
                      key={role.title}
                      className="rounded-[16px] border border-sand-300 bg-white p-6 space-y-2"
                    >
                      <h2 className="font-heading text-xl font-medium text-cocoa-900">
                        {role.title}
                      </h2>
                      <p className="text-[13px] font-semibold tracking-[0.04em] uppercase text-caramel-700">
                        {role.type} · {role.location}
                      </p>
                      <p className="text-[15px] text-cocoa-700 leading-relaxed pt-1">
                        {role.note}
                      </p>
                    </article>
                  ))}
                </div>
              ) : null}

              {location ? (
                <p className="text-center text-sm text-cocoa-700">
                  Location: {location}
                </p>
              ) : null}
            </>
          )}
        </div>

        <MoreFromStory excludeHref="/our-story/work-with-us" />
      </Container>
    </section>
  );
}
