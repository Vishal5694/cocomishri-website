"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";

const IDLE_ROUTES = [
  "/",
  "/our-story",
  "/our-story/family",
  "/our-story/lullabies",
  "/our-story/press",
  "/our-story/work-with-us",
  "/journal",
  "/bag",
  "/search",
  "/customisation",
  "/size-finder",
  "/wishlist",
  "/account",
] as const;

const BATCH_SIZE = 4;
const BATCH_DELAY_MS = 150;

function stripBasePath(pathname: string): string {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  if (basePath && pathname.startsWith(basePath)) {
    return pathname.slice(basePath.length) || "/";
  }
  return pathname || "/";
}

export function IntentPrefetch() {
  const router = useRouter();
  const pathname = usePathname();
  const prefetchedRef = React.useRef<Set<string>>(new Set());

  const prefetchRoute = React.useCallback(
    (rawPath: string) => {
      const route = stripBasePath(rawPath);
      if (prefetchedRef.current.has(route)) return;
      prefetchedRef.current.add(route);
      router.prefetch(route);
    },
    [router]
  );

  React.useEffect(() => {
    const onIntent = (e: Event) => {
      const target = e.target as Element | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.getAttribute("target") === "_blank") return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#")) return;

      try {
        const url = new URL(anchor.href, window.location.href);
        if (url.origin !== window.location.origin) return;
        if (url.pathname === window.location.pathname) return;
        prefetchRoute(url.pathname);
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener("pointerover", onIntent, { capture: true });
    document.addEventListener("touchstart", onIntent, {
      capture: true,
      passive: true,
    });
    document.addEventListener("focusin", onIntent, { capture: true });

    return () => {
      document.removeEventListener("pointerover", onIntent, { capture: true });
      document.removeEventListener("touchstart", onIntent, { capture: true });
      document.removeEventListener("focusin", onIntent, { capture: true });
    };
  }, [prefetchRoute]);

  React.useEffect(() => {
    const conn = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    if (conn?.saveData === true) return;

    let cancelled = false;
    const batchTimers: number[] = [];

    const runIdlePrefetch = () => {
      if (cancelled) return;
      const currentRoute = stripBasePath(window.location.pathname);
      const queue: string[] = [];
      const seen = new Set<string>();

      const enqueue = (rawPath: string) => {
        const route = stripBasePath(rawPath);
        if (
          route === currentRoute ||
          prefetchedRef.current.has(route) ||
          seen.has(route)
        ) {
          return;
        }
        seen.add(route);
        queue.push(route);
      };

      for (const route of IDLE_ROUTES) {
        enqueue(route);
      }

      const anchors = document.querySelectorAll<HTMLAnchorElement>("a[href]");
      for (const anchor of anchors) {
        if (anchor.hasAttribute("download")) continue;
        if (anchor.getAttribute("target") === "_blank") continue;
        const rawHref = anchor.getAttribute("href");
        if (!rawHref || rawHref.startsWith("#")) continue;

        try {
          const url = new URL(anchor.href, window.location.href);
          if (url.origin !== window.location.origin) continue;
          enqueue(url.pathname);
        } catch {
          // Ignore malformed URLs
        }
      }

      for (let i = 0; i < queue.length; i += BATCH_SIZE) {
        const batch = queue.slice(i, i + BATCH_SIZE);
        const batchIndex = i / BATCH_SIZE;
        const timerId = window.setTimeout(() => {
          if (cancelled) return;
          for (const route of batch) {
            prefetchRoute(route);
          }
        }, batchIndex * BATCH_DELAY_MS);
        batchTimers.push(timerId);
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let idleId: number | undefined;
    let fallbackTimer: number | undefined;

    if (typeof win.requestIdleCallback === "function") {
      idleId = win.requestIdleCallback(runIdlePrefetch, { timeout: 2500 });
    } else {
      fallbackTimer = window.setTimeout(runIdlePrefetch, 2000);
    }

    return () => {
      cancelled = true;
      if (idleId !== undefined) {
        win.cancelIdleCallback?.(idleId);
      }
      if (fallbackTimer !== undefined) {
        window.clearTimeout(fallbackTimer);
      }
      for (const id of batchTimers) {
        window.clearTimeout(id);
      }
    };
  }, [pathname, prefetchRoute]);

  return null;
}
