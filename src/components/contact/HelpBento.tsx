"use client";

import * as React from "react";
import Link from "next/link";
import {
  Building2,
  CreditCard,
  Gift,
  MessageCircle,
  Minus,
  Package,
  Plus,
  RotateCcw,
  Ruler,
  Sparkles,
  Truck,
} from "lucide-react";
import { contactPageContent } from "@/content/pages/contact";
import { formatINR, siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const bentoCopy = contactPageContent.bento;
type BentoCard = (typeof bentoCopy.cards)[number];
type BentoIconName = BentoCard["icon"];

const CLOSED_CARD_SURFACES = [
  "bg-[#FFFFFF]",
  "bg-blush-100",
  "bg-sage-100",
  "bg-sand-100",
] as const;

function fillFacts(template: string): string {
  return template
    .replaceAll("{dispatchDays}", siteConfig.shipping.dispatchDays)
    .replaceAll("{deliveryDays}", siteConfig.shipping.deliveryDays)
    .replaceAll("{windowDays}", String(siteConfig.returns.windowDays))
    .replaceAll("{reviewTimeText}", siteConfig.returns.reviewTimeText)
    .replaceAll("{refundText}", siteConfig.returns.refundText)
    .replaceAll("{codFee}", String(siteConfig.shipping.codFee))
    .replaceAll(
      "{codMaxOrderValue}",
      formatINR(siteConfig.shipping.codMaxOrderValue),
    )
    .replaceAll("{corporateEmail}", siteConfig.emails.corporate);
}

function CardIcon({ name }: { name: BentoIconName }) {
  const props = {
    size: 24,
    strokeWidth: 1.6,
    "aria-hidden": true as const,
  };
  switch (name) {
    case "package":
      return <Package {...props} />;
    case "returns":
      return <RotateCcw {...props} />;
    case "shipping":
      return <Truck {...props} />;
    case "sizes":
      return <Ruler {...props} />;
    case "personalise":
      return <Sparkles {...props} />;
    case "payments":
      return <CreditCard {...props} />;
    case "gifts":
      return <Gift {...props} />;
    case "bulk":
      return <Building2 {...props} />;
  }
}

export function HelpBento() {
  const [openId, setOpenId] = React.useState<string | null>(
    bentoCopy.defaultOpenId,
  );
  const cardRefs = React.useRef<Record<string, HTMLElement | null>>({});

  // Support deep links like /contact#help-gifts on initial load & hashchange
  React.useEffect(() => {
    const syncFromHash = () => {
      const hashId = window.location.hash.replace(/^#/, "");
      if (!hashId) return;
      const match = bentoCopy.cards.find((c) => c.id === hashId);
      if (match) {
        setOpenId(match.id);
        window.requestAnimationFrame(() => {
          cardRefs.current[match.id]?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        });
      }
    };

    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const handleToggle = (cardId: string) => {
    const nextOpen = openId === cardId ? null : cardId;
    setOpenId(nextOpen);

    if (nextOpen && typeof window !== "undefined" && window.innerWidth >= 1024) {
      window.requestAnimationFrame(() => {
        const el = cardRefs.current[nextOpen];
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const isOffScreen =
          rect.top < 0 || rect.bottom > window.innerHeight;
        if (isOffScreen) {
          const reduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          ).matches;
          el.scrollIntoView({
            behavior: reduced ? "auto" : "smooth",
            block: "nearest",
          });
        }
      });
    }
  };

  // When one card is open on a 4-col desktop grid (11 cells = 1 hole),
  // make the last closed card span 2 columns so there are zero empty holes.
  const lastClosedId = React.useMemo(() => {
    if (!openId) return null;
    for (let i = bentoCopy.cards.length - 1; i >= 0; i--) {
      if (bentoCopy.cards[i].id !== openId) {
        return bentoCopy.cards[i].id;
      }
    }
    return null;
  }, [openId]);

  return (
    <section
      aria-labelledby="contact-help-heading"
      className="bg-cream-50 pt-[56px] pb-[64px] md:pt-[90px] md:pb-[100px]"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <header className="max-w-[640px]">
          <p className="font-body font-bold text-[12px] tracking-[0.18em] uppercase text-blush-700">
            {bentoCopy.eyebrow}
          </p>
          <h2
            id="contact-help-heading"
            className="mt-2 font-heading font-normal text-[30px] md:text-[46px] leading-[1.1] text-cocoa-900"
          >
            {bentoCopy.heading.prefix}
            <em className="italic text-blush-700">
              {bentoCopy.heading.italic}
            </em>
          </h2>
          <p className="mt-3 font-body text-[17px] leading-[1.6] text-cocoa-700">
            {bentoCopy.sub}
          </p>
        </header>

        <div className="mt-8 md:mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 lg:grid-flow-dense gap-[16px]">
          {bentoCopy.cards.map((card, index) => {
            const isOpen = openId === card.id;
            const isFiller = card.id === lastClosedId;
            const closedBg =
              CLOSED_CARD_SURFACES[index % CLOSED_CARD_SURFACES.length];
            const triggerId = `${card.id}-trigger`;
            const panelId = `${card.id}-panel`;
            const waText = encodeURIComponent(
              bentoCopy.whatsappMessageTemplate.replace("{title}", card.title),
            );
            const waHref = `https://wa.me/${siteConfig.whatsapp}?text=${waText}`;

            return (
              <article
                key={card.id}
                id={card.id}
                ref={(el) => {
                  cardRefs.current[card.id] = el;
                }}
                className={cn(
                  "rounded-[26px] transition-colors duration-300 motion-reduce:transition-none",
                  isOpen
                    ? cn(
                        "md:col-span-2 lg:col-span-2 lg:row-span-2 bg-cocoa-900 text-cream-50 p-[26px] md:py-[30px] md:px-[32px]",
                        card.id === "help-bulk" &&
                          "lg:col-start-3 lg:row-start-2",
                      )
                    : cn(
                        closedBg,
                        "text-cocoa-900 p-[24px] min-h-[150px]",
                        isFiller && "lg:col-span-2",
                      ),
                )}
              >
                <button
                  type="button"
                  id={triggerId}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => handleToggle(card.id)}
                  className={cn(
                    "w-full text-left flex flex-col justify-between gap-4 rounded-[18px] focus-visible:outline-2 focus-visible:outline-offset-4",
                    isOpen
                      ? "focus-visible:outline-cream-50"
                      : "h-full min-h-[102px] focus-visible:outline-cocoa-900",
                  )}
                >
                  <div className="w-full flex items-start justify-between gap-3">
                    <span
                      className={cn(
                        "w-[46px] h-[46px] rounded-full inline-flex items-center justify-center shrink-0",
                        isOpen ? "text-cream-50" : "text-blush-700",
                      )}
                      style={{
                        backgroundColor: isOpen
                          ? "rgba(252, 248, 242, 0.12)"
                          : "rgba(255, 255, 255, 0.8)",
                      }}
                    >
                      <CardIcon name={card.icon} />
                    </span>

                    <span
                      aria-hidden="true"
                      className={cn(
                        "w-8 h-8 rounded-full inline-flex items-center justify-center shrink-0 transition-colors",
                        isOpen
                          ? "text-cream-50 bg-cream-50/10"
                          : "text-cocoa-900 bg-cocoa-900/5",
                      )}
                    >
                      {isOpen ? (
                        <Minus size={18} strokeWidth={1.8} />
                      ) : (
                        <Plus size={18} strokeWidth={1.8} />
                      )}
                    </span>
                  </div>

                  <div>
                    <h3
                      className={cn(
                        "font-heading font-normal leading-[1.15]",
                        isOpen
                          ? "text-[26px] md:text-[30px] text-cream-50"
                          : "text-[22px] text-cocoa-900",
                      )}
                    >
                      {card.title}
                    </h3>
                    {!isOpen ? (
                      <p className="mt-1.5 font-body text-[14px] leading-snug text-cocoa-700">
                        {fillFacts(card.closedLine)}
                      </p>
                    ) : null}
                  </div>
                </button>

                {/* Open body panel */}
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  aria-hidden={!isOpen}
                  className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
                    isOpen
                      ? "grid-rows-[1fr] opacity-100 mt-4"
                      : "grid-rows-[0fr] opacity-0 pointer-events-none",
                  )}
                >
                  <div className="overflow-hidden">
                    {isOpen ? (
                      <div className="space-y-5">
                        {card.openParagraph ? (
                          <p className="font-body text-[16px] leading-[1.75] text-sand-100">
                            {fillFacts(card.openParagraph)}
                          </p>
                        ) : null}

                        {card.openBullets ? (
                          <ul className="space-y-2 font-body text-[16px] leading-[1.75] text-sand-100 list-disc pl-5">
                            {card.openBullets.map((item, idx) => (
                              <li key={idx}>{fillFacts(item)}</li>
                            ))}
                          </ul>
                        ) : null}

                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                          {card.includeWhatsApp ? (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-[44px] px-5 rounded-full bg-cream-50 text-cocoa-900 inline-flex items-center justify-center gap-2 font-body font-semibold text-[13.5px] whitespace-nowrap hover:bg-sand-100 transition-colors focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-2"
                            >
                              <MessageCircle
                                size={16}
                                strokeWidth={1.8}
                                className="text-[#16A34A] shrink-0"
                                aria-hidden="true"
                              />
                              <span>{bentoCopy.whatsappButtonLabel}</span>
                            </a>
                          ) : null}

                          {card.buttons.map((btn) => {
                            const href = fillFacts(btn.href);
                            const isExternal = href.startsWith("mailto:");
                            if (isExternal) {
                              return (
                                <a
                                  key={btn.label}
                                  href={href}
                                  className="h-[44px] px-5 rounded-full border border-sand-300 text-cream-50 inline-flex items-center justify-center font-body font-semibold text-[13.5px] whitespace-nowrap hover:bg-cream-50/10 transition-colors focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-2"
                                >
                                  {btn.label}
                                </a>
                              );
                            }
                            return (
                              <Link
                                key={btn.label}
                                href={href}
                                className="h-[44px] px-5 rounded-full border border-sand-300 text-cream-50 inline-flex items-center justify-center font-body font-semibold text-[13.5px] whitespace-nowrap hover:bg-cream-50/10 transition-colors focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-2"
                              >
                                {btn.label}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
