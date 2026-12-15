import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/button";
import { Sparkle } from "@/components/ui/sparkle";
import {
  DashedEmblem,
  MishriCrystalIcon,
} from "@/components/story/DashedEmblem";
import { MomentsTicker } from "@/components/story/MomentsTicker";
import { EmblemDivider } from "@/components/story/EmblemDivider";
import { StripedFrame } from "@/components/story/StripedFrame";
import { StoryPicture } from "@/components/story/StoryPicture";
import { StoryMosaic } from "@/components/story/StoryMosaic";
import { MoreFromStory } from "@/components/story/MoreFromStory";
import {
  HERO_BLUR_DATA_URL,
  resolveStoryImage,
} from "@/lib/story/story-images";
import { CAREERS } from "@/lib/story/careers";
import { COLLABS, COLLAB_TEXT } from "@/lib/story/collaborations";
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

  // Section 8 (Work with us): ONLY when real careers data or real work photos exist
  const showWorkSection =
    Boolean(CAREERS.intro) ||
    CAREERS.roles.length > 0 ||
    CAREERS.departments.length > 0 ||
    (Boolean(work1.src) && !work1.isSample) ||
    (Boolean(work2.src) && !work2.isSample) ||
    (Boolean(work3.src) && !work3.isSample);

  // Section 9 (Collaborations): ONLY when COLLABS has real items
  const showCollabSection = COLLABS.length > 0;
  const collabUrl = COLLABS.find((c) => Boolean(c.url))?.url;

  return (
    <div className="flex flex-col w-full bg-cream-50 overflow-x-clip">
      {/* 1) HERO */}
      <section className="relative w-full h-[78vh] md:h-[calc(100vh-72px)] md:min-h-[560px] md:max-h-[900px] overflow-hidden bg-cocoa-900">
        <StoryPicture
          imageKey="hero"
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

        <div className="relative z-10 h-full flex items-center justify-center px-4">
          <div className="flex items-center justify-center gap-[14px] md:gap-[56px]">
            <p
              aria-hidden="true"
              className="[writing-mode:vertical-rl] rotate-180 font-body font-medium text-[11px] md:text-[14px] tracking-[0.2em] uppercase text-cream-50 whitespace-nowrap [text-shadow:0_1px_12px_rgba(0,0,0,0.2)]"
            >
              Estd. 2026
            </p>

            <h1 className="font-body font-light uppercase tracking-[0.01em] leading-[1.1] !text-cream-50 text-center text-[22px] md:text-[34px] w-[230px] md:w-[430px] [text-shadow:0_1px_12px_rgba(0,0,0,0.2)]">
              Where little dreams wear love
            </h1>

            <p
              aria-hidden="true"
              className="[writing-mode:vertical-rl] font-body font-medium text-[11px] md:text-[14px] tracking-[0.2em] uppercase text-cream-50 whitespace-nowrap [text-shadow:0_1px_12px_rgba(0,0,0,0.2)]"
            >
              Estd. 2026
            </p>
          </div>
        </div>

        <a
          href="#intro"
          aria-label="Scroll to our story"
          className="absolute left-1/2 -translate-x-1/2 bottom-[22px] md:bottom-[28px] z-10 flex flex-col items-center gap-[8px] text-cream-50 [text-shadow:0_1px_12px_rgba(0,0,0,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream-50/80 rounded-sm"
        >
          <span className="font-body text-[10px] uppercase tracking-[0.2em] text-cream-50 whitespace-nowrap">
            Our story
          </span>
          <ArrowDown
            strokeWidth={1.6}
            className="w-[14px] h-[14px] text-cream-50"
            aria-hidden="true"
          />
        </a>
      </section>

      {/* 2) INTRO */}
      <section id="intro" className="py-[56px] md:py-[96px] scroll-mt-0">
        <div className="max-w-[1240px] mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-[400px_140px_1fr] items-start md:items-center">
            <h2 className="font-body font-light uppercase text-[26px] md:text-[34px] leading-[1.1] tracking-[0.01em] text-cocoa-900">
              What does modern
              <br className="hidden md:block" /> Indian kidswear
              <br className="hidden md:block" /> look like?
            </h2>

            <DashedEmblem />

            <p className="md:justify-self-end md:max-w-[500px] font-body font-light text-[16px] leading-[1.7] text-cocoa-700">
              Somewhere between heavy festive outfits and plain everyday basics,
              we found a quieter space: simple shapes, gentle colours and little
              Indian touches, made for how children really live today.
              We&apos;re not just dressing little ones. We&apos;re shaping a
              modern Indian way to grow up in comfort.
            </p>
          </div>
        </div>
      </section>

      {/* 3) PHOTO MOSAIC */}
      <section aria-label="Story moments" className="w-full py-0">
        <StoryMosaic />
      </section>

      {/* 4) SMALL CRYSTALS, BIG BLESSINGS (id our-little-mishri) */}
      <section
        id="our-little-mishri"
        className="py-[56px] md:py-[96px] scroll-mt-0"
      >
        <div className="max-w-[1240px] mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-[400px_140px_1fr] items-start md:items-center">
            <h2 className="font-body font-light uppercase text-[26px] md:text-[34px] leading-[1.1] tracking-[0.01em] text-cocoa-900">
              Small crystals,
              <br className="hidden md:block" /> big blessings
            </h2>

            <DashedEmblem icon="crystal" />

            <p className="md:justify-self-end md:max-w-[500px] font-body font-light text-[16px] leading-[1.7] text-cocoa-700">
              A pinch of mishri is never just sugar. In Indian homes, it carries
              a wish, a blessing, a little love passed from one hand to another,
              at temples, naming ceremonies and every happy moment in between.
              We believe the clothes children grow up in should feel the same
              way: small things, made with care, that quietly hold a lot of love
              and stay close through every milestone.
            </p>
          </div>
        </div>
      </section>

      {/* 5) MADE BY PARENTS, FOR LITTLE ONES (id it-all-began-with-her) */}
      <section
        id="it-all-began-with-her"
        className="pt-0 pb-[56px] md:pb-[96px] scroll-mt-0"
      >
        <div className="px-4 sm:px-6">
          <div className="max-w-[1140px] mx-auto border border-sand-300 rounded-[6px] p-[10px]">
            <div className="relative border border-sand-300 rounded-[4px] py-[28px] px-[20px] md:py-[56px] md:px-[60px]">
              <span
                aria-hidden="true"
                className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-cream-50 px-[14px] flex items-center justify-center"
              >
                <MishriCrystalIcon size={20} />
              </span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-[32px] md:gap-[60px] items-center">
                <div className="bg-paper pt-[14px] px-[14px] pb-[56px] shadow-[0_10px_30px_rgba(69,33,4,0.10)] -rotate-[1.5deg] md:-rotate-2 md:hover:rotate-0 transition-transform duration-[400ms] ease-out motion-reduce:transition-none motion-reduce:transform-none">
                  <div className="relative aspect-[3/2] overflow-hidden bg-sand-100">
                    <StoryPicture
                      imageKey="founders"
                      sizes="(min-width: 768px) 460px, 100vw"
                      imgClassName="object-[center_30%]"
                    />
                  </div>
                  <p className="mt-[14px] text-center font-heading italic font-normal text-[17px] md:text-[20px] text-cocoa-700">
                    where it all began
                  </p>
                </div>

                <div>
                  <h2 className="font-body font-light uppercase text-[26px] md:text-[34px] leading-[1.1] tracking-[0.01em] text-cocoa-900 mb-[22px]">
                    Made by parents,
                    <br className="hidden md:block" /> for little ones.
                  </h2>
                  <div className="space-y-[14px] font-body font-light text-[16px] leading-[1.7] text-cocoa-700">
                    <p>
                      We&apos;re a family-run label that believes the clothes
                      children grow up in matter as much as the moments they
                      grow up in. Every piece we make is one we&apos;d happily
                      put on our own child.
                    </p>
                    <p>
                      We blend the warmth of Indian traditions with simple,
                      modern design: gentle colours, soft fabrics and easy
                      shapes, for everyday play and for the big days, from
                      naming ceremonies to first birthdays.
                    </p>
                    <p>
                      And we make it all under our own watch. We check the
                      fabric, the stitching and the finish, so every piece
                      reaches you with the same care as the very first one.
                    </p>
                  </div>
                </div>
              </div>

              <span
                aria-hidden="true"
                className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 bg-cream-50 px-[14px] flex items-center justify-center"
              >
                <MishriCrystalIcon size={20} />
              </span>
            </div>
          </div>
        </div>

        <MomentsTicker />
      </section>

      {/* 6) MADE UNDER OUR OWN WATCH (id made-under-our-watch) */}
      <section
        id="made-under-our-watch"
        className="max-w-[1240px] w-full mx-auto px-4 sm:px-6 pb-[56px] md:pb-[96px] scroll-mt-0"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-0 items-stretch">
          <div className="bg-sand-100 p-8 md:p-[56px] flex flex-col justify-center">
            <div className="max-w-[520px] space-y-4">
              <h2 className="font-heading font-medium text-[clamp(28px,2.6vw,38px)] leading-[1.2] text-cocoa-900">
                Made under our own watch
              </h2>
              <div className="space-y-4 text-[16px] md:text-[17px] leading-[1.75] text-cocoa-700">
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

              <div className="pt-3 border-t border-sand-300 space-y-1.5">
                <p className="font-heading italic text-[24px] leading-snug text-cocoa-900">
                  &ldquo;Would we put this on our Mishri?&rdquo;
                </p>
                <p className="text-[15px] leading-[1.7] text-cocoa-700">
                  We ask this one question each time. If the answer isn&apos;t a
                  happy yes, it doesn&apos;t reach you.
                </p>
              </div>

              <div className="pt-1">
                <Link
                  href="/our-story/family"
                  className="min-h-[44px] inline-flex items-center font-body text-[13px] font-semibold tracking-[0.16em] uppercase underline underline-offset-4 text-cocoa-900 hover:text-blush-700 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                >
                  Meet the family
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-[8px] lg:pl-[8px]">
            <div className="flex flex-col gap-[8px]">
              <div className="relative aspect-square lg:aspect-[3/4] overflow-hidden bg-sand-100">
                <StoryPicture
                  imageKey="watch-1"
                  sizes="(min-width: 1024px) 300px, 50vw"
                />
              </div>
              <div className="relative aspect-square lg:aspect-[4/3] overflow-hidden bg-sand-100">
                <StoryPicture
                  imageKey="watch-2"
                  sizes="(min-width: 1024px) 300px, 50vw"
                />
              </div>
            </div>
            <div className="flex flex-col gap-[8px]">
              <div className="relative aspect-square lg:aspect-[4/3] overflow-hidden bg-sand-100">
                <StoryPicture
                  imageKey="watch-3"
                  sizes="(min-width: 1024px) 300px, 50vw"
                />
              </div>
              <div className="relative aspect-square lg:aspect-[3/4] overflow-hidden bg-sand-100">
                <StoryPicture
                  imageKey="watch-4"
                  sizes="(min-width: 1024px) 300px, 50vw"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7) SOFTNESS YOU CAN FEEL (id softness-you-can-feel) — mirrored on desktop; text first on phone */}
      <section
        id="softness-you-can-feel"
        className="max-w-[1240px] w-full mx-auto px-4 sm:px-6 pb-[56px] md:pb-[96px] scroll-mt-0"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-0 items-stretch">
          <div className="order-1 lg:order-2 bg-blush-100 p-8 md:p-[56px] flex flex-col justify-center">
            <div className="max-w-[520px] space-y-4">
              <h2 className="font-heading font-medium text-[clamp(28px,2.6vw,38px)] leading-[1.2] text-cocoa-900">
                Softness you can feel
              </h2>
              <div className="space-y-4 text-[16px] md:text-[17px] leading-[1.75] text-cocoa-700">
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

              <p className="font-heading italic text-[22px] leading-snug text-cocoa-900 pt-2">
                A comfortable child is free to simply be a child.
              </p>

              <div className="pt-1">
                <Link
                  href="/fabric-care"
                  className="min-h-[44px] inline-flex items-center font-body text-[13px] font-semibold tracking-[0.16em] uppercase underline underline-offset-4 text-cocoa-900 hover:text-blush-700 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                >
                  Fabric &amp; care
                </Link>
              </div>
            </div>
          </div>

          <div className="order-2 lg:order-1 grid grid-cols-2 gap-[8px] lg:pr-[8px]">
            <div className="flex flex-col gap-[8px]">
              <div className="relative aspect-square lg:aspect-[3/4] overflow-hidden bg-sand-100">
                <StoryPicture
                  imageKey="soft-1"
                  sizes="(min-width: 1024px) 300px, 50vw"
                />
              </div>
              <div className="relative aspect-square lg:aspect-[4/3] overflow-hidden bg-sand-100">
                <StoryPicture
                  imageKey="soft-2"
                  sizes="(min-width: 1024px) 300px, 50vw"
                />
              </div>
            </div>
            <div className="flex flex-col gap-[8px]">
              <div className="relative aspect-square lg:aspect-[4/3] overflow-hidden bg-sand-100">
                <StoryPicture
                  imageKey="soft-3"
                  sizes="(min-width: 1024px) 300px, 50vw"
                />
              </div>
              <div className="relative aspect-square lg:aspect-[3/4] overflow-hidden bg-sand-100">
                <StoryPicture
                  imageKey="soft-4"
                  sizes="(min-width: 1024px) 300px, 50vw"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8) WORK WITH US — ONLY when real careers data or real work photos exist */}
      {showWorkSection ? (
        <section className="w-full pb-[56px] md:pb-[96px]">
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
              <h2 className="font-heading font-medium text-cream-50 text-[clamp(30px,3.2vw,44px)]">
                Work with us
              </h2>
            </div>
          </div>

          <Container className="pt-10 md:pt-12 space-y-8">
            <div className="max-w-[520px] mx-auto text-center space-y-4">
              {CAREERS.intro ? (
                <p className="text-[16px] md:text-[17px] leading-[1.75] text-cocoa-700">
                  {CAREERS.intro}
                </p>
              ) : null}
              <Link
                href="/our-story/work-with-us"
                className="min-h-[44px] inline-flex items-center font-body text-[13px] font-semibold tracking-[0.16em] uppercase underline underline-offset-4 text-cocoa-900 hover:text-blush-700 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
              >
                Know more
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

      {/* 9) COLLABORATIONS — ONLY when COLLABS has real items */}
      {showCollabSection ? (
        <section className="px-4 sm:px-6 pb-[56px] md:pb-[96px]">
          <StripedFrame className="max-w-[1100px] mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-[45%_auto_1fr] gap-6 md:gap-8 items-center">
              <div className="grid grid-cols-3 gap-3 justify-items-center">
                {COLLABS.map((partner, idx) => (
                  <div
                    key={`${partner.name}-${idx}`}
                    className="w-24 h-24 rounded-[8px] bg-sand-100 flex items-center justify-center p-2 text-center"
                  >
                    {partner.logo ? (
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

              <div className="space-y-3 max-w-[520px]">
                <h2 className="font-heading font-medium text-[clamp(28px,2.6vw,38px)] leading-[1.2] text-cocoa-900">
                  Made better, together
                </h2>
                {COLLAB_TEXT ? (
                  <p className="text-[16px] md:text-[17px] leading-[1.75] text-cocoa-700">
                    {COLLAB_TEXT}
                  </p>
                ) : null}
                {collabUrl ? (
                  <div className="pt-1">
                    <a
                      href={collabUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] inline-flex items-center font-body text-[13px] font-semibold tracking-[0.16em] uppercase underline underline-offset-4 text-cocoa-900 hover:text-blush-700 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                    >
                      Know more
                    </a>
                  </div>
                ) : null}
              </div>
            </div>
          </StripedFrame>
        </section>
      ) : null}

      {/* 10) OUR PROMISE (id our-promise) — always last before "More from our story" */}
      <section
        id="our-promise"
        className="w-full bg-sand-100 py-[56px] md:py-[96px] px-4 scroll-mt-0"
      >
        <div className="max-w-[640px] mx-auto text-center space-y-6">
          <h2 className="font-heading font-medium text-[clamp(30px,3.2vw,44px)] leading-[1.18] text-cocoa-900">
            Our promise to you
          </h2>

          <div className="max-w-[520px] mx-auto text-left">
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-[16px] md:text-[17px] leading-[1.75] text-cocoa-900">
                <Sparkle
                  size={16}
                  className="text-amber-500 shrink-0 mt-1.5"
                  aria-hidden="true"
                />
                <span>Clothes that feel as good as they look</span>
              </li>
              <li className="flex items-start gap-3 text-[16px] md:text-[17px] leading-[1.75] text-cocoa-900">
                <Sparkle
                  size={16}
                  className="text-amber-500 shrink-0 mt-1.5"
                  aria-hidden="true"
                />
                <span>Quality that stays the same, piece after piece</span>
              </li>
              <li className="flex items-start gap-3 text-[16px] md:text-[17px] leading-[1.75] text-cocoa-900">
                <Sparkle
                  size={16}
                  className="text-amber-500 shrink-0 mt-1.5"
                  aria-hidden="true"
                />
                <span>Prices that are honest and fair for families</span>
              </li>
              <li className="flex items-start gap-3 text-[16px] md:text-[17px] leading-[1.75] text-cocoa-900">
                <Sparkle
                  size={16}
                  className="text-amber-500 shrink-0 mt-1.5"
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

      {/* MORE FROM OUR STORY */}
      <div className="pb-12">
        <Container>
          <MoreFromStory excludeHref="/our-story" />
        </Container>
      </div>
    </div>
  );
}
