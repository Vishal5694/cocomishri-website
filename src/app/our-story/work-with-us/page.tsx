import type { Metadata } from "next";
import { Mail, MessageCircle } from "lucide-react";
import { CAREERS } from "@/lib/story/careers";
import { StoryPageShell } from "@/components/story/StoryPageShell";

const hasContent = CAREERS.roles.length > 0 || Boolean(CAREERS.intro);

export const metadata: Metadata = {
  title: "Work with us",
  description: "Open roles at Cocomishri.",
  ...(!hasContent ? { robots: { index: false, follow: false } } : {}),
};

export default function WorkWithUsPage() {
  const hasApply = Boolean(CAREERS.apply.email || CAREERS.apply.whatsapp);

  return (
    <StoryPageShell
      title="Work with us"
      intro={CAREERS.intro ?? undefined}
      currentHref="/our-story/work-with-us"
    >
      {!hasContent ? (
        <div className="rounded-[16px] border border-sand-300 bg-sand-100/60 p-8 text-center">
          <p className="text-base text-cocoa-700">
            Open roles will be listed here.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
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

          {hasApply ? (
            <div className="rounded-[16px] bg-sand-100 p-6 space-y-4">
              <h2 className="font-heading text-xl font-medium text-cocoa-900">
                How to apply
              </h2>
              <div className="flex flex-wrap gap-3">
                {CAREERS.apply.email ? (
                  <a
                    href={`mailto:${CAREERS.apply.email}`}
                    className="min-h-[44px] px-5 rounded-pill bg-cocoa-900 text-cream-50 text-sm font-semibold inline-flex items-center gap-2 hover:bg-cocoa-700 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                  >
                    <Mail size={16} aria-hidden="true" />
                    <span>{CAREERS.apply.email}</span>
                  </a>
                ) : null}

                {CAREERS.apply.whatsapp ? (
                  <a
                    href={`https://wa.me/${CAREERS.apply.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-5 rounded-pill border border-cocoa-900 text-cocoa-900 text-sm font-semibold inline-flex items-center gap-2 hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                  >
                    <MessageCircle size={16} aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </StoryPageShell>
  );
}
