"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { TopBar } from "@/components/header/TopBar";
import { SiteHeader } from "@/components/header/SiteHeader";
import { PreFooter } from "@/components/layout/PreFooter";
import { FooterV2 } from "@/components/v2/FooterV2";
import { WhatsAppFloat } from "./WhatsAppFloat";
import { ScrollToTop } from "./ScrollToTop";
import { RouteProgress } from "./RouteProgress";
import { IntentPrefetch } from "./IntentPrefetch";
import { Toaster } from "@/components/ui/Toast";
import {
  CustomizerProvider,
  isCustomizerEnabled,
} from "@/lib/customizer/CustomizerContext";
import { AuthProvider } from "@/lib/auth/auth-context";
import { cn } from "@/lib/utils";

const CustomizerPanel = isCustomizerEnabled
  ? dynamic(
      () =>
        import("@/components/customizer/CustomizerPanel").then(
          (m) => m.CustomizerPanel
        ),
      { ssr: false }
    )
  : null;

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "";
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const normalized =
    basePath && pathname.startsWith(basePath)
      ? pathname.slice(basePath.length) || "/"
      : pathname;
  const isTransparentHeroRoute =
    normalized === "/" || normalized === "/v2" || normalized === "/our-story";

  const [isFloatingHeader, setIsFloatingHeader] = React.useState(false);

  React.useLayoutEffect(() => {
    const check = () => {
      setIsFloatingHeader(
        Boolean(document.querySelector('[data-floating-header="true"]'))
      );
    };
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["data-floating-header"],
      subtree: true,
      childList: true,
    });
    return () => observer.disconnect();
  }, [pathname]);

  const content = (
    <>
      <RouteProgress />
      <IntentPrefetch />
      <div className="site-topbar">
        <TopBar />
      </div>
      <SiteHeader />
      <main
        id="main"
        className={cn(
          "flex-1",
          isFloatingHeader
            ? "pt-[66px] lg:pt-[66px]"
            : !isTransparentHeroRoute && "pt-16 lg:pt-[72px]"
        )}
      >
        <ScrollToTop />
        {children}
      </main>
      <PreFooter />
      <FooterV2 />
      <WhatsAppFloat />
      <Toaster />
      {CustomizerPanel ? <CustomizerPanel /> : null}
    </>
  );

  const wrapped = <AuthProvider>{content}</AuthProvider>;

  if (isCustomizerEnabled) {
    return <CustomizerProvider>{wrapped}</CustomizerProvider>;
  }

  return wrapped;
}
