"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

const IDLE_ROUTES = [
  "/",
  "/our-story",
  "/bag",
  "/search",
  "/customisation",
  "/size-finder",
  "/wishlist",
  "/account",
] as const;

function stripBasePath(pathname: string): string {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  if (basePath && pathname.startsWith(basePath)) {
    return pathname.slice(basePath.length) || "/";
  }
  return pathname || "/";
}

export function IntentPrefetch() {
  const router = useRouter();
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

    const runIdlePrefetch = () => {
      for (const route of IDLE_ROUTES) {
        prefetchRoute(route);
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === "function") {
      const id = win.requestIdleCallback(runIdlePrefetch, { timeout: 2500 });
      return () => win.cancelIdleCallback?.(id);
    }

    const timer = window.setTimeout(runIdlePrefetch, 2000);
    return () => window.clearTimeout(timer);
  }, [prefetchRoute]);

  return null;
}
