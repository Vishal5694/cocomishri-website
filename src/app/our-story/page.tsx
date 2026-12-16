import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { DashedEmblem } from "@/components/story/DashedEmblem";
import { DoubleCrystalFrame } from "@/components/story/DoubleCrystalFrame";
import { MomentsTicker } from "@/components/story/MomentsTicker";
import { PhilosophyGrid } from "@/components/story/PhilosophyGrid";
import { StoryPicture } from "@/components/story/StoryPicture";
import { StoryMosaic } from "@/components/story/StoryMosaic";
import { getContent } from "@/content";
import {
  HERO_BLUR_DATA_URL,
  resolveStoryImage,
} from "@/content/our-story";
import { asset } from "@/lib/asset";

const content = getContent("ourStory");

export const metadata: Metadata = {
  title: content.metadata.title,
  description: content.metadata.description,
};

export default function OurStoryPage() {
  const workBand = resolveStoryImage(content.workBand.imageKey);
  const work1 = resolveStoryImage(content.workshop.imageKeys[0]);
  const work2 = resolveStoryImage(content.workshop.imageKeys[1]);
  const work3 = resolveStoryImage(content.workshop.imageKeys[2]);
  const collabPhoto = resolveStoryImage(content.collaborations.imageKey);

  const showSamples = process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true";
  const isCollabSample =
    content.collaborations.items.length === 0 && showSamples;
  const showCollabSection =
    content.collaborations.items.length > 0 || showSamples;
  const collabUrl = content.collaborations.items.find((c) => Boolean(c.url))
    ?.url;

  return (
    <div className="flex flex-col w-full bg-cream-50 overflow-x-clip">
      {/* 1) HERO */}
      <section
        data-transparent-header
        className="relative w-full h-[88svh] md:h-[100svh] md:min-h-[600px] md:max-h-[960px] overflow-hidden bg-cocoa-900"
      >
        <StoryPicture
          imageKey={content.hero.imageKey}
          priority
          sizes="100vw"
          blurDataURL={HERO_BLUR_DATA_URL}
          imgClassName="object-[center_55%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            // Nicobar's .26 centre stop for the final mid-tone hero photo; raised to .36 for sample photo contrast
            background:
              "radial-gradient(55% 45% at 50% 50%, rgba(0,0,0,.36) 0%, rgba(0,0,0,.12) 65%, rgba(0,0,0,.06) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[160px] bg-gradient-to-b from-cocoa-900/35 to-transparent pointer-events-none"
        />

        <div className="relative z-10 h-full flex items-center justify-center px-4 pt-16 lg:pt-[72px]">
          <div className="flex items-center justify-center gap-[14px] md:gap-[56px]">
            <p
              aria-hidden="true"
              className="[writing-mode:vertical-rl] rotate-180 font-body font-medium text-[11px] md:text-[14px] tracking-[0.2em] uppercase text-cream-50 whitespace-nowrap [text-shadow:0_1px_12px_rgba(0,0,0,0.2)]"
            >
              {content.hero.estd}
            </p>

            <h1 className="font-body font-light uppercase tracking-[0.01em] leading-[1.1] !text-cream-50 text-center text-[22px] md:text-[34px] w-[230px] md:w-[430px] [text-shadow:0_1px_12px_rgba(0,0,0,0.2)]">
              {content.hero.title}
            </h1>

            <p
              aria-hidden="true"
              className="[writing-mode:vertical-rl] font-body font-medium text-[11px] md:text-[14px] tracking-[0.2em] uppercase text-cream-50 whitespace-nowrap [text-shadow:0_1px_12px_rgba(0,0,0,0.2)]"
            >
              {content.hero.estd}
            </p>
          </div>
        </div>

        <a
          href={content.hero.scrollHref}
          aria-label={content.hero.scrollAriaLabel}
          className="absolute left-1/2 -translate-x-1/2 bottom-[22px] md:bottom-[28px] z-10 flex flex-col items-center gap-[8px] text-cream-50 [text-shadow:0_1px_12px_rgba(0,0,0,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-50/80 rounded-sm"
        >
          <span className="font-body text-[10px] uppercase tracking-[0.2em] text-cream-50 whitespace-nowrap">
            {content.hero.scrollLabel}
          </span>
          <ArrowDown
            strokeWidth={1.6}
            className="w-[14px] h-[14px] text-cream-50"
            aria-hidden="true"
          />
        </a>
      </section>

      {/* 2) INTRO */}
      <section
        id={content.intro.id}
        className="py-[56px] md:py-[96px] scroll-mt-0"
      >
        <div className="max-w-[1240px] mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-[400px_140px_1fr] items-start md:items-center">
            <h2 className="font-body font-light uppercase text-[26px] md:text-[34px] leading-[1.1] tracking-[0.01em] text-cocoa-900">
              {content.intro.headingLines[0]}
              <br className="hidden md:block" /> {content.intro.headingLines[1]}
              <br className="hidden md:block" /> {content.intro.headingLines[2]}
            </h2>

            <DashedEmblem />

            <p className="md:justify-self-end md:max-w-[500px] font-body font-light text-[16px] leading-[1.7] text-cocoa-700">
              {content.intro.paragraph}
            </p>
          </div>
        </div>
      </section>

      {/* 3) PHOTO MOSAIC */}
      <section aria-label={content.mosaic.ariaLabel} className="w-full py-0">
        <StoryMosaic />
      </section>

      {/* 4) SMALL CRYSTALS, BIG BLESSINGS (id our-little-mishri) */}
      <section
        id={content.mishri.id}
        className="py-[56px] md:py-[96px] scroll-mt-0"
      >
        <div className="max-w-[1240px] mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-[400px_140px_1fr] items-start md:items-center">
            <h2 className="font-body font-light uppercase text-[26px] md:text-[34px] leading-[1.1] tracking-[0.01em] text-cocoa-900">
              {content.mishri.headingLines[0]}
              <br className="hidden md:block" /> {content.mishri.headingLines[1]}
            </h2>

            <DashedEmblem icon="crystal" />

            <p className="md:justify-self-end md:max-w-[500px] font-body font-light text-[16px] leading-[1.7] text-cocoa-700">
              {content.mishri.paragraph}
            </p>
          </div>
        </div>
      </section>

      {/* 5) MADE BY PARENTS, FOR LITTLE ONES (id it-all-began-with-her) */}
      <section
        id={content.founders.id}
        className="pt-0 pb-[56px] md:pb-[96px] scroll-mt-0"
      >
        <div className="px-4 sm:px-6">
          <DoubleCrystalFrame>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-[32px] md:gap-[60px] items-center">
              <div className="bg-paper pt-[14px] px-[14px] pb-[56px] shadow-[0_10px_30px_rgba(69,33,4,0.10)] -rotate-[1.5deg] md:-rotate-2 md:hover:rotate-0 transition-transform duration-[400ms] ease-out motion-reduce:transition-none motion-reduce:transform-none">
                <div className="relative aspect-[3/2] overflow-hidden bg-sand-100">
                  <StoryPicture
                    imageKey={content.founders.imageKey}
                    sizes="(min-width: 768px) 460px, 100vw"
                    imgClassName="object-[center_30%]"
                  />
                </div>
                <p className="mt-[14px] text-center font-heading italic font-normal text-[17px] md:text-[20px] text-cocoa-700">
                  {content.founders.polaroidCaption}
                </p>
              </div>

              <div>
                <h2 className="font-body font-light uppercase text-[26px] md:text-[34px] leading-[1.1] tracking-[0.01em] text-cocoa-900 mb-[22px]">
                  {content.founders.headingLines[0]}
                  <br className="hidden md:block" />{" "}
                  {content.founders.headingLines[1]}
                </h2>
                <div className="space-y-[14px] font-body font-light text-[16px] leading-[1.7] text-cocoa-700">
                  {content.founders.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </div>
            </div>
          </DoubleCrystalFrame>
        </div>

        <MomentsTicker />
      </section>

      {/* 6) OUR DESIGN PHILOSOPHY + MINDFULNESS AT COCOMISHRI */}
      <PhilosophyGrid />

      {/* 7) CULTURE LINE */}
      <section className="pt-0 pb-[56px] md:pb-[96px]">
        <div className="max-w-[1000px] mx-auto px-6 text-center">
          <p className="font-body font-light uppercase text-[22px] md:text-[30px] leading-[1.25] text-cocoa-900">
            {content.culture.line}
          </p>
        </div>
      </section>

      {/* 8) WORK WITH US BAND */}
      <section className="w-full pt-0 pb-[56px] md:pb-[96px]">
        <Link
          href={content.workBand.href}
          aria-label={content.workBand.ariaLabel}
          className="group relative block w-full h-[360px] md:h-[696px] overflow-hidden bg-cocoa-900 hover:no-underline focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
        >
          {workBand.src ? (
            <Image
              src={workBand.src}
              alt={workBand.alt}
              fill
              sizes="100vw"
              loading="lazy"
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          ) : null}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ backgroundColor: "rgba(43,20,3,0.35)" }}
          />
          <div className="relative z-10 h-full flex items-center justify-center px-6 text-center">
            <span className="font-body font-normal uppercase text-[26px] md:text-[34px] tracking-[0.02em] text-cream-50">
              {content.workBand.label}
            </span>
          </div>
        </Link>
      </section>

      {/* 9) OUR WORKSHOP */}
      <section
        id={content.workshop.id}
        className="pt-0 pb-[56px] md:pb-[96px] scroll-mt-0"
      >
        <div className="max-w-[640px] mx-auto px-6 text-center">
          <div className="space-y-[14px] font-body font-light text-[15px] leading-[1.75] text-cocoa-700">
            {content.workshop.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>

          <div className="mt-[14px]">
            <Link
              href={content.workshop.linkHref}
              className="min-h-[44px] inline-flex items-center font-body font-semibold text-[12px] uppercase tracking-[0.16em] text-cocoa-900 hover:text-blush-700 hover:no-underline focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              <span className="border-b border-cocoa-900 pb-[3px]">
                {content.workshop.linkText} &rarr;
              </span>
            </Link>
          </div>
        </div>

        <div className="mt-[56px] max-w-[1320px] mx-auto px-6">
          <div className="flex md:grid md:grid-cols-3 gap-[8px] overflow-x-auto snap-x snap-mandatory pb-2 md:pb-0">
            {/* work-1: arch-clipped photo inside blush-100 tile */}
            <div className="shrink-0 w-[80vw] md:w-auto aspect-[4/5] bg-blush-100 snap-start overflow-hidden">
              <div
                className="relative w-full h-full overflow-hidden"
                style={{ borderRadius: "50% 50% 0 0 / 38% 38% 0 0" }}
              >
                {work1.src ? (
                  <Image
                    src={work1.src}
                    alt={work1.alt}
                    fill
                    sizes="(min-width: 768px) 430px, 80vw"
                    loading="lazy"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center w-full h-full">
                    <Image
                      src={asset("/brand/mascot.svg")}
                      alt={work1.alt}
                      width={96}
                      height={96}
                      loading="lazy"
                      className="w-20 h-20 object-contain opacity-80"
                    />
                  </div>
                )}
              </div>
            </div>

            {[work2, work3].map((photo, idx) => (
              <div
                key={idx}
                className="relative shrink-0 w-[80vw] md:w-auto aspect-[4/5] bg-sand-100 snap-start overflow-hidden"
              >
                {photo.src ? (
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 768px) 430px, 80vw"
                    loading="lazy"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center w-full h-full">
                    <Image
                      src={asset("/brand/mascot.svg")}
                      alt={photo.alt}
                      width={96}
                      height={96}
                      loading="lazy"
                      className="w-20 h-20 object-contain opacity-80"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10) COLLABORATIONS */}
      {showCollabSection ? (
        <section className="px-4 sm:px-6 pt-0 pb-[56px] md:pb-[96px]">
          <DoubleCrystalFrame>
            {isCollabSample ? (
              <span className="inline-block mb-4 px-2.5 py-0.5 rounded-pill bg-caramel-100 text-caramel-700 text-[11px] font-semibold uppercase tracking-wider">
                {content.collaborations.sampleTag}
              </span>
            ) : null}

            <div className="grid grid-cols-1 md:grid-cols-[45%_80px_1fr] gap-4 md:gap-8 items-center">
              <div className="relative aspect-[4/3] overflow-hidden bg-sand-100">
                {collabPhoto.src ? (
                  <Image
                    src={collabPhoto.src}
                    alt={collabPhoto.alt}
                    fill
                    sizes="(min-width: 768px) 460px, 100vw"
                    loading="lazy"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center w-full h-full">
                    <Image
                      src={asset("/brand/mascot.svg")}
                      alt={collabPhoto.alt}
                      width={96}
                      height={96}
                      loading="lazy"
                      className="w-20 h-20 object-contain opacity-80"
                    />
                  </div>
                )}
              </div>

              <DashedEmblem icon="crystal" className="md:w-[80px]" />

              <div className="space-y-[14px] font-body font-light text-[14px] leading-[1.65] text-cocoa-700">
                {isCollabSample ? (
                  content.collaborations.sampleParagraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))
                ) : (
                  <>
                    {content.collaborations.text ? (
                      <p>{content.collaborations.text}</p>
                    ) : null}
                    {collabUrl ? (
                      <div className="pt-1">
                        <a
                          href={collabUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[44px] inline-flex items-center font-body font-semibold text-[12px] uppercase tracking-[0.16em] text-cocoa-900 hover:text-blush-700 hover:no-underline focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                        >
                          <span className="border-b border-cocoa-900 pb-[3px]">
                            {content.collaborations.linkText} &rarr;
                          </span>
                        </a>
                      </div>
                    ) : null}
                  </>
                )}
              </div>
            </div>
          </DoubleCrystalFrame>
        </section>
      ) : null}
    </div>
  );
}
