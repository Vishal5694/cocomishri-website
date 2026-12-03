import type { Metadata } from "next";
import Image from "next/image";
import { asset } from "@/lib/asset";
import { FAMILY, WORKSHOP_PHOTO } from "@/lib/story/family";
import { FAMILY_SAMPLE, isSampleStoriesEnabled } from "@/lib/story/samples";
import { Container } from "@/components/layout/Container";
import { MoreFromStory } from "@/components/story/MoreFromStory";
import { SampleTag } from "@/components/story/StoryHeaderDivider";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Meet the family",
  description:
    "The people who cut, stitch, check and fold every Cocomishri piece.",
  ...(FAMILY.length === 0 && !WORKSHOP_PHOTO
    ? { robots: { index: false, follow: false } }
    : {}),
};

export default function FamilyPage() {
  const showSample =
    FAMILY.length === 0 && !WORKSHOP_PHOTO && isSampleStoriesEnabled;
  const members = showSample ? FAMILY_SAMPLE : FAMILY;
  const founders = members.filter((m) => m.group === "founders");
  const team = members.filter((m) => m.group === "team");

  return (
    <section className="w-full bg-cream-50 pt-8 pb-12 md:pt-12 lg:pb-16">
      <Container>
        <h1 className="sr-only">Meet the family</h1>

        {/* Hero */}
        <div className="flex flex-col items-center text-center">
          <div className="relative mx-auto w-[200px] h-[184px] md:w-[240px] md:h-[220px]">
            <svg
              viewBox="0 0 240 120"
              className="absolute inset-x-0 top-0 w-full h-auto overflow-visible"
              aria-hidden="true"
            >
              <path
                id="familyArc"
                d="M 30 110 A 90 90 0 0 1 210 110"
                fill="none"
              />
              <text
                fontSize="15"
                letterSpacing="3"
                fill="#452104"
                fontWeight="600"
                className="font-body"
              >
                <textPath
                  href="#familyArc"
                  startOffset="50%"
                  textAnchor="middle"
                >
                  MEET THE FAMILY
                </textPath>
              </text>
            </svg>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset("/brand/mascot.svg")}
              alt=""
              className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[100px] md:w-[120px] h-auto object-contain"
            />
          </div>

          <p className="mt-4 font-body text-[20px] font-semibold tracking-[0.15em] uppercase text-cocoa-900">
            AT COCOMISHRI
          </p>

          <div
            aria-hidden="true"
            className="mt-5 h-[60px] w-px border-l border-dotted border-cocoa-500"
          />

          <p className="mt-6 font-heading text-[22px] md:text-[26px] leading-snug text-cocoa-900 max-w-[820px]">
            The people who cut, stitch, check and fold every Cocomishri piece.
          </p>
        </div>

        {members.length === 0 ? (
          <div className="mt-12 rounded-[16px] border border-sand-300 bg-sand-100/60 p-8 text-center">
            <p className="text-base text-cocoa-700">
              Introductions are coming soon.
            </p>
          </div>
        ) : (
          <div className="mt-14 space-y-16">
            {/* Founders */}
            {founders.length > 0 ? (
              <div className="space-y-[56px] lg:space-y-[96px]">
                {founders.map((founder, idx) => {
                  const reverse = idx % 2 === 1;
                  return (
                    <article
                      key={`founder-${idx}-${founder.name}`}
                      className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center"
                    >
                      {/* Photo collage */}
                      <div
                        className={cn(
                          "relative max-w-[440px] w-full mx-auto pb-8 pr-6",
                          reverse && "lg:order-2"
                        )}
                      >
                        <div className="relative aspect-[4/5] rounded-[12px] overflow-hidden bg-sand-100 border-[6px] border-cream-50 shadow-sm">
                          {founder.photo ? (
                            <Image
                              src={founder.photo}
                              alt={founder.name}
                              width={520}
                              height={650}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={asset("/brand/mascot.svg")}
                                alt={founder.name}
                                className="w-24 h-24 object-contain opacity-80"
                              />
                            </div>
                          )}
                          {showSample ? (
                            <div className="absolute top-2.5 left-2.5">
                              <SampleTag />
                            </div>
                          ) : null}
                        </div>

                        {founder.secondPhoto ? (
                          <div className="absolute bottom-0 right-0 w-[44%] aspect-square rounded-[12px] overflow-hidden bg-sand-100 border-[6px] border-cream-50 shadow-md">
                            <Image
                              src={founder.secondPhoto}
                              alt={founder.name}
                              width={260}
                              height={260}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : null}
                      </div>

                      {/* Text */}
                      <div
                        className={cn(
                          "space-y-3",
                          reverse && "lg:order-1 lg:pl-8"
                        )}
                      >
                        <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-caramel-700">
                          {founder.role}
                        </p>
                        <h2 className="font-heading text-[30px] md:text-[36px] leading-[1.15] font-medium text-cocoa-900">
                          {founder.name}
                        </h2>
                        <svg
                          viewBox="0 0 90 24"
                          className="w-20 h-6 text-cocoa-500"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M2 12 C 28 2, 56 22, 82 10"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeDasharray="3 4"
                            strokeLinecap="round"
                          />
                          <path
                            d="M77 6 L84 10 L79 16"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <p className="text-[15px] text-cocoa-700 leading-relaxed max-w-[360px]">
                          {founder.note}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : null}

            {/* Team */}
            {team.length > 0 ? (
              <div className="space-y-6 pt-4 border-t border-sand-300">
                <h2 className="font-heading text-2xl font-medium text-cocoa-900">
                  Our team
                </h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                  {team.map((member, idx) => (
                    <article
                      key={`team-${idx}-${member.role}`}
                      className="space-y-2.5"
                    >
                      <div className="relative aspect-[4/5] rounded-[12px] overflow-hidden bg-sand-100">
                        {member.photo ? (
                          <Image
                            src={member.photo}
                            alt={member.name}
                            width={400}
                            height={500}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={asset("/brand/mascot.svg")}
                              alt={member.name}
                              className="w-20 h-20 object-contain opacity-80"
                            />
                          </div>
                        )}
                        {showSample ? (
                          <div className="absolute top-2.5 left-2.5">
                            <SampleTag />
                          </div>
                        ) : null}
                      </div>

                      <div className="space-y-0.5">
                        <h3 className="font-heading text-[18px] font-medium text-cocoa-900">
                          {member.name}
                        </h3>
                        <p className="text-[12px] font-semibold tracking-[0.08em] uppercase text-caramel-700">
                          {member.role}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        )}

        <MoreFromStory excludeHref="/our-story/family" />
      </Container>
    </section>
  );
}
