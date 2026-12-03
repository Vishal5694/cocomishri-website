import type { Metadata } from "next";
import Image from "next/image";
import { asset } from "@/lib/asset";
import { FAMILY, WORKSHOP_PHOTO, type FamilyMember } from "@/lib/story/family";
import { StoryPageShell } from "@/components/story/StoryPageShell";

export const metadata: Metadata = {
  title: "Meet the family",
  description:
    "The people who cut, stitch, check and fold every Cocomishri piece.",
  ...(FAMILY.length === 0 && !WORKSHOP_PHOTO
    ? { robots: { index: false, follow: false } }
    : {}),
};

function MemberGrid({
  heading,
  members,
}: {
  heading: string;
  members: FamilyMember[];
}) {
  if (members.length === 0) return null;

  return (
    <section className="space-y-5">
      <h2 className="font-heading text-2xl font-medium text-cocoa-900">
        {heading}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {members.map((member) => (
          <article key={`${member.group}-${member.name}`} className="space-y-3">
            <div className="aspect-[4/5] rounded-[16px] overflow-hidden bg-sand-100 flex items-center justify-center">
              {member.photo ? (
                <Image
                  src={asset(member.photo)}
                  alt={member.name}
                  width={480}
                  height={600}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Image
                  src={asset("/brand/mascot.svg")}
                  alt={member.name}
                  width={120}
                  height={120}
                  className="w-24 h-24 object-contain opacity-80"
                />
              )}
            </div>

            <div className="space-y-1">
              <h3 className="font-heading text-[20px] font-medium text-cocoa-900">
                {member.name}
              </h3>
              <p className="text-[13px] font-semibold tracking-[0.06em] uppercase text-caramel-700">
                {member.role}
              </p>
              <p className="text-[15px] text-cocoa-700 leading-relaxed">
                {member.note}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function FamilyPage() {
  const founders = FAMILY.filter((m) => m.group === "founders");
  const team = FAMILY.filter((m) => m.group === "team");

  return (
    <StoryPageShell
      title="Meet the family"
      intro="The people who cut, stitch, check and fold every Cocomishri piece."
      currentHref="/our-story/family"
    >
      {FAMILY.length === 0 && !WORKSHOP_PHOTO ? (
        <div className="rounded-[16px] border border-sand-300 bg-sand-100/60 p-8 text-center">
          <p className="text-base text-cocoa-700">
            Introductions are coming soon.
          </p>
        </div>
      ) : (
        <div className="space-y-12">
          {WORKSHOP_PHOTO ? (
            <div className="w-full rounded-[20px] overflow-hidden bg-sand-100">
              <Image
                src={asset(WORKSHOP_PHOTO)}
                alt="Cocomishri workshop"
                width={1200}
                height={675}
                className="w-full h-auto object-cover"
              />
            </div>
          ) : null}

          <MemberGrid heading="Founders" members={founders} />
          <MemberGrid heading="Our team" members={team} />
        </div>
      )}
    </StoryPageShell>
  );
}
