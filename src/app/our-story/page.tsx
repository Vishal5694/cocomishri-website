import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import { Sparkle } from "@/components/ui/sparkle";
import { EmblemDivider } from "@/components/story/EmblemDivider";
import { StripedFrame } from "@/components/story/StripedFrame";
import { StoryPicture } from "@/components/story/StoryPicture";
import { StoryMosaic } from "@/components/story/StoryMosaic";
import { MoreFromStory } from "@/components/story/MoreFromStory";
import { SampleTag } from "@/components/story/StoryHeaderDivider";
import { resolveStoryImage } from "@/lib/story/story-images";
import { CAREERS } from "@/lib/story/careers";
import { COLLABS, COLLAB_TEXT } from "@/lib/story/collaborations";
import {
  COLLABS_SAMPLE,
  COLLAB_TEXT_SAMPLE,
  isSampleStoriesEnabled,
} from "@/lib/story/samples";
import { asset } from "@/lib/asset";

export const metadata: Metadata = {
  title: "Our story",
  description:
    "Cocomishri is named after our daughter, our little Mishri. Soft, comfortable kidswear made under our own watch, at prices that are fair for families.",
};

export default function OurStoryPage() {
  const work1 = resolveStoryImage("work-1");
  const work2 = resolveStoryImage("work-2");
  const work3 = resolveStoryImage("work-3");
  const hasRealWork =
    Boolean(CAREERS.intro) ||
    CAREERS.roles.length > 0 ||
    CAREERS.departments.length > 0 ||
    (Boolean(work1.src) && !work1.isSample) ||
    (Boolean(work2.src) && !work2.isSample) ||
    (Boolean(work3.src) && !work3.isSample);
  const showWorkSection = hasRealWork || isSampleStoriesEnabled;
  const workIntro =
    CAREERS.intro ??
    (isSampleStoriesEnabled
      ? "A few lines about working with us will go here."
      : null);

  const showCollabSample = COLLABS.length === 0 && isSampleStoriesEnabled;
  const showCollabSection = COLLABS.length > 0 || showCollabSample;
  const collabItems = showCollabSample ? COLLABS_SAMPLE : COLLABS;
  const collabBody = showCollabSample ? COLLAB_TEXT_SAMPLE : COLLAB_TEXT;
  const collabUrl = COLLABS.find((c) => Boolean(c.url))?.url;

  return (
    <div className="flex flex-col w-full bg-cream-50 overflow-x-clip">
      {/* 1) HERO */}
      <section className="relative w-full h-[78vh] md:h-[calc(100vh-72px)] md:min-h-[560px] md:max-h-[860px] overflow-hidden bg-sand-100">
        <StoryPicture
          imageKey="hero"
          priority
          sizes="100vw"
          imgClassName="grayscale"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cocoa-900/30"
        />

        <span
          aria-hidden="true"
          className="hidden md:block absolute left-[48px] top-1/2 -translate-y-1/2 -translate-x-1/2 -rotate-90 font-body text-[12px] tracking-[0.2em] uppercase text-cream-50 whitespace-nowrap"
        >
          ESTD. 2026
        </span>

        <span
          aria-hidden="true"
          className="hidden md:block absolute right-[48px] top-1/2 -translate-y-1/2 translate-x-1/2 rotate-90 font-body text-[12px] tracking-[0.2em] uppercase text-cream-50 whitespace-nowrap"
        >
          ESTD. 2026
        </span>

        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6">
          <h1 className="font-body font-semibold uppercase tracking-[0.04em] text-cream-50 text-[clamp(30px,4.2vw,56px)] leading-[1.12] max-w-[18ch]">
            WHERE LITTLE DREAMS WEAR LOVE
          </h1>
          <p className="md:hidden mt-4 font-body text-[12px] tracking-[0.2em] uppercase text-cream-50">
            ESTD. 2026
          </p>
        </div>
      </section>

      {/* 2) INTRO */}
      <section className="py-16 md:py-[120px]">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-[5fr_auto_6fr] gap-6 md:gap-10 items-center">
            <h2 className="font-heading text-[30px] md:text-[36px] leading-[1.2] font-medium text-cocoa-900">
              Comfort, quality and a fair price.
            </h2>

            <EmblemDivider />

            <div className="max-w-[560px] space-y-4 text-[15px] md:text-[16px] leading-[1.7] text-cocoa-900">
              <p>
                When we searched for our daughter&apos;s naming ceremony outfit,
                most of what we found was shimmery, stiff and scratchy, made to
                look good in pictures but not to feel good on a baby&apos;s
                delicate skin. The few outfits that were truly soft and well made
                cost far more than most families could reasonably pay.
              </p>
              <p>
                We kept asking each other: &ldquo;Why should parents have to
                choose between comfort, quality and a fair price?&rdquo;
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* 3) PHOTO MOSAIC */}
      <section aria-label="Story moments" className="w-full">
        <StoryMosaic />
      </section>

      {/* 4) NAME (id our-little-mishri) */}
      <section
        id="our-little-mishri"
        className="py-16 md:py-[120px] scroll-mt-[96px]"
      >
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-[5fr_auto_6fr] gap-6 md:gap-10 items-center">
            <h2 className="font-heading text-[30px] md:text-[36px] leading-[1.2] font-medium text-cocoa-900">
              What&apos;s a Mishri?
            </h2>

            <EmblemDivider />

            <div className="max-w-[560px] space-y-4 text-[15px] md:text-[16px] leading-[1.7] text-cocoa-900">
              <p>
                At home, Adira has never been just Adira. She is our Mishri.
              </p>
              <p>
                Mishri is the little crystal of sugar that Indian homes have
                always kept close. It&apos;s offered in blessings, shared in
                celebrations and given to children with love. It&apos;s simple,
                pure and sweet, and it makes every moment a little better.
                That&apos;s exactly what she is to us.
              </p>
              <p>
                So when our dream became a brand, the name had to carry her.
                Cocomishri was born.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* 5) FOUNDERS (id it-all-began-with-her) */}
      <section
        id="it-all-began-with-her"
        className="px-4 sm:px-6 scroll-mt-[96px]"
      >
        <StripedFrame className="max-w-[1100px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-[42%_1fr] gap-8 md:gap-12 items-center">
            <div className="relative aspect-[4/5] rounded-[8px] overflow-hidden bg-sand-100">
              <StoryPicture
                imageKey="founders"
                sizes="(min-width: 768px) 420px, 100vw"
              />
            </div>

            <div className="space-y-4 max-w-[560px]">
              <h2 className="font-heading text-[28px] md:text-[32px] leading-[1.2] font-medium text-cocoa-900">
                It all began with her
              </h2>
              <div className="space-y-3.5 text-[15px] md:text-[16px] leading-[1.7] text-cocoa-900">
                <p>
                  Every brand has a beginning. Ours began with a tiny heartbeat
                  and a whole new world.
                </p>
                <p>
                  When our daughter Adira came into our lives, everything
                  changed. Our days got busier, our nights got shorter, and our
                  hearts got fuller than we thought possible.
                </p>
                <p>
                  As her naming ceremony came closer, we wanted one simple thing
                  for her: an outfit as soft and pure as she was. It had to be
                  something she could wear comfortably in our arms, through all
                  the blessings, hugs and photographs.
                </p>
                <p>
                  That question stayed with us long after the ceremony was over.
                  Slowly, it turned into a dream.
                </p>
              </div>
            </div>
          </div>
        </StripedFrame>
      </section>

      {/* 6) ONE-LINER */}
      <section className="py-[56px] md:py-[96px] px-4 text-center">
        <div className="max-w-[680px] mx-auto space-y-3">
          <h2 className="font-heading italic text-[26px] md:text-[30px] leading-snug font-medium text-cocoa-900">
            &ldquo;Would we put this on our Mishri?&rdquo;
          </h2>
          <p className="text-[15px] text-cocoa-700 leading-[1.7]">
            We ask this one question each time. If the answer isn&apos;t a happy
            yes, it doesn&apos;t reach you.
          </p>
        </div>
      </section>

      {/* 7) MADE UNDER OUR WATCH (id made-under-our-watch) */}
      <section
        id="made-under-our-watch"
        className="max-w-[1240px] w-full mx-auto px-4 sm:px-6 scroll-mt-[96px]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-0 items-stretch">
          <div className="bg-sand-100 p-8 md:p-[64px] flex flex-col justify-center">
            <div className="max-w-[560px] space-y-4">
              <h2 className="font-body font-semibold uppercase text-[24px] md:text-[30px] tracking-[0.02em] leading-tight text-cocoa-900">
                MADE UNDER OUR OWN WATCH
              </h2>
              <div className="space-y-3.5 text-[15px] md:text-[16px] leading-[1.7] text-cocoa-900">
                <p>
                  Because Cocomishri carries our daughter&apos;s name, we knew
                  we could never treat it like just another business.
                </p>
                <p>
                  Many manufacturers show beautiful samples, and then quality
                  quietly slips once bulk production begins. We couldn&apos;t
                  let that happen to something named after our child.
                </p>
                <p>
                  So we chose the harder, slower path. Every Cocomishri outfit
                  is made under our own watch. We check the fabric, the
                  stitching and the finish, and every piece gets the same love
                  and attention as the very first one.
                </p>
              </div>
              <div className="pt-2">
                <Link
                  href="/our-story/family"
                  className="min-h-[44px] inline-flex items-center font-body text-[12px] font-semibold tracking-[0.18em] uppercase underline underline-offset-4 text-cocoa-900 hover:text-blush-700 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                >
                  MEET THE FAMILY
                </Link>
              </div>
            </div>
          </div>

          {/* Desktop: 2 cols (tall+short / short+tall); Phone: 2x2 */}
          <div className="grid grid-cols-2 gap-[8px] lg:pl-[8px]">
            <div className="flex flex-col gap-[8px]">
              <div className="relative aspect-square lg:aspect-[3/4] overflow-hidden bg-sand-100">
                <StoryPicture imageKey="watch-1" sizes="(min-width: 1024px) 300px, 50vw" />
              </div>
              <div className="relative aspect-square lg:aspect-[4/3] overflow-hidden bg-sand-100">
                <StoryPicture imageKey="watch-2" sizes="(min-width: 1024px) 300px, 50vw" />
              </div>
            </div>
            <div className="flex flex-col gap-[8px]">
              <div className="relative aspect-square lg:aspect-[4/3] overflow-hidden bg-sand-100">
                <StoryPicture imageKey="watch-3" sizes="(min-width: 1024px) 300px, 50vw" />
              </div>
              <div className="relative aspect-square lg:aspect-[3/4] overflow-hidden bg-sand-100">
                <StoryPicture imageKey="watch-4" sizes="(min-width: 1024px) 300px, 50vw" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8) SOFTNESS (id softness-you-can-feel) — mirrored on desktop; text first on phone */}
      <section
        id="softness-you-can-feel"
        className="max-w-[1240px] w-full mx-auto px-4 sm:px-6 mt-8 lg:mt-12 scroll-mt-[96px]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-0 items-stretch">
          <div className="order-1 lg:order-2 bg-blush-100 p-8 md:p-[64px] flex flex-col justify-center">
            <div className="max-w-[560px] space-y-4">
              <h2 className="font-body font-semibold uppercase text-[24px] md:text-[30px] tracking-[0.02em] leading-tight text-cocoa-900">
                SOFTNESS YOU CAN FEEL
              </h2>
              <div className="space-y-3.5 text-[15px] md:text-[16px] leading-[1.7] text-cocoa-900">
                <p>
                  A baby can&apos;t tell you when something itches. As parents,
                  we&apos;ve learned to read those little signs, and how much
                  comfort really matters.
                </p>
                <p>
                  That&apos;s why fabric is where every Cocomishri piece begins:
                  smooth, breathable and gentle on delicate skin, so little ones
                  can crawl, play, nap and explore freely.
                </p>
              </div>
              <div className="pt-2">
                <Link
                  href="/fabric-care"
                  className="min-h-[44px] inline-flex items-center font-body text-[12px] font-semibold tracking-[0.18em] uppercase underline underline-offset-4 text-cocoa-900 hover:text-blush-700 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                >
                  FABRIC &amp; CARE
                </Link>
              </div>
            </div>
          </div>

          <div className="order-2 lg:order-1 grid grid-cols-2 gap-[8px] lg:pr-[8px]">
            <div className="flex flex-col gap-[8px]">
              <div className="relative aspect-square lg:aspect-[3/4] overflow-hidden bg-sand-100">
                <StoryPicture imageKey="soft-1" sizes="(min-width: 1024px) 300px, 50vw" />
              </div>
              <div className="relative aspect-square lg:aspect-[4/3] overflow-hidden bg-sand-100">
                <StoryPicture imageKey="soft-2" sizes="(min-width: 1024px) 300px, 50vw" />
              </div>
            </div>
            <div className="flex flex-col gap-[8px]">
              <div className="relative aspect-square lg:aspect-[4/3] overflow-hidden bg-sand-100">
                <StoryPicture imageKey="soft-3" sizes="(min-width: 1024px) 300px, 50vw" />
              </div>
              <div className="relative aspect-square lg:aspect-[3/4] overflow-hidden bg-sand-100">
                <StoryPicture imageKey="soft-4" sizes="(min-width: 1024px) 300px, 50vw" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9) ONE-LINER */}
      <section className="py-[56px] md:py-[96px] px-4 text-center">
        <h2 className="font-heading text-[26px] md:text-[30px] leading-snug font-medium text-cocoa-900 max-w-[680px] mx-auto">
          A comfortable child is free to simply be a child.
        </h2>
      </section>

      {/* 10) OUR PROMISE (id our-promise) */}
      <section
        id="our-promise"
        className="w-full bg-sand-100 py-16 md:py-20 px-4 scroll-mt-[96px]"
      >
        <div className="max-w-[640px] mx-auto text-center space-y-6">
          <h2 className="font-body font-semibold uppercase text-[24px] md:text-[30px] tracking-[0.02em] text-cocoa-900">
            OUR PROMISE TO YOU
          </h2>

          <div className="max-w-[520px] mx-auto text-left">
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-[16px] md:text-[17px] text-cocoa-900">
                <Sparkle
                  size={16}
                  className="text-amber-500 shrink-0 mt-1"
                  aria-hidden="true"
                />
                <span>Clothes that feel as good as they look</span>
              </li>
              <li className="flex items-start gap-3 text-[16px] md:text-[17px] text-cocoa-900">
                <Sparkle
                  size={16}
                  className="text-amber-500 shrink-0 mt-1"
                  aria-hidden="true"
                />
                <span>Quality that stays the same, piece after piece</span>
              </li>
              <li className="flex items-start gap-3 text-[16px] md:text-[17px] text-cocoa-900">
                <Sparkle
                  size={16}
                  className="text-amber-500 shrink-0 mt-1"
                  aria-hidden="true"
                />
                <span>Prices that are honest and fair for families</span>
              </li>
              <li className="flex items-start gap-3 text-[16px] md:text-[17px] text-cocoa-900">
                <Sparkle
                  size={16}
                  className="text-amber-500 shrink-0 mt-1"
                  aria-hidden="true"
                />
                <span>
                  In every stitch, the same love we have for our own little one
                </span>
              </li>
            </ul>
          </div>

          <p className="font-heading italic text-[22px] leading-snug text-cocoa-700 pt-2">
            From our family to yours, welcome to Cocomishri.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link href="/shop">
              <Button variant="primary">Shop the collection</Button>
            </Link>
            <Link href="/collections/occasions">
              <Button variant="secondary">Shop occasions</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 11) WORK WITH US */}
      {showWorkSection ? (
        <section className="w-full pt-12 md:pt-16">
          <div className="relative w-full h-[300px] md:h-[420px] bg-caramel-700 overflow-hidden">
            {work1.src ? (
              <>
                <StoryPicture imageKey="work-1" sizes="100vw" />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-cocoa-900/45"
                />
              </>
            ) : null}

            <div className="relative z-10 h-full flex items-center justify-center px-6 text-center">
              <h2 className="font-body font-semibold uppercase text-cream-50 text-[32px] md:text-[44px] tracking-[0.06em]">
                WORK WITH US
              </h2>
            </div>
          </div>

          <Container className="py-10 md:py-12 space-y-8">
            <div className="max-w-[640px] mx-auto text-center space-y-4">
              {workIntro ? (
                <p className="text-[15px] md:text-[16px] leading-[1.7] text-cocoa-700">
                  {workIntro}
                </p>
              ) : null}
              <Link
                href="/our-story/work-with-us"
                className="min-h-[44px] inline-flex items-center font-body text-[12px] font-semibold tracking-[0.18em] uppercase underline underline-offset-4 text-cocoa-900 hover:text-blush-700 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
              >
                KNOW MORE
              </Link>
            </div>

            <div className="flex md:grid md:grid-cols-3 gap-4 overflow-x-auto snap-x snap-mandatory pb-2 md:pb-0">
              {(["work-1", "work-2", "work-3"] as const).map((key) => (
                <div
                  key={key}
                  className="relative shrink-0 w-[72vw] sm:w-[46vw] md:w-auto aspect-[4/5] rounded-[8px] overflow-hidden bg-sand-100 snap-start"
                >
                  <StoryPicture
                    imageKey={key}
                    sizes="(min-width: 768px) 380px, 72vw"
                  />
                </div>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {/* 12) COLLABORATIONS */}
      {showCollabSection ? (
        <section className="px-4 sm:px-6 pt-8 md:pt-12">
          <StripedFrame className="max-w-[1100px] mx-auto relative">
            {showCollabSample ? (
              <div className="mb-4">
                <SampleTag />
              </div>
            ) : null}

            <div className="grid grid-cols-1 md:grid-cols-[45%_auto_1fr] gap-6 md:gap-8 items-center">
              <div className="grid grid-cols-3 gap-3 justify-items-center">
                {collabItems.map((partner, idx) => (
                  <div
                    key={`${partner.name}-${idx}`}
                    className="w-24 h-24 rounded-[8px] bg-sand-100 flex items-center justify-center p-2 text-center"
                  >
                    {"logo" in partner &&
                    typeof partner.logo === "string" &&
                    partner.logo ? (
                      <Image
                        src={asset(partner.logo)}
                        alt={partner.name}
                        width={64}
                        height={64}
                        className="max-w-[64px] max-h-[64px] object-contain grayscale"
                      />
                    ) : (
                      <span className="text-[11px] font-medium text-cocoa-700 leading-tight">
                        {partner.name}
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <EmblemDivider />

              <div className="space-y-3 max-w-[560px]">
                <h2 className="font-heading text-[28px] md:text-[30px] leading-snug font-medium text-cocoa-900">
                  Made better, together
                </h2>
                {collabBody ? (
                  <p className="text-[15px] md:text-[16px] leading-[1.7] text-cocoa-700">
                    {collabBody}
                  </p>
                ) : null}
                {collabUrl ? (
                  <div className="pt-1">
                    <a
                      href={collabUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] inline-flex items-center font-body text-[12px] font-semibold tracking-[0.18em] uppercase underline underline-offset-4 text-cocoa-900 hover:text-blush-700 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                    >
                      KNOW MORE
                    </a>
                  </div>
                ) : null}
              </div>
            </div>
          </StripedFrame>
        </section>
      ) : null}

      {/* 13) MORE FROM OUR STORY */}
      <div className="pb-12">
        <Container>
          <MoreFromStory excludeHref="/our-story" />
        </Container>
      </div>
    </div>
  );
}
