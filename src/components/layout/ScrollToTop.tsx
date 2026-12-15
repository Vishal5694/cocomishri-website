"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";

function ScrollToTopInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams?.toString() ?? "";

  const isPopRef = React.useRef(false);
  const isInitialRef = React.useRef(true);

  React.useEffect(() => {
    const onPopState = () => {
      isPopRef.current = true;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  React.useEffect(() => {
    if (isInitialRef.current) {
      isInitialRef.current = false;
      return;
    }

    if (isPopRef.current) {
      isPopRef.current = false;
      return;
    }

    if (window.location.hash) {
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, searchKey]);

  return null;
}

export function ScrollToTop() {
  return (
    <React.Suspense fallback={null}>
      <ScrollToTopInner />
    </React.Suspense>
  );
}
