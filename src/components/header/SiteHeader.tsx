"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, User, ShoppingBag } from "lucide-react";
import { useCartCount } from "@/lib/cart/useCartCount";
import { usePanel } from "@/lib/ui/PanelContext";
import { useAuth } from "@/lib/auth/auth-context";
import { Container } from "@/components/layout/Container";
import { SearchPanel } from "@/components/layout/SearchPanel";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { getContent } from "@/content";
import { HEADER_CONFIG } from "@/lib/header-config";
import { getBrandHex } from "@/lib/brand-colors";

const headerContent = getContent("siteChrome").header;
import { CountrySelector } from "./CountrySelector";
import { MenuDrawer } from "./MenuDrawer";
import { AccountHoverCard } from "./AccountHoverCard";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const cartCount = useCartCount();
  const { activePanel, open, close } = usePanel();
  const { user, openSignIn } = useAuth();
  const cfg = HEADER_CONFIG;

  const [transparentState, setTransparentState] = React.useState<{
    mode: "none" | "dark" | "light";
    explicitDark: boolean;
  }>({ mode: "none", explicitDark: false });
  const [isFloating, setIsFloating] = React.useState(false);
  const [scrollY, setScrollY] = React.useState(0);
  const [isHidden, setIsHidden] = React.useState(false);
  const [isAccountCardOpen, setIsAccountCardOpen] = React.useState(false);
  const lastScrollY = React.useRef(0);

  const menuButtonRef = React.useRef<HTMLButtonElement>(null);
  const searchButtonRef = React.useRef<HTMLButtonElement>(null);
  const accountButtonRef = React.useRef<HTMLButtonElement>(null);
  const accountWrapperRef = React.useRef<HTMLDivElement>(null);
  const hoverOpenTimerRef = React.useRef<number | null>(null);
  const hoverCloseTimerRef = React.useRef<number | null>(null);

  const clearAccountTimers = React.useCallback(() => {
    if (hoverOpenTimerRef.current !== null) {
      window.clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    return () => clearAccountTimers();
  }, [clearAccountTimers]);

  React.useEffect(() => {
    if (!isAccountCardOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsAccountCardOpen(false);
        accountButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isAccountCardOpen]);

  const handleAccountMouseEnter = () => {
    if (
      typeof window !== "undefined" &&
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }
    clearAccountTimers();
    hoverOpenTimerRef.current = window.setTimeout(() => {
      setIsAccountCardOpen(true);
    }, 120);
  };

  const handleAccountMouseLeave = () => {
    clearAccountTimers();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setIsAccountCardOpen(false);
    }, 200);
  };

  const handleAccountClick = () => {
    clearAccountTimers();
    setIsAccountCardOpen(false);
    if (user) {
      router.push("/account");
    } else {
      openSignIn(accountButtonRef.current);
    }
  };

  const isOverlayOpen = activePanel !== null;

  // Detect and watch [data-transparent-header] on the current page
  React.useEffect(() => {
    const check = () => {
      const el = document.querySelector("[data-transparent-header]");
      if (!el) {
        setTransparentState({ mode: "none", explicitDark: false });
        return;
      }
      const raw = el
        .getAttribute("data-transparent-header")
        ?.trim()
        .toLowerCase();
      if (raw === "light") {
        setTransparentState({ mode: "light", explicitDark: false });
      } else {
        setTransparentState({ mode: "dark", explicitDark: raw === "dark" });
      }
    };
    check();
    const raf = window.requestAnimationFrame(check);
    const observer = new MutationObserver(check);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["data-transparent-header"],
      subtree: true,
      childList: true,
    });
    return () => {
      window.cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [pathname]);

  // Detect and watch [data-floating-header="true"] on product pages
  React.useEffect(() => {
    const check = () => {
      setIsFloating(
        Boolean(document.querySelector('[data-floating-header="true"]'))
      );
    };
    check();
    const raf = window.requestAnimationFrame(check);
    const observer = new MutationObserver(check);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["data-floating-header"],
      subtree: true,
      childList: true,
    });
    return () => {
      window.cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [pathname]);

  React.useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      setScrollY(currentY);

      if (isOverlayOpen || cfg.scrollMode !== "hide-show") {
        setIsHidden(false);
        lastScrollY.current = currentY;
        return;
      }

      if (currentY <= 120) {
        setIsHidden(false);
      } else if (currentY > lastScrollY.current + 8) {
        setIsHidden(true);
      } else if (currentY < lastScrollY.current) {
        setIsHidden(false);
      }

      lastScrollY.current = currentY;
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isOverlayOpen, cfg.scrollMode]);

  // Never hide while drawer, account panel, or search panel is open
  React.useEffect(() => {
    if (isOverlayOpen) {
      setIsHidden(false);
    }
  }, [isOverlayOpen]);

  const isTransparent =
    cfg.transparentOnHero &&
    transparentState.mode !== "none" &&
    scrollY < cfg.solidAfterPx &&
    !isOverlayOpen;
  const isDarkTransparent = isTransparent && transparentState.mode === "dark";
  const isLightTransparent = isTransparent && transparentState.mode === "light";

  const topBarOffset = cfg.topBarOn ? cfg.topBarHeight : 0;
  const topOffset =
    cfg.scrollMode === "scrolls-away"
      ? topBarOffset
      : Math.max(0, topBarOffset - scrollY);

  const activeIconColor = isDarkTransparent
    ? getBrandHex(cfg.iconColorOverHero)
    : getBrandHex(cfg.iconColor);
  const activeLogoColor = isDarkTransparent
    ? transparentState.explicitDark || !cfg.sameLogoColor
      ? cfg.logoColorOverHero
      : cfg.logoColor
    : cfg.logoColor;
  const showLabels = cfg.iconLabels === "icons+labels";

  const iconBtnClass = cn(
    "relative flex items-center justify-center rounded-pill text-inherit transition-colors duration-300 ease-soft motion-reduce:transition-none shrink-0",
    showLabels ? "flex-col gap-0.5 min-w-[44px] h-11 px-1.5" : "size-11",
    isDarkTransparent
      ? "hover:bg-cream-50/15 focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-2"
      : isLightTransparent
        ? "hover:bg-cocoa-900/5 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
        : "hover:bg-sand-100 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
  );

  const iconSize = showLabels ? 18 : 22;

  const renderMenuGraphic = () => {
    if (cfg.menuIcon === "menu-text") {
      return (
        <span className="text-[12px] font-semibold uppercase tracking-[0.06em] px-1.5">
          {headerContent.menuText}
        </span>
      );
    }
    if (cfg.menuIcon === "2-lines") {
      return (
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          aria-hidden="true"
        >
          <line x1="4" y1="9" x2="20" y2="9" />
          <line x1="4" y1="15" x2="20" y2="15" />
        </svg>
      );
    }
    return <Menu size={iconSize} strokeWidth={1.5} />;
  };

  const menuButton = (
    <button
      ref={menuButtonRef}
      type="button"
      onClick={() => open("mobile-menu", menuButtonRef.current)}
      aria-label={headerContent.openMenuAriaLabel}
      aria-expanded={activePanel === "mobile-menu"}
      className={cn(
        iconBtnClass,
        cfg.menuIcon === "menu-text" && !showLabels && "w-auto px-2.5",
        cfg.menuIconCircle && "ring-1 ring-current/30 bg-current/5"
      )}
    >
      {renderMenuGraphic()}
      {showLabels && cfg.menuIcon !== "menu-text" && (
        <span className="text-[10px] font-medium leading-none">
          {headerContent.menuText}
        </span>
      )}
    </button>
  );

  const searchButton = (
    <button
      ref={searchButtonRef}
      type="button"
      onClick={() => open("search", searchButtonRef.current)}
      aria-label={headerContent.searchLabel}
      aria-expanded={activePanel === "search"}
      className={iconBtnClass}
    >
      <Search size={iconSize} strokeWidth={1.5} />
      {showLabels && (
        <span className="text-[10px] font-medium leading-none">
          {headerContent.searchLabel}
        </span>
      )}
    </button>
  );

  const logoElement = (
    <BrandLogo
      variant={cfg.logoVariant}
      color={activeLogoColor}
      heightMobile={cfg.logoHeightMobile}
      heightDesktop={cfg.logoHeightDesktop}
      focusClassName={
        isDarkTransparent
          ? "focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-2"
          : "focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
      }
    />
  );

  const pillClass =
    "pointer-events-auto inline-flex items-center bg-cream-50 text-cocoa-900 rounded-full h-[36px] lg:h-[40px] px-3 shadow-[0_1px_3px_rgba(46,22,3,0.12)]";
  const pillIconBtnClass =
    "relative inline-flex items-center justify-center rounded-pill text-cocoa-900 hover:text-blush-700 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2";

  return (
    <>
      {isFloating ? (
        <header className="fixed top-[42px] left-0 right-0 z-40 pointer-events-none px-3 flex items-center justify-between">
          {/* LEFT pill: Menu + Logo */}
          <div className={cn(pillClass, "gap-2")}>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => open("mobile-menu", menuButtonRef.current)}
              aria-label={headerContent.openMenuAriaLabel}
              aria-expanded={activePanel === "mobile-menu"}
              className={pillIconBtnClass}
            >
              <Menu size={20} strokeWidth={1.5} />
            </button>
            <BrandLogo
              variant={cfg.logoVariant}
              color="cocoa-900"
              heightMobile={20}
              heightDesktop={22}
              focusClassName="focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            />
          </div>

          {/* RIGHT pill: Search + Globe + Account + Bag */}
          <div className={cn(pillClass, "gap-[14px]")}>
            <button
              ref={searchButtonRef}
              type="button"
              onClick={() => open("search", searchButtonRef.current)}
              aria-label={headerContent.searchLabel}
              aria-expanded={activePanel === "search"}
              className={pillIconBtnClass}
            >
              <Search size={20} strokeWidth={1.5} />
            </button>

            <div className="[&>div]:flex [&_span.underline]:hidden [&_button]:min-h-0 [&_button]:h-7 [&_button]:px-0 [&_button]:gap-0 [&_svg]:w-[20px] [&_svg]:h-[20px]">
              <CountrySelector transparent={false} />
            </div>

            {cfg.accountOn && (
              <div
                ref={accountWrapperRef}
                className="relative flex items-center"
                onMouseEnter={handleAccountMouseEnter}
                onMouseLeave={handleAccountMouseLeave}
                onFocus={() => {
                  clearAccountTimers();
                  setIsAccountCardOpen(true);
                }}
                onBlur={(e) => {
                  if (
                    accountWrapperRef.current &&
                    !accountWrapperRef.current.contains(e.relatedTarget as Node)
                  ) {
                    setIsAccountCardOpen(false);
                  }
                }}
              >
                <button
                  ref={accountButtonRef}
                  type="button"
                  onClick={handleAccountClick}
                  aria-label={
                    user
                      ? headerContent.myAccountLabel
                      : headerContent.signInLabel
                  }
                  aria-expanded={isAccountCardOpen}
                  className={pillIconBtnClass}
                >
                  <User size={20} strokeWidth={1.5} />
                </button>

                <AccountHoverCard
                  isOpen={isAccountCardOpen}
                  onClose={() => setIsAccountCardOpen(false)}
                  onMouseEnter={handleAccountMouseEnter}
                  onMouseLeave={handleAccountMouseLeave}
                  onOpenSignIn={() => openSignIn(accountButtonRef.current)}
                />
              </div>
            )}

            <Link
              href="/bag"
              aria-label={headerContent.shoppingBagAriaLabel}
              className={pillIconBtnClass}
            >
              <ShoppingBag size={20} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span
                  style={{ backgroundColor: getBrandHex(cfg.bagBadgeColor) }}
                  className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-pill text-cream-50 text-[9px] font-bold flex items-center justify-center leading-none"
                >
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </header>
      ) : (
      <header
        style={
          {
            top: `${topOffset}px`,
            "--cm-hdr-h-m": `${cfg.headerHeightMobile}px`,
            "--cm-hdr-h-d": `${cfg.headerHeightDesktop}px`,
            color: activeIconColor,
            backgroundColor: isTransparent
              ? undefined
              : getBrandHex(cfg.headerBg),
            borderBottom:
              !isTransparent && cfg.borderBottom
                ? `1px solid ${getBrandHex(cfg.borderColor)}`
                : undefined,
          } as React.CSSProperties
        }
        className={cn(
          cfg.scrollMode === "scrolls-away" ? "absolute" : "fixed",
          "left-0 right-0 z-40 h-[var(--cm-hdr-h-m)] lg:h-[var(--cm-hdr-h-d)] transition-[transform,background-color,color] duration-300 ease-soft motion-reduce:transition-none",
          isHidden && cfg.scrollMode === "hide-show"
            ? "-translate-y-full pointer-events-none"
            : "translate-y-0",
          isDarkTransparent && "bg-gradient-to-b from-cocoa-900/55 to-transparent"
        )}
      >
        <Container
          className={cn(
            "h-full items-center gap-2",
            cfg.logoPosition === "centre"
              ? "grid grid-cols-[1fr_auto_1fr]"
              : "flex justify-between"
          )}
        >
          {cfg.logoPosition === "centre" ? (
            <>
              {/* LEFT: Menu + Search */}
              <div className="flex items-center justify-self-start gap-0.5 sm:gap-1">
                {menuButton}
                {searchButton}
              </div>

              {/* CENTRE: Logo */}
              <div className="flex items-center justify-self-center">
                {logoElement}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2 sm:gap-3">
              {menuButton}
              {logoElement}
            </div>
          )}

          {/* RIGHT: (Search if logo left) + CountrySelector (desktop) + Account + Bag link (/bag) */}
          <div
            className={cn(
              "flex items-center gap-0.5 sm:gap-1",
              cfg.logoPosition === "centre" && "justify-self-end"
            )}
          >
            {cfg.logoPosition === "left" && searchButton}

            <CountrySelector transparent={isDarkTransparent} />

            {cfg.accountOn && (
              <div
                ref={accountWrapperRef}
                className="relative"
                onMouseEnter={handleAccountMouseEnter}
                onMouseLeave={handleAccountMouseLeave}
                onFocus={() => {
                  clearAccountTimers();
                  setIsAccountCardOpen(true);
                }}
                onBlur={(e) => {
                  if (
                    accountWrapperRef.current &&
                    !accountWrapperRef.current.contains(e.relatedTarget as Node)
                  ) {
                    setIsAccountCardOpen(false);
                  }
                }}
              >
                <button
                  ref={accountButtonRef}
                  type="button"
                  onClick={handleAccountClick}
                  aria-label={
                    user
                      ? headerContent.myAccountLabel
                      : headerContent.signInLabel
                  }
                  aria-expanded={isAccountCardOpen}
                  className={iconBtnClass}
                >
                  <User size={iconSize} strokeWidth={1.5} />
                  {showLabels && (
                    <span className="text-[10px] font-medium leading-none">
                      {headerContent.accountLabel}
                    </span>
                  )}
                </button>

                <AccountHoverCard
                  isOpen={isAccountCardOpen}
                  onClose={() => setIsAccountCardOpen(false)}
                  onMouseEnter={handleAccountMouseEnter}
                  onMouseLeave={handleAccountMouseLeave}
                  onOpenSignIn={() => openSignIn(accountButtonRef.current)}
                />
              </div>
            )}

            <Link
              href="/bag"
              aria-label={headerContent.shoppingBagAriaLabel}
              className={iconBtnClass}
            >
              <ShoppingBag size={iconSize} strokeWidth={1.5} />
              {showLabels && (
                <span className="text-[10px] font-medium leading-none">
                  {headerContent.bagLabel}
                </span>
              )}
              {cartCount > 0 && (
                <span
                  style={{ backgroundColor: getBrandHex(cfg.bagBadgeColor) }}
                  className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-pill text-cream-50 text-[10px] font-bold flex items-center justify-center leading-none"
                >
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </Container>
      </header>
      )}

      {/* Panels */}
      <SearchPanel
        isOpen={activePanel === "search"}
        onClose={close}
        triggerRef={searchButtonRef}
      />

      <MenuDrawer
        isOpen={activePanel === "mobile-menu"}
        onClose={close}
        onOpenSearch={() => open("search", searchButtonRef.current)}
        onOpenAccount={() => openSignIn(menuButtonRef.current)}
        triggerRef={menuButtonRef}
      />
    </>
  );
}
