"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Mail, Phone, ChevronDown } from "lucide-react";
import { asset } from "@/lib/asset";
import { footerColumns } from "@/lib/navigation";
import { siteConfig } from "@/lib/site-config";
import { CurrentYear } from "@/components/layout/CurrentYear";
import { cn } from "@/lib/utils";

function WhatsAppLineIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className ?? "size-[22px]"}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.45L3 20.5l1.55-5.15A8.5 8.5 0 1 1 21 11.5z" />
      <path d="M9.5 9.2c.2-.4.5-.4.8-.4h.4c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.2-.2.3-.1.5.4.8 1.2 1.6 2 2 .2.1.3 0 .5-.1l.6-.5c.2-.1.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.4c0 .3 0 .6-.4.8-.5.3-1.6.5-2.9 0-1.6-.7-3.4-2.5-4.1-4.1-.5-1.3-.3-2.4 0-2.9z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function XLogoIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 4l16 16M20 4L4 20" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-6"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export function FooterV2() {
  const [openCol, setOpenCol] = React.useState<string | null>(null);

  const quickCol = footerColumns[0];
  const aboutCol = footerColumns[1];

  const cinIsPlaceholder =
    !siteConfig.legal.cin || siteConfig.legal.cin.startsWith("PLACEHOLDER");
  const gstinIsPlaceholder =
    !siteConfig.legal.gstin || siteConfig.legal.gstin.startsWith("PLACEHOLDER");

  const socialItems = [
    {
      key: "instagram",
      url: siteConfig.social.instagram?.url,
      label: "Cocomishri on Instagram",
      icon: <InstagramIcon />,
    },
    {
      key: "facebook",
      url: siteConfig.social.facebook?.url,
      label: "Cocomishri on Facebook",
      icon: <FacebookIcon />,
    },
    {
      key: "x",
      url: siteConfig.social.x?.url,
      label: "Cocomishri on X (Twitter)",
      icon: <XLogoIcon />,
    },
    {
      key: "linkedin",
      url: siteConfig.social.linkedin?.url,
      label: "Cocomishri on LinkedIn",
      icon: <LinkedInIcon />,
    },
  ].filter(
    (item): item is { key: string; url: string; label: string; icon: React.ReactElement } =>
      Boolean(item.url)
  );

  return (
    <footer
      className="w-full p-[16px] lg:p-[40px] text-cocoa-900 overflow-x-clip"
      style={{
        backgroundImage:
          "repeating-linear-gradient(45deg, var(--color-sand-100), var(--color-sand-100) 16px, var(--color-sand-300) 16px, var(--color-sand-300) 32px)",
      }}
    >
      <div className="relative max-w-[1400px] mx-auto bg-cream-50 rounded-none border border-sand-300">
        {/* Mascot on the 25% divider (desktop only) */}
        <img
          src={asset("/brand/mascot.svg")}
          alt=""
          aria-hidden="true"
          width={140}
          height={110}
          loading="lazy"
          className="hidden lg:block absolute left-[25%] top-[286px] -translate-x-1/2 -translate-y-1/2 h-[110px] w-auto object-contain pointer-events-none select-none z-10"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* LEFT PANEL (25% desktop, full width top on tablet/phone) */}
          <div className="lg:col-span-3 bg-sand-100 px-6 py-8 md:px-10 md:py-10 lg:px-[44px] lg:py-[56px] flex flex-col md:flex-row md:items-center md:justify-between lg:flex-col lg:items-start lg:justify-start">
            <Link
              href="/"
              className="inline-flex items-center min-h-[44px] focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              <Image
                src={asset("/brand/full-logo.svg")}
                alt="Cocomishri — Where little dreams wear love"
                width={380}
                height={140}
                className="h-[110px] lg:h-[140px] w-auto object-contain"
                loading="lazy"
              />
            </Link>

            <div className="mt-8 md:mt-0 lg:mt-[48px] space-y-8 md:space-y-6 lg:space-y-[48px]">
              {/* Emails block */}
              <div className="flex items-start gap-3">
                <Mail
                  size={26}
                  strokeWidth={1.5}
                  className="text-cocoa-700 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="flex flex-col space-y-[8px] font-body text-[16px] text-cocoa-900">
                  <a
                    href={`mailto:${siteConfig.emails.general}`}
                    className="hover:text-blush-700 hover:underline focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                  >
                    {siteConfig.emails.general}
                  </a>
                  <a
                    href={`mailto:${siteConfig.emails.care}`}
                    className="hover:text-blush-700 hover:underline focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                  >
                    {siteConfig.emails.care}
                  </a>
                  <a
                    href={`mailto:${siteConfig.emails.corporate}`}
                    className="hover:text-blush-700 hover:underline focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                  >
                    {siteConfig.emails.corporate}
                  </a>
                </div>
              </div>

              {/* Phone + WhatsApp CHAT + Hours */}
              <div>
                <div className="flex items-center gap-3 font-body text-[16px] text-cocoa-900">
                  <Phone
                    size={22}
                    strokeWidth={1.5}
                    className="text-cocoa-700 shrink-0"
                    aria-hidden="true"
                  />
                  <a
                    href={siteConfig.phoneHref}
                    className="hover:text-blush-700 hover:underline focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                  >
                    {siteConfig.phone}
                  </a>
                </div>

                <div className="mt-[20px] flex items-center gap-3">
                  <WhatsAppLineIcon className="size-[22px] text-cocoa-700 shrink-0" />
                  <a
                    href={`https://wa.me/${siteConfig.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-body font-semibold text-[15px] uppercase tracking-[0.08em] text-cocoa-900 underline underline-offset-4 hover:text-blush-700 min-h-[44px] inline-flex items-center focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                  >
                    CHAT
                  </a>
                </div>

                <p className="pl-[34px] mt-1 font-body text-[14px] text-cocoa-700">
                  {siteConfig.supportHours}
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT AREA (75% desktop) */}
          <div className="lg:col-span-9 px-6 py-8 md:px-10 md:py-10 lg:pt-[56px] lg:px-[48px] lg:pb-[44px] flex flex-col justify-between">
            {/* Top 3 Columns with vertical dividers on tablet/desktop */}
            <div className="grid grid-cols-1 md:grid-cols-3 md:divide-x md:divide-sand-300">
              {/* Col 1: Quick links */}
              <div className="md:pr-6 lg:pr-8 border-b border-sand-300 md:border-b-0 pb-3 md:pb-0">
                <button
                  type="button"
                  onClick={() =>
                    setOpenCol((cur) =>
                      cur === quickCol.title ? null : quickCol.title
                    )
                  }
                  aria-expanded={openCol === quickCol.title}
                  className="md:hidden w-full min-h-[44px] flex items-center justify-between font-heading [font-variation-settings:'SOFT'_75] font-medium text-[20px] text-cocoa-900 text-left focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                >
                  <span>{quickCol.title}</span>
                  <ChevronDown
                    size={18}
                    strokeWidth={1.5}
                    className={cn(
                      "transition-transform duration-200",
                      openCol === quickCol.title && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>

                <h3 className="hidden md:block font-heading [font-variation-settings:'SOFT'_75] font-medium text-[24px] text-cocoa-900 mb-[32px]">
                  {quickCol.title}
                </h3>

                <ul
                  className={cn(
                    "space-y-1 md:space-y-[22px] pt-2 md:pt-0",
                    openCol === quickCol.title ? "block" : "hidden md:block"
                  )}
                >
                  {quickCol.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex items-center min-h-[44px] md:min-h-0 font-body text-[16px] md:text-[17px] text-cocoa-900 hover:text-blush-700 hover:underline focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Col 2: About us + @cocomishri + 4 social icons */}
              <div className="md:px-6 lg:px-8 border-b border-sand-300 md:border-b-0 py-3 md:py-0">
                <button
                  type="button"
                  onClick={() =>
                    setOpenCol((cur) =>
                      cur === aboutCol.title ? null : aboutCol.title
                    )
                  }
                  aria-expanded={openCol === aboutCol.title}
                  className="md:hidden w-full min-h-[44px] flex items-center justify-between font-heading [font-variation-settings:'SOFT'_75] font-medium text-[20px] text-cocoa-900 text-left focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                >
                  <span>{aboutCol.title}</span>
                  <ChevronDown
                    size={18}
                    strokeWidth={1.5}
                    className={cn(
                      "transition-transform duration-200",
                      openCol === aboutCol.title && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>

                <h3 className="hidden md:block font-heading [font-variation-settings:'SOFT'_75] font-medium text-[24px] text-cocoa-900 mb-[32px]">
                  {aboutCol.title}
                </h3>

                <ul
                  className={cn(
                    "space-y-1 md:space-y-[22px] pt-2 md:pt-0",
                    openCol === aboutCol.title ? "block" : "hidden md:block"
                  )}
                >
                  {aboutCol.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex items-center min-h-[44px] md:min-h-0 font-body text-[16px] md:text-[17px] text-cocoa-900 hover:text-blush-700 hover:underline focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <a
                      href={siteConfig.social.instagram.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center min-h-[44px] md:min-h-0 font-body text-[16px] md:text-[17px] text-cocoa-900 hover:text-blush-700 hover:underline focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                    >
                      {siteConfig.social.instagram.handle}
                    </a>
                  </li>
                </ul>

                {/* 4 Social Icons — always visible on phone, tablet, and desktop */}
                <div className="mt-4 md:mt-6 flex items-center gap-[28px]">
                  {socialItems.map((item) => (
                    <a
                      key={item.key}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      className="min-h-[44px] min-w-[24px] inline-flex items-center justify-center text-cocoa-900 hover:text-blush-700 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                    >
                      {item.icon}
                    </a>
                  ))}
                </div>
              </div>

              {/* Col 3: Address Block (no column title) */}
              <div className="md:pl-6 lg:pl-8 pt-6 md:pt-0 font-body text-[15px] leading-[1.75] text-cocoa-900">
                <p className="font-semibold">
                  Registered &amp; Corporate Office:
                </p>
                <p className="uppercase mt-1">
                  {siteConfig.legal.entityName}
                </p>
                <p>House No. 20, Lane No. 3, Near Pitanjali Store,</p>
                <p>Faridabad, Haryana - 121005, India.</p>
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  <span>
                    CIN:{" "}
                    <span
                      className={
                        cinIsPlaceholder ? "text-cocoa-500" : "text-cocoa-900"
                      }
                    >
                      {cinIsPlaceholder ? "To be added" : siteConfig.legal.cin}
                    </span>
                  </span>
                  <span>
                    GSTIN:{" "}
                    <span
                      className={
                        gstinIsPlaceholder
                          ? "text-cocoa-500"
                          : "text-cocoa-900"
                      }
                    >
                      {gstinIsPlaceholder
                        ? "To be added"
                        : siteConfig.legal.gstin}
                    </span>
                  </span>
                </p>
              </div>
            </div>

            {/* Bottom Row: Journal teaser · Copyright · Mascot + Promise */}
            <div className="mt-10 lg:mt-[56px] pt-6 md:pt-0 border-t border-sand-300 md:border-t-0 grid grid-cols-1 md:grid-cols-3 gap-8 items-end">
              {/* Under Quick links: Journal teaser */}
              <div className="order-1">
                <Link
                  href="/journal"
                  className="group inline-block focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-4"
                >
                  <p className="font-heading text-[26px] tracking-[0.08em] text-cocoa-900 group-hover:text-blush-700 transition-colors">
                    The Journal
                  </p>
                  <p className="font-body text-[13px] text-cocoa-500 mt-0.5">
                    Little stories from our studio
                  </p>
                </Link>
              </div>

              {/* Under About us: Copyright */}
              <div className="order-3 md:order-2 text-center md:text-left">
                <p className="font-body text-[13px] text-cocoa-500">
                  &copy; <CurrentYear /> {siteConfig.name} All Rights Reserved
                </p>
              </div>

              {/* Under Address: Promise + Mascot */}
              <div className="order-2 md:order-3 flex items-center justify-between gap-4">
                <p className="font-body text-[12px] tracking-[0.08em] uppercase text-cocoa-500 leading-[1.6] max-w-[200px]">
                  EVERY PIECE PASSES ONE TEST: WOULD WE PUT THIS ON OUR MISHRI?
                </p>
                <img
                  src={asset("/brand/mascot.svg")}
                  alt=""
                  aria-hidden="true"
                  width={150}
                  height={120}
                  loading="lazy"
                  className="h-[96px] lg:h-[120px] w-auto object-contain shrink-0"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
