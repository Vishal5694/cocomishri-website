"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";

function stripBasePath(pathname: string): string {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  if (basePath && pathname.startsWith(basePath)) {
    return pathname.slice(basePath.length) || "/";
  }
  return pathname || "/";
}

export function RouteProgress() {
  const pathname = usePathname();
  const router = useRouter();
  const isInitialRef = React.useRef(true);
  const activeRef = React.useRef(false);
  const timersRef = React.useRef<number[]>([]);
  const transitionResolveRef = React.useRef<(() => void) | null>(null);

  const [visible, setVisible] = React.useState(false);
  const [width, setWidth] = React.useState(0);
  const [opacity, setOpacity] = React.useState(0);
  const [durationMs, setDurationMs] = React.useState(150);

  const clearTimers = React.useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const finish = React.useCallback(() => {
    if (transitionResolveRef.current) {
      transitionResolveRef.current();
      transitionResolveRef.current = null;
    }
    if (!activeRef.current) return;
    activeRef.current = false;
    clearTimers();

    setDurationMs(120);
    setWidth(100);

    const fadeId = window.setTimeout(() => {
      setOpacity(0);
    }, 120);
    const resetId = window.setTimeout(() => {
      setVisible(false);
      setWidth(0);
    }, 340);
    timersRef.current.push(fadeId, resetId);
  }, [clearTimers]);

  const start = React.useCallback(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    clearTimers();
    activeRef.current = true;
    setVisible(true);
    setOpacity(1);
    setDurationMs(0);
    setWidth(0);

    const t1 = window.setTimeout(() => {
      setDurationMs(150);
      setWidth(30);
    }, 16);
    const t2 = window.setTimeout(() => {
      setDurationMs(2400);
      setWidth(85);
    }, 170);
    const safetyId = window.setTimeout(() => {
      finish();
    }, 8000);
    timersRef.current.push(t1, t2, safetyId);
  }, [clearTimers, finish]);

  React.useEffect(() => {
    const onDocumentClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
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

        start();

        const doc = document as Document & {
          startViewTransition?: (cb: () => Promise<void> | void) => unknown;
        };
        const reduced = window.matchMedia?.(
          "(prefers-reduced-motion: reduce)"
        ).matches;

        if (typeof doc.startViewTransition === "function" && !reduced) {
          e.preventDefault();
          const targetHref = stripBasePath(url.pathname) + url.search + url.hash;
          doc.startViewTransition(
            () =>
              new Promise<void>((resolve) => {
                if (transitionResolveRef.current) {
                  transitionResolveRef.current();
                }
                transitionResolveRef.current = resolve;
                window.setTimeout(() => {
                  if (transitionResolveRef.current === resolve) {
                    transitionResolveRef.current = null;
                    resolve();
                  }
                }, 1500);
                router.push(targetHref);
              })
          );
        }
      } catch {
        // Ignore malformed URLs
      }
    };

    const onPopState = () => {
      // Ensure browser/router scroll restoration on back/forward is instant (no smooth glide)
      document.documentElement.style.scrollBehavior = "auto";
      start();
    };

    document.addEventListener("click", onDocumentClick, { capture: true });
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onDocumentClick, { capture: true });
      window.removeEventListener("popstate", onPopState);
      clearTimers();
    };
  }, [clearTimers, router, start]);

  React.useEffect(() => {
    if (isInitialRef.current) {
      isInitialRef.current = false;
      return;
    }

    finish();

    const rafId = window.requestAnimationFrame(() => {
      document.documentElement.style.scrollBehavior = "";
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [pathname, finish]);

  if (!visible) return null;

  return (
    <div
      role="progressbar"
      aria-hidden="true"
      className="fixed top-0 left-0 h-[2px] z-[60] bg-caramel-500 pointer-events-none motion-reduce:hidden"
      style={{
        width: `${width}%`,
        opacity,
        transitionProperty: "width, opacity",
        transitionDuration: `${durationMs}ms, 200ms`,
        transitionTimingFunction: "cubic-bezier(0.22, 0.61, 0.36, 1), ease-out",
      }}
    />
  );
}
