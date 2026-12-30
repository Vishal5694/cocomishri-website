"use client";

import * as React from "react";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export function WhatsAppFloat() {
  const [overlayOpen, setOverlayOpen] = React.useState(false);
  const [miniBarActive, setMiniBarActive] = React.useState(false);
  const [primaryBuyInView, setPrimaryBuyInView] = React.useState(false);

  React.useEffect(() => {
    let io: IntersectionObserver | null = null;
    let observedEl: Element | null = null;

    const syncState = () => {
      const hasModal = Boolean(
        document.querySelector('[role="dialog"][aria-modal="true"]'),
      );
      const scrollLocked = document.body.style.overflow === "hidden";
      setOverlayOpen(hasModal || scrollLocked);
      setMiniBarActive(document.body.dataset.productMiniBar === "true");

      const buyEl = document.querySelector('[data-primary-buy="true"]');
      if (buyEl !== observedEl) {
        io?.disconnect();
        observedEl = buyEl;
        if (!buyEl) {
          setPrimaryBuyInView(false);
        } else if (typeof IntersectionObserver !== "undefined") {
          io = new IntersectionObserver(
            ([entry]) => {
              setPrimaryBuyInView(Boolean(entry?.isIntersecting));
            },
            { threshold: 0 },
          );
          io.observe(buyEl);
        }
      }
    };

    syncState();
    const observer = new MutationObserver(syncState);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "aria-modal", "role", "data-product-mini-bar"],
    });
    return () => {
      observer.disconnect();
      io?.disconnect();
    };
  }, []);

  if (
    !siteConfig.whatsapp ||
    siteConfig.whatsapp.startsWith("PLACEHOLDER") ||
    overlayOpen
  ) {
    return null;
  }

  return (
    <a
      href={`https://wa.me/${siteConfig.whatsapp}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Cocomishri on WhatsApp"
      aria-hidden={primaryBuyInView || undefined}
      tabIndex={primaryBuyInView ? -1 : undefined}
      className={cn(
        "fixed right-4 md:bottom-6 md:right-6 z-30 size-14 rounded-pill bg-[#25D366] text-white flex items-center justify-center shadow-lg transition-[transform,opacity] duration-150 hover:scale-105 motion-reduce:transition-none motion-reduce:hover:scale-100 focus-visible:outline-2 focus-visible:outline-cocoa-900 focus-visible:outline-offset-2",
        miniBarActive ? "bottom-[76px]" : "bottom-4",
        primaryBuyInView
          ? "opacity-0 pointer-events-none lg:opacity-100 lg:pointer-events-auto"
          : "opacity-100",
      )}
    >
      <svg
        viewBox="0 0 32 32"
        className="size-[30px]"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M16 3C8.82 3 3 8.82 3 16c0 2.3.6 4.54 1.75 6.52L3.2 28.8l6.45-1.68A12.94 12.94 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm0 23.6c-2.02 0-4-.54-5.73-1.56l-.41-.24-3.83 1 1.02-3.73-.27-.43A10.56 10.56 0 0 1 5.4 16c0-5.84 4.76-10.6 10.6-10.6S26.6 10.16 26.6 16 21.84 26.6 16 26.6zm5.82-7.93c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1 1.24-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.58-.95-.85-1.59-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.71-1.72-.98-2.36-.26-.62-.52-.54-.71-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.1-1.12 2.68s1.15 3.11 1.31 3.32c.16.21 2.26 3.45 5.47 4.84.76.33 1.36.53 1.82.68.77.24 1.47.21 2.02.13.62-.09 1.88-.77 2.15-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37z" />
      </svg>
    </a>
  );
}
