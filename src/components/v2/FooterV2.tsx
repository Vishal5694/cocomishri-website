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
      className={className ?? "size-[18px]"}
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
      className="size-[20px]"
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
      className="size-[20px]"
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
      className="size-[20px]"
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
      className="size-[20px]"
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
      <div className="max-w-[1400px] mx-auto bg-cream-50 rounded-none border border-sand-300">
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] min-[1400px]:grid-cols-[372px_1fr]">
          {/* LEFT PANEL (320px at 1024-1399px, 372px at >=1400px) */}
          <div className="bg-sand-100 px-6 py-[30px] md:px-[36px] lg:px-[28px] min-[1400px]:px-[36px] lg:py-[30px] flex flex-col md:flex-row md:items-center md:justify-between lg:flex-col lg:items-start lg:justify-start">
            <Link
              href="/"
              className="inline-flex items-center min-h-[44px] lg:min-h-0 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              <Image
                src={asset("/brand/full-logo.svg")}
                alt="Cocomishri — Where little dreams wear love"
                width={260}
                height={96}
                className="h-[96px] w-auto object-contain block"
                loading="lazy"
              />
            </Link>

            <div className="mt-[26px] md:mt-0 lg:mt-[26px] space-y-6 lg:space-y-[40px]">
              {/* Emails row: [22px icon box] + 12px gap + 3 emails */}
              <div className="flex items-start gap-[12px]">
                <span className="w-[22px] shrink-0 flex items-start justify-center pt-0.5">
                  <Mail
                    size={22}
                    strokeWidth={1.5}
                    className="text-cocoa-700"
                    aria-hidden="true"
                  />
                </span>
                <div className="flex flex-col font-body text-[13px] leading-[21px] text-cocoa-900">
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

              {/* Phone + CHAT row, and Hours row aligned via shared 22px icon box */}
              <div>
                <div className="flex items-center gap-[12px] font-body text-[13px] leading-[21px] text-cocoa-900">
                  <span className="w-[22px] shrink-0 flex items-center justify-center">
                    <Phone
                      size={18}
                      strokeWidth={1.5}
                      className="text-cocoa-700"
                      aria-hidden="true"
                    />
                  </span>
                  <div className="flex flex-wrap items-center">
                    <a
                      href={siteConfig.phoneHref}
                      className="hover:text-blush-700 hover:underline whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                    >
                      {siteConfig.phone}
                    </a>
                    <span className="ml-[24px] inline-flex items-center gap-2 whitespace-nowrap">
                      <WhatsAppLineIcon className="size-[18px] text-cocoa-700 shrink-0" />
                      <a
                        href={`https://wa.me/${siteConfig.whatsapp}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-body font-semibold text-[13px] uppercase tracking-[0.06em] text-cocoa-900 underline underline-offset-4 hover:text-blush-700 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                      >
                        CHAT
                      </a>
                    </span>
                  </div>
                </div>

                <div className="mt-1 flex items-start gap-[12px]">
                  <span className="w-[22px] shrink-0" aria-hidden="true" />
                  <p className="font-body text-[13px] leading-[21px] text-cocoa-700">
                    {siteConfig.supportHours}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT AREA */}
          <div className="min-w-0 px-6 py-6 md:px-9 md:pt-[30px] md:pb-[24px] lg:px-[16px] min-[1200px]:px-[24px] lg:pt-[30px] lg:pb-[24px]">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-[max-content_1px_max-content_1px_max-content] lg:justify-between">
              {/* Col 1: Quick links */}
              <div className="lg:row-start-1 lg:col-start-1 md:pr-6 lg:px-[14px] min-[1200px]:px-[28px] border-b border-sand-300 md:border-b-0 pb-3 md:pb-0">
                <button
                  type="button"
                  onClick={() =>
                    setOpenCol((cur) =>
                      cur === quickCol.title ? null : quickCol.title
                    )
                  }
                  aria-expanded={openCol === quickCol.title}
                  className="md:hidden w-full min-h-[44px] flex items-center justify-between font-heading [font-variation-settings:'SOFT'_75] font-medium text-[16px] text-cocoa-900 text-left focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                >
                  <span>{quickCol.title}</span>
                  <ChevronDown
                    size={16}
                    strokeWidth={1.5}
                    className={cn(
                      "transition-transform duration-200",
                      openCol === quickCol.title && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>

                <h3 className="hidden md:block font-heading [font-variation-settings:'SOFT'_75] font-medium text-[16px] leading-[20px] text-cocoa-900 mb-[22px]">
                  {quickCol.title}
                </h3>

                <ul
                  className={cn(
                    "space-y-0 md:space-y-[15px] pt-1 md:pt-0",
                    openCol === quickCol.title ? "block" : "hidden md:block"
                  )}
                >
                  {quickCol.links.map((link) => (
                    <li key={link.href} className="md:leading-[18px]">
                      <Link
                        href={link.href}
                        className="inline-flex items-center min-h-[44px] md:min-h-0 md:inline font-body text-[14px] leading-[18px] text-cocoa-900 hover:text-blush-700 hover:underline whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Divider 1 (desktop >= 1024px) */}
              <div
                aria-hidden="true"
                className="hidden lg:block lg:row-start-1 lg:col-start-2 w-px bg-sand-300 self-stretch"
              />

              {/* Col 2: About us + @cocomishri + 4 social icons */}
              <div className="lg:row-start-1 lg:col-start-3 md:px-6 lg:px-[14px] min-[1200px]:px-[28px] border-b border-sand-300 md:border-b-0 md:border-l md:border-sand-300 lg:border-l-0 py-3 md:py-0">
                <button
                  type="button"
                  onClick={() =>
                    setOpenCol((cur) =>
                      cur === aboutCol.title ? null : aboutCol.title
                    )
                  }
                  aria-expanded={openCol === aboutCol.title}
                  className="md:hidden w-full min-h-[44px] flex items-center justify-between font-heading [font-variation-settings:'SOFT'_75] font-medium text-[16px] text-cocoa-900 text-left focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                >
                  <span>{aboutCol.title}</span>
                  <ChevronDown
                    size={16}
                    strokeWidth={1.5}
                    className={cn(
                      "transition-transform duration-200",
                      openCol === aboutCol.title && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>

                <h3 className="hidden md:block font-heading [font-variation-settings:'SOFT'_75] font-medium text-[16px] leading-[20px] text-cocoa-900 mb-[22px]">
                  {aboutCol.title}
                </h3>

                <ul
                  className={cn(
                    "space-y-0 md:space-y-[15px] pt-1 md:pt-0",
                    openCol === aboutCol.title ? "block" : "hidden md:block"
                  )}
                >
                  {aboutCol.links.map((link) => (
                    <li key={link.href} className="md:leading-[18px]">
                      <Link
                        href={link.href}
                        className="inline-flex items-center min-h-[44px] md:min-h-0 md:inline font-body text-[14px] leading-[18px] text-cocoa-900 hover:text-blush-700 hover:underline whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                  <li className="md:leading-[18px]">
                    <a
                      href={siteConfig.social.instagram.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center min-h-[44px] md:min-h-0 md:inline font-body text-[14px] leading-[18px] text-cocoa-900 hover:text-blush-700 hover:underline whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                    >
                      {siteConfig.social.instagram.handle}
                    </a>
                  </li>
                </ul>

                {/* 4 Social Icons — always visible on phone, tablet, and desktop */}
                <div className="mt-[16px] flex items-center gap-[22px]">
                  {socialItems.map((item) => (
                    <a
                      key={item.key}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      className="min-h-[44px] md:min-h-0 inline-flex items-center justify-center text-cocoa-900 hover:text-blush-700 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                    >
                      {item.icon}
                    </a>
                  ))}
                </div>
              </div>

              {/* Divider 2 (desktop >= 1024px) */}
              <div
                aria-hidden="true"
                className="hidden lg:block lg:row-start-1 lg:col-start-4 w-px bg-sand-300 self-stretch"
              />

              {/* Col 3: Address Block (always 3rd column on >= 768px / >= 1024px) */}
              <div className="lg:row-start-1 lg:col-start-5 md:pl-6 lg:px-[14px] min-[1200px]:px-[28px] md:border-l md:border-sand-300 lg:border-l-0 pt-5 md:pt-0 font-body text-[clamp(12px,0.95vw,14px)] leading-[1.65] text-cocoa-900">
                <p className="font-semibold sm:whitespace-nowrap">
                  Registered &amp; Corporate Office:
                </p>
                <p className="mt-[8px] uppercase sm:whitespace-nowrap">
                  {siteConfig.legal.entityName}
                </p>
                <p className="sm:whitespace-nowrap">
                  House No. 20, Lane No. 3, Near Pitanjali Store,
                </p>
                <p className="sm:whitespace-nowrap">
                  Faridabad, Haryana - 121005, India.
                </p>
                <p className="mt-[8px] sm:whitespace-nowrap">
                  CIN:{" "}
                  <span
                    className={
                      cinIsPlaceholder ? "text-cocoa-500" : "text-cocoa-900"
                    }
                  >
                    {cinIsPlaceholder ? "To be added" : siteConfig.legal.cin}
                  </span>
                </p>
                <p className="sm:whitespace-nowrap">
                  GSTIN:{" "}
                  <span
                    className={
                      gstinIsPlaceholder ? "text-cocoa-500" : "text-cocoa-900"
                    }
                  >
                    {gstinIsPlaceholder
                      ? "To be added"
                      : siteConfig.legal.gstin}
                  </span>
                </p>
              </div>

              {/* Copyright aligned to left edge of About us column */}
              <div className="md:col-start-2 lg:row-start-2 lg:col-start-3 md:px-6 lg:px-[14px] min-[1200px]:px-[28px] mt-[28px] pt-5 md:pt-0 border-t border-sand-300 md:border-t-0 text-center md:text-left">
                <p className="font-body text-[12px] text-cocoa-500 whitespace-nowrap">
                  &copy; <CurrentYear /> {siteConfig.name} All Rights Reserved
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
