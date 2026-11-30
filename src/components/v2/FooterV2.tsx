"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { asset } from "@/lib/asset";
import { footerColumns, footerLegal } from "@/lib/navigation";
import { siteConfig } from "@/lib/site-config";
import { CurrentYear } from "@/components/layout/CurrentYear";

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-[18px]"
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
      className="size-[18px]"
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
      className="size-[18px]"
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

export function FooterV2() {
  const showLegalEntity =
    siteConfig.legal.entityName &&
    !siteConfig.legal.entityName.startsWith("PLACEHOLDER") &&
    siteConfig.legal.gstin &&
    !siteConfig.legal.gstin.startsWith("PLACEHOLDER");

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
  ].filter(
    (item): item is { key: string; url: string; label: string; icon: React.ReactElement } =>
      Boolean(item.url)
  );

  return (
    <footer
      className="w-full p-4 lg:p-10 text-cocoa-900"
      style={{
        backgroundImage:
          "repeating-linear-gradient(45deg, var(--color-sand-100), var(--color-sand-100) 16px, var(--color-sand-300) 16px, var(--color-sand-300) 32px)",
      }}
    >
      <div className="max-w-7xl mx-auto bg-cream-50 rounded-card border border-sand-300 px-6 py-10 lg:px-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-sand-300">
          {/* Left column: full logo + email below */}
          <div className="md:col-span-4 flex flex-col items-start gap-3">
            <Link
              href="/"
              className="inline-flex items-center min-h-[44px] focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              <Image
                src={asset("/brand/full-logo.svg")}
                alt="Cocomishri — Where little dreams wear love"
                width={400}
                height={150}
                className="h-[120px] md:h-[150px] w-auto object-contain"
                loading="lazy"
              />
            </Link>
            <a
              href={`mailto:${siteConfig.email}`}
              className="inline-flex items-center min-h-[44px] font-body text-[14px] font-medium text-cocoa-700 hover:text-blush-700 hover:underline focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              {siteConfig.email}
            </a>
          </div>

          {/* Middle columns: Shop / About / Support */}
          <div className="md:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {footerColumns.map((col) => (
              <div key={col.title}>
                <span className="eyebrow block mb-3">{col.title}</span>
                <ul className="space-y-1">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex items-center min-h-[44px] sm:min-h-[32px] text-sm text-cocoa-700 hover:text-cocoa-900 hover:underline"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Right column: social icons */}
          <div className="md:col-span-2 flex flex-row md:justify-end items-start gap-[6px]">
            {socialItems.map((item) => {
              const isDummy = item.url === "#";
              return (
                <a
                  key={item.key}
                  href={item.url}
                  target={isDummy ? undefined : "_blank"}
                  rel={isDummy ? undefined : "noopener noreferrer"}
                  aria-label={item.label}
                  onClick={
                    isDummy
                      ? (e) => {
                          e.preventDefault();
                        }
                      : undefined
                  }
                  className="group size-11 min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-pill focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blush-700 focus-visible:ring-offset-2"
                >
                  <span className="size-10 rounded-pill bg-cream-50 border border-sand-300 text-cocoa-700 inline-flex items-center justify-center transition-colors group-hover:bg-blush-100 group-hover:text-blush-700 group-focus-visible:bg-blush-100 group-focus-visible:text-blush-700">
                    {item.icon}
                  </span>
                </a>
              );
            })}
          </div>
        </div>

        {/* Bottom row: Copyright + Legal links */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cocoa-700">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-2">
            <span>
              &copy; <CurrentYear /> {siteConfig.name}
            </span>
            {showLegalEntity && (
              <>
                <span>{siteConfig.legal.entityName}</span>
                <span>GSTIN: {siteConfig.legal.gstin}</span>
              </>
            )}
          </div>

          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {footerLegal.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex items-center min-h-[44px] text-cocoa-700 hover:text-cocoa-900 hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
