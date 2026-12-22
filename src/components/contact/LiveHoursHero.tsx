"use client";

import * as React from "react";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { DaySky } from "@/components/contact/DaySky";
import { HoursDial } from "@/components/contact/HoursDial";
import { contactPageContent } from "@/content/pages/contact";
import {
  PHASES,
  getDayPhase,
  getNowIST,
  getSkyBlend,
  getSupportStatus,
  type ISTDateTime,
} from "@/lib/hours";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const heroCopy = contactPageContent.hero;

export function LiveHoursHero() {
  const [nowIST, setNowIST] = React.useState<ISTDateTime | null>(null);

  React.useEffect(() => {
    const readNow = () => {
      const params = new URLSearchParams(window.location.search);
      const override = params.get("now");
      setNowIST(getNowIST(new Date(), override));
    };

    readNow();
    const timer = window.setInterval(readNow, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const phase = nowIST ? getDayPhase(nowIST) : PHASES.morning;
  const blend = nowIST
    ? getSkyBlend(nowIST)
    : { from: PHASES.morning, to: PHASES.morning, t: 0 };
  const status = nowIST ? getSupportStatus(nowIST) : null;

  const isNight = phase.isNight;
  const isEvening = phase.id === "evening";

  const greetingText = nowIST ? heroCopy.greetings[phase.id] : heroCopy.eyebrow;

  return (
    <section
      aria-labelledby="contact-hero-heading"
      className="relative w-full overflow-hidden"
    >
      <DaySky nowIST={nowIST} blend={blend} />

      <div className="relative z-10 max-w-[1200px] mx-auto px-6 py-12 md:py-20 grid grid-cols-1 lg:grid-cols-[1fr_auto] items-center gap-10 lg:gap-14">
        {/* Left: Live greeting, IST time, heading, status & contact actions */}
        <div className="max-w-[540px] pr-10 md:pr-0">
          <p
            className={cn(
              "font-body font-bold text-[16px] leading-snug",
              isNight
                ? "text-blush-500"
                : isEvening
                  ? "text-[#6D2C24]"
                  : "text-blush-700"
            )}
          >
            {greetingText}
          </p>

          {nowIST && status ? (
            <p
              className={cn(
                "mt-1 font-body text-[14px] font-medium",
                isNight
                  ? "text-sand-300"
                  : isEvening
                    ? "text-cocoa-900"
                    : "text-cocoa-700"
              )}
            >
              {heroCopy.timePrefix}{" "}
              <span className="font-semibold tabular-nums">
                {status.formattedTimeIST}
              </span>{" "}
              on {status.dayName}
            </p>
          ) : null}

          <h1
            id="contact-hero-heading"
            className={cn(
              "mt-3 font-heading font-normal text-[34px] md:text-[48px] leading-[1.12]",
              isNight ? "!text-cream-50" : "text-cocoa-900"
            )}
          >
            {heroCopy.heading}
          </h1>

          <p
            className={cn(
              "mt-4 font-body text-[16px] leading-[1.65]",
              isNight
                ? "text-sand-300"
                : isEvening
                  ? "text-cocoa-900"
                  : "text-cocoa-700"
            )}
          >
            {status
              ? heroCopy.statusLines[status.state]
              : heroCopy.neutralStatusLine}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a
              href={`https://wa.me/${siteConfig.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "min-h-[44px] px-6 rounded-pill inline-flex items-center gap-2 font-body font-semibold text-[13px] tracking-[0.06em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                isNight
                  ? "bg-cream-50 text-cocoa-900 hover:bg-sand-100 focus-visible:outline-cream-50"
                  : "bg-cocoa-900 text-cream-50 hover:bg-cocoa-700 focus-visible:outline-cocoa-900"
              )}
            >
              <MessageCircle size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>{heroCopy.actions.whatsappLabel}</span>
            </a>

            <a
              href={siteConfig.phoneHref}
              className={cn(
                "min-h-[44px] px-6 rounded-pill inline-flex items-center gap-2 border font-body font-semibold text-[13px] tracking-[0.04em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                isNight
                  ? "border-cream-50/40 text-cream-50 hover:bg-cream-50/10 focus-visible:outline-cream-50"
                  : "border-cocoa-900 text-cocoa-900 hover:bg-cocoa-900/5 focus-visible:outline-cocoa-900"
              )}
            >
              <Phone size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>
                {heroCopy.actions.callPrefix} {siteConfig.phone}
              </span>
            </a>
          </div>

          <p
            className={cn(
              "mt-4 inline-flex items-center gap-1.5 font-body text-[13.5px]",
              isNight
                ? "text-sand-300"
                : isEvening
                  ? "text-cocoa-900"
                  : "text-cocoa-700"
            )}
          >
            <Mail size={14} strokeWidth={1.6} aria-hidden="true" />
            <span>{heroCopy.actions.emailPrefix}</span>
            <a
              href={`mailto:${siteConfig.emails.care}`}
              className={cn(
                "font-semibold underline underline-offset-4",
                isNight
                  ? "text-cream-50 hover:text-sand-100"
                  : "text-cocoa-900 hover:text-blush-700"
              )}
            >
              {siteConfig.emails.care}
            </a>
          </p>
        </div>

        {/* Right: 24-hour dial card */}
        <div className="flex justify-center lg:justify-end">
          <HoursDial nowIST={nowIST} status={status} phase={phase} />
        </div>
      </div>
    </section>
  );
}
