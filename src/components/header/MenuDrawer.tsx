"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  X,
  Search,
  User,
  ShoppingBag,
  Package,
  RotateCcw,
  Ruler,
  Heart,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Check,
  Globe,
  Mail,
} from "lucide-react";
import { BrandImage } from "@/components/ui/BrandImage";
import { type DepartmentId } from "@/lib/navigation";
import {
  MENU_DRAWER_TABS,
  DRAWER_HIGHLIGHT,
  MENU_DRAWER_TAB_CONTENT,
  DRAWER_HIGHLIGHT_CARDS,
  DRAWER_QUICK_BUTTONS,
  type MenuDrawerTabId,
} from "@/lib/drawer-config";

function toMenuTabId(dept: DepartmentId): MenuDrawerTabId {
  return dept === "baby-toddler" ? "baby" : dept;
}

function toDepartmentId(tab: MenuDrawerTabId): DepartmentId {
  return tab === "baby" || tab === "toddler" || tab === "occasions"
    ? "baby-toddler"
    : tab;
}
import { drawerImages } from "@/lib/drawer-images";
import imageLoader from "@/lib/image-loader";
import { asset } from "@/lib/asset";
import { useDepartment } from "@/lib/department/DepartmentContext";
import { useCartCount } from "@/lib/cart/useCartCount";
import { useRecentlyViewed } from "@/lib/storage/useRecentlyViewed";
import { useAuth } from "@/lib/auth/auth-context";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { HEADER_CONFIG } from "@/lib/header-config";
import { getBrandHex } from "@/lib/brand-colors";
import { getContent } from "@/content";
import { visibleStoryLinks } from "@/lib/story/story-nav";
import { PRE_FOOTER_CONFIG } from "@/lib/pre-footer-config";

const drawerLabels = getContent("siteChrome").drawer.labels;
const headerContent = getContent("siteChrome").header;

interface MenuDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
  onOpenAccount: () => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

function resolvePreviewSrc(
  entry: { src: string | null; sampleSrc: string | null } | undefined
): string | null {
  if (!entry) return null;
  const isDev = process.env.NODE_ENV !== "production";
  const showSample =
    isDev || process.env.NEXT_PUBLIC_SHOW_SAMPLE_IMAGES === "true";
  return entry.src || (showSample ? entry.sampleSrc : null);
}

export function MenuDrawer({
  isOpen,
  onClose,
  onOpenSearch,
  onOpenAccount,
  triggerRef,
}: MenuDrawerProps) {
  const pathname = usePathname();
  const prevPathnameRef = React.useRef(pathname);
  const isOpenRef = React.useRef(isOpen);
  const onCloseRef = React.useRef(onClose);
  isOpenRef.current = isOpen;
  onCloseRef.current = onClose;

  const { department, setDepartment } = useDepartment();
  const cartCount = useCartCount();
  const { recentlyViewed } = useRecentlyViewed();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = React.useState<MenuDrawerTabId>(
    toMenuTabId(department),
  );
  const [tabFading, setTabFading] = React.useState(false);
  const [entered, setEntered] = React.useState(false);
  const [showGlobalNote, setShowGlobalNote] = React.useState(false);
  const [showRecentList, setShowRecentList] = React.useState(false);
  const [suppressCloseRing, setSuppressCloseRing] = React.useState(false);
  const [suppressBackRing, setSuppressBackRing] = React.useState(false);
  const [showStorySubPanel, setShowStorySubPanel] = React.useState(false);
  const [newsletterEmail, setNewsletterEmail] = React.useState("");
  const [newsletterError, setNewsletterError] = React.useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = React.useState(false);

  const drawerRef = React.useRef<HTMLDivElement>(null);
  const panelsWrapRef = React.useRef<HTMLDivElement>(null);
  const scrollBodyRef = React.useRef<HTMLDivElement>(null);
  const tabRowRef = React.useRef<HTMLDivElement>(null);
  const closeBtnRef = React.useRef<HTMLButtonElement>(null);
  const tabRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const prevIsOpenRef = React.useRef(false);
  const lastTabRef = React.useRef<MenuDrawerTabId | null>(null);
  const storyTriggerRef = React.useRef<HTMLButtonElement>(null);
  const storyBackBtnRef = React.useRef<HTMLButtonElement>(null);
  const storySubPanelRef = React.useRef<HTMLDivElement>(null);
  const showStorySubPanelRef = React.useRef(showStorySubPanel);
  showStorySubPanelRef.current = showStorySubPanel;

  const closeStorySubPanel = React.useCallback(() => {
    setShowStorySubPanel(false);
    window.setTimeout(() => {
      storyTriggerRef.current?.focus();
    }, 30);
  }, []);

  // Sync active tab from department ONLY when drawer opens (false -> true)
  React.useEffect(() => {
    if (!isOpen) {
      prevIsOpenRef.current = false;
      setEntered(false);
      setShowStorySubPanel(false);
      return;
    }
    if (!prevIsOpenRef.current) {
      prevIsOpenRef.current = true;
      const preserved =
        (lastTabRef.current === "toddler" ||
          lastTabRef.current === "occasions") &&
        department === "baby-toddler"
          ? lastTabRef.current
          : toMenuTabId(department);
      setActiveTab(preserved);
      setShowRecentList(false);
      setShowStorySubPanel(false);
      const id = window.requestAnimationFrame(() => setEntered(true));
      return () => window.cancelAnimationFrame(id);
    }
  }, [isOpen, department]);

  // Close on PATHNAME change only (not search-param change)
  React.useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      if (isOpenRef.current) {
        onCloseRef.current();
      }
    }
  }, [pathname]);

  // Focus trap, scroll lock, Escape, focus return
  React.useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const openedViaKeyboard = triggerRef?.current
      ? triggerRef.current.matches(":focus-visible")
      : false;
    setSuppressCloseRing(!openedViaKeyboard);
    closeBtnRef.current?.focus({ focusVisible: openedViaKeyboard } as FocusOptions);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        setSuppressCloseRing(false);
        setSuppressBackRing(false);
      }
      if (e.key === "Escape") {
        if (showStorySubPanelRef.current) {
          e.preventDefault();
          closeStorySubPanel();
          return;
        }
        onClose();
        return;
      }

      if (e.key === "Tab" && drawerRef.current) {
        const scope = showStorySubPanelRef.current
          ? storySubPanelRef.current
          : drawerRef.current;
        if (!scope) return;
        const focusable = Array.from(
          scope.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => {
          if (showStorySubPanelRef.current) return true;
          return !el.closest('[aria-hidden="true"]');
        });
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      triggerRef?.current?.focus();
    };
  }, [isOpen, onClose, triggerRef, closeStorySubPanel]);

  const handleTabSelect = (id: MenuDrawerTabId) => {
    if (id === activeTab) return;
    lastTabRef.current = id;
    setTabFading(true);
    setActiveTab(id);
    setDepartment(toDepartmentId(id));
    const row = tabRowRef.current;
    const tab = tabRefs.current[id];
    if (row && tab) {
      row.scrollTo({
        left: Math.max(0, tab.offsetLeft - 20),
        behavior: "smooth",
      });
    }
    if (panelsWrapRef.current) panelsWrapRef.current.scrollLeft = 0;
    if (scrollBodyRef.current) scrollBodyRef.current.scrollLeft = 0;
    window.requestAnimationFrame(() => {
      if (panelsWrapRef.current) panelsWrapRef.current.scrollLeft = 0;
      if (scrollBodyRef.current) scrollBodyRef.current.scrollLeft = 0;
      window.requestAnimationFrame(() => setTabFading(false));
    });
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx = idx;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % MENU_DRAWER_TABS.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + MENU_DRAWER_TABS.length) % MENU_DRAWER_TABS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = MENU_DRAWER_TABS.length - 1;
    else return;

    e.preventDefault();
    const target = MENU_DRAWER_TABS[nextIdx];
    handleTabSelect(target.id);
    tabRefs.current[target.id]?.focus();
  };

  if (!isOpen) return null;

  const cfg = HEADER_CONFIG;
  const drawerBgHex = getBrandHex(cfg.drawerBg);
  const tabContent = MENU_DRAWER_TAB_CONTENT[activeTab];
  const isGiftsTab = activeTab === "gifting";

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newsletterEmail.trim())) {
      setNewsletterError(drawerLabels.newsletterInvalidEmail);
      return;
    }
    setNewsletterError("");
    setNewsletterSubscribed(true);
    setNewsletterEmail("");
  };

  const renderLowerSection = (hiddenFromTab: boolean) => {
    const ti = hiddenFromTab ? -1 : undefined;
    return (
      <div className="mt-[10px] bg-sand-100">
        <div className="px-[20px] divide-y divide-sand-300 text-[15px]">
          {user ? (
            <Link
              href="/account"
              tabIndex={ti}
              onClick={onClose}
              className="min-h-[48px] flex items-center gap-3 font-body text-cocoa-900 hover:text-blush-700 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              <User size={20} strokeWidth={1.5} className="text-cocoa-700 shrink-0" aria-hidden="true" />
              <span>{drawerLabels.myAccount}</span>
            </Link>
          ) : (
            <button
              type="button"
              tabIndex={ti}
              onClick={() => {
                onClose();
                window.setTimeout(() => onOpenAccount(), 40);
              }}
              className="w-full min-h-[48px] flex items-center gap-3 font-body text-cocoa-900 hover:text-blush-700 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              <User size={20} strokeWidth={1.5} className="text-cocoa-700 shrink-0" aria-hidden="true" />
              <span>{drawerLabels.signIn}</span>
            </button>
          )}

          <Link
            href="/wishlist"
            tabIndex={ti}
            onClick={onClose}
            className="min-h-[48px] flex items-center gap-3 font-body text-cocoa-900 hover:text-blush-700 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
          >
            <Heart size={20} strokeWidth={1.5} className="text-cocoa-700 shrink-0" aria-hidden="true" />
            <span>{drawerLabels.wishlist}</span>
          </Link>

          <Link
            href="/contact"
            tabIndex={ti}
            onClick={onClose}
            className="min-h-[48px] flex items-center gap-3 font-body text-cocoa-900 hover:text-blush-700 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
          >
            <Mail size={20} strokeWidth={1.5} className="text-cocoa-700 shrink-0" aria-hidden="true" />
            <span>{drawerLabels.contact}</span>
          </Link>

          <div className="py-1">
            <div className="min-h-[48px] flex items-center justify-between gap-2 text-[14px]">
              <div className="flex items-center gap-2">
                <Globe size={20} strokeWidth={1.5} className="text-cocoa-700 shrink-0" aria-hidden="true" />
                {cfg.showCountryInDrawer ? (
                  <>
                    <button
                      type="button"
                      tabIndex={ti}
                      onClick={() => setShowGlobalNote(false)}
                      className={cn(
                        "min-h-[44px] px-1 inline-flex items-center gap-1 cursor-pointer",
                        !showGlobalNote
                          ? "font-semibold underline underline-offset-4"
                          : "text-cocoa-700 hover:text-cocoa-900"
                      )}
                    >
                      <span>{drawerLabels.country}</span>
                      {!showGlobalNote && (
                        <Check size={14} strokeWidth={2} className="text-blush-700" />
                      )}
                    </button>
                    <span className="text-cocoa-500">|</span>
                    <button
                      type="button"
                      tabIndex={ti}
                      onClick={() => setShowGlobalNote(true)}
                      className={cn(
                        "min-h-[44px] px-1 inline-flex items-center cursor-pointer",
                        showGlobalNote
                          ? "font-semibold underline underline-offset-4"
                          : "text-cocoa-700 hover:text-cocoa-900"
                      )}
                    >
                      Global
                    </button>
                  </>
                ) : (
                  <span className="font-semibold text-cocoa-900">
                    {drawerLabels.country}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                {siteConfig.social.instagram?.url ? (
                  <a
                    href={siteConfig.social.instagram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={ti}
                    aria-label={drawerLabels.instagramAriaLabel}
                    className="min-w-[36px] min-h-[44px] inline-flex items-center justify-center text-cocoa-900 hover:text-blush-700"
                  >
                    <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                  </a>
                ) : null}
                {siteConfig.social.facebook?.url ? (
                  <a
                    href={siteConfig.social.facebook.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={ti}
                    aria-label={drawerLabels.facebookAriaLabel}
                    className="min-w-[36px] min-h-[44px] inline-flex items-center justify-center text-cocoa-900 hover:text-blush-700"
                  >
                    <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                    </svg>
                  </a>
                ) : null}
              </div>
            </div>

            {cfg.showCountryInDrawer && showGlobalNote && (
              <div className="mb-3 p-3 rounded-[12px] bg-cream-50 text-xs text-cocoa-700 leading-relaxed space-y-1">
                <p>{siteConfig.countries.global.note}</p>
                <a
                  href={`mailto:${siteConfig.email}`}
                  tabIndex={ti}
                  className="inline-block font-semibold text-blush-700 underline underline-offset-2"
                >
                  {siteConfig.email}
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="px-[20px] py-[20px] border-t border-sand-300 space-y-3">
          <h3 className="font-heading text-[20px] font-medium text-cocoa-900">
            {PRE_FOOTER_CONFIG.newsletter.title}
          </h3>
          <p className="text-[14px] text-cocoa-700 leading-relaxed">
            Get {PRE_FOOTER_CONFIG.newsletter.offerPercent}% off your first order, and be the first to know about new collections, little stories and restocks.
          </p>

          {newsletterSubscribed ? (
            <p className="text-[13px] font-medium text-sage-700">
              {PRE_FOOTER_CONFIG.newsletter.successText}
            </p>
          ) : (
            <form onSubmit={handleNewsletterSubmit} className="space-y-2">
              <div className="flex items-center gap-2 border-b border-cocoa-900 pb-1">
                <input
                  type="email"
                  tabIndex={ti}
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (newsletterError) setNewsletterError("");
                  }}
                  placeholder={PRE_FOOTER_CONFIG.newsletter.placeholder}
                  aria-label={PRE_FOOTER_CONFIG.newsletter.placeholder}
                  className="flex-1 min-w-0 h-10 bg-transparent text-sm text-cocoa-900 placeholder:text-cocoa-500 outline-none"
                />
                <button
                  type="submit"
                  tabIndex={ti}
                  className="min-h-[44px] px-1 text-[12px] font-semibold tracking-[0.08em] uppercase underline underline-offset-4 text-cocoa-900 hover:text-blush-700 cursor-pointer whitespace-nowrap"
                >
                  SIGN ME UP
                </button>
              </div>
              {newsletterError ? (
                <p className="text-xs text-blush-700 font-medium">{newsletterError}</p>
              ) : null}
            </form>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Overlay */}
      <div
        className={cn(
          "fixed inset-0 bg-cocoa-900/45 transition-opacity duration-300 ease-out motion-reduce:transition-none",
          entered ? "opacity-100" : "opacity-0"
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer (LEFT, 400px desktop / 100% phone) */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={drawerLabels.navAriaLabel}
        style={
          {
            "--cm-drawer-w": `${cfg.drawerWidth}px`,
            backgroundColor: drawerBgHex,
          } as React.CSSProperties
        }
        className={cn(
          "relative z-10 w-full sm:w-[var(--cm-drawer-w)] max-w-full h-full bg-cream-50 text-cocoa-900 shadow-2xl flex flex-col overflow-hidden transition-transform duration-300 ease-out motion-reduce:transition-none",
          entered ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* 1. TOP ROW */}
        <div className="px-[20px] py-[16px] border-b border-sand-300 flex items-center justify-between shrink-0">
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            onBlur={() => setSuppressCloseRing(false)}
            aria-label={drawerLabels.closeAriaLabel}
            className={cn(
              "size-[40px] rounded-full border border-sand-300 bg-cream-50 flex items-center justify-center text-cocoa-900 hover:bg-sand-100 transition-colors focus-visible:outline-2 focus-visible:outline-blush-500 focus-visible:outline-offset-2",
              suppressCloseRing && "focus-visible:!outline-none"
            )}
          >
            <X size={18} strokeWidth={1.6} />
          </button>

          <Link
            href="/"
            onClick={onClose}
            aria-label={drawerLabels.homeAriaLabel}
            className="min-h-[44px] inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset("/brand/wordmark.svg")}
              alt="Cocomishri"
              className="h-[26px] w-auto object-contain block"
            />
          </Link>

          <div className="flex items-center">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAccount();
              }}
              aria-label={drawerLabels.accountAriaLabel}
              className="size-11 flex items-center justify-center rounded-pill text-cocoa-900 hover:bg-sand-100 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              <User size={21} strokeWidth={1.5} />
            </button>

            <Link
              href="/bag"
              onClick={onClose}
              aria-label={headerContent.shoppingBagAriaLabel}
              className="size-11 relative flex items-center justify-center rounded-pill text-cocoa-900 hover:bg-sand-100 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              <ShoppingBag size={21} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-pill bg-blush-700 text-cream-50 text-[10px] font-bold flex items-center justify-center leading-none">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Panels wrapper below TOP ROW */}
        <div
          ref={panelsWrapRef}
          className="relative flex-1 overflow-hidden overflow-x-hidden flex flex-col"
        >
        {/* Scrollable body */}
        <div
          ref={scrollBodyRef}
          className="flex-1 overflow-y-auto overflow-x-hidden"
        >
          {/* 2. SEARCH BAR */}
          <div className="mx-[20px] mt-[16px]">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSearch();
              }}
              className="w-full min-h-[44px] rounded-pill bg-sand-100 px-4 flex items-center gap-2.5 text-left hover:bg-sand-300/40 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              <Search
                size={18}
                strokeWidth={1.6}
                className="text-cocoa-500 shrink-0"
                aria-hidden="true"
              />
              <span className="font-body text-[14px] text-cocoa-500 truncate">
                Search rompers, dresses, gifts…
              </span>
            </button>
          </div>

          {/* 3. PILL TABS */}
          <div
            ref={tabRowRef}
            role="tablist"
            aria-label="Departments"
            className="px-[20px] pt-[16px] pb-[4px] flex items-center gap-[8px] overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {MENU_DRAWER_TABS.map((tab, idx) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  id={`drawer-tab-${tab.id}`}
                  aria-controls={`drawer-panel-${tab.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => handleTabSelect(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={cn(
                    "min-h-[44px] px-[14px] py-[9px] rounded-pill font-body font-bold text-[13px] whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
                    isSelected
                      ? "bg-cocoa-900 text-cream-50"
                      : "bg-cream-50 border border-sand-300 text-cocoa-900 hover:bg-sand-100"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Panel (crossfades 200ms on tab switch) */}
          <div
            role="tabpanel"
            id={`drawer-panel-${activeTab}`}
            aria-labelledby={`drawer-tab-${activeTab}`}
            className={cn(
              "transition-opacity duration-200 ease-out motion-reduce:transition-none",
              tabFading ? "opacity-0" : "opacity-100"
            )}
          >
            {/* 4. HIGHLIGHT STRIP (only on Baby + Toddler and Gifts) */}
            {tabContent.showHighlight && (
              <Link
                href={DRAWER_HIGHLIGHT.href}
                onClick={onClose}
                className="mx-[20px] mt-[14px] px-4 min-h-[44px] rounded-[14px] bg-blush-100 flex items-center justify-between font-body font-bold text-[13px] text-blush-700 hover:bg-blush-100/80 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
              >
                <span>✦ {DRAWER_HIGHLIGHT.label}</span>
                <span aria-hidden="true">→</span>
              </Link>
            )}

            {/* 5. PHOTO TILES (2 × 2 grid) */}
            <div className="grid grid-cols-2 gap-[10px] px-[20px] pt-[14px]">
              {tabContent.tiles.map((tile) => {
                const entry = tile.imageKey
                  ? drawerImages[tile.imageKey]
                  : undefined;
                const src = resolvePreviewSrc(entry);
                return (
                  <Link
                    key={tile.href}
                    href={tile.href}
                    onClick={onClose}
                    aria-label={tile.label}
                    className="group relative aspect-square rounded-[18px] overflow-hidden bg-sand-100 block focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                  >
                    {src && entry ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={imageLoader({ src, width: 480, quality: 75 })}
                        alt={entry.alt}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04] group-active:scale-[1.04] motion-reduce:transition-none"
                      />
                    ) : (
                      <BrandImage
                        ratioOverride="1/1"
                        altOverride={tile.label}
                        className="w-full h-full bg-sand-100"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(69,33,4,0.75) 0%, transparent 60%)",
                      }}
                    />
                    <span className="absolute left-3 right-3 bottom-3 font-heading text-[17px] leading-tight text-cream-50">
                      {tile.label}
                    </span>
                  </Link>
                );
              })}
            </div>

            {/* 6. SHOP BY AGE (not on Gifts / Occasions) */}
            {!isGiftsTab && tabContent.ages.length > 0 && (
              <div>
                <p className="mx-[20px] mt-[22px] mb-[10px] font-body font-bold text-[11px] tracking-[0.18em] uppercase text-cocoa-900">
                  Shop by age
                </p>
                <div className="px-[20px] flex flex-wrap gap-[8px]">
                  {tabContent.ages.map((age) => (
                    <Link
                      key={age.href}
                      href={age.href}
                      onClick={onClose}
                      className="min-h-[44px] px-[14px] py-[9px] rounded-pill bg-cream-50 border border-sand-300 font-body font-semibold text-[13px] text-cocoa-900 inline-flex items-center hover:bg-sand-100 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                    >
                      {age.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* 6b. CHIP GROUPS (Occasions tab: Celebrate / Festivals / Every day) */}
            {tabContent.chipGroups?.map((grp) => (
              <div key={grp.title}>
                <p className="mx-[20px] mt-[22px] mb-[10px] font-body font-bold text-[11px] tracking-[0.18em] uppercase text-cocoa-900">
                  {grp.title}
                </p>
                <div className="px-[20px] flex flex-wrap gap-[8px]">
                  {grp.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={onClose}
                      className="min-h-[44px] px-[14px] py-[9px] rounded-pill bg-cream-50 border border-sand-300 font-body font-semibold text-[13px] text-cocoa-900 inline-flex items-center hover:bg-sand-100 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}

            {/* 7. CATEGORIES (wrap on desktop >= 1024px; swipe with right fade on phone/tablet) */}
            {tabContent.categories.length > 0 && (
              <div>
                <p className="mx-[20px] mt-[22px] mb-[10px] font-body font-bold text-[11px] tracking-[0.18em] uppercase text-cocoa-900">
                  {isGiftsTab ? "Gifting" : "Categories"}
                </p>
                <div className="relative">
                  <div className="px-[20px] pr-[36px] lg:pr-[20px] flex items-center gap-[8px] overflow-x-auto snap-x snap-mandatory lg:flex-wrap lg:overflow-visible [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                    {tabContent.categories.map((cat) => {
                      const isShopAll = !isGiftsTab && cat.label === "Shop all";
                      return (
                        <Link
                          key={cat.href}
                          href={cat.href}
                          onClick={onClose}
                          className={cn(
                            "snap-start min-h-[44px] px-[14px] py-[9px] rounded-pill font-body text-[13px] whitespace-nowrap shrink-0 inline-flex items-center transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
                            isShopAll
                              ? "bg-cocoa-900 text-cream-50 font-bold hover:bg-cocoa-700"
                              : "bg-cream-50 border border-sand-300 font-semibold text-cocoa-900 hover:bg-sand-100"
                          )}
                        >
                          {cat.label}
                        </Link>
                      );
                    })}
                  </div>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-[32px] bg-gradient-to-l from-cream-50 to-transparent lg:hidden"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 9. HIGHLIGHT CARDS (Customisation + Size finder) */}
          <div className="mx-[20px] mt-[22px] flex flex-col gap-[10px]">
            {DRAWER_HIGHLIGHT_CARDS.map((card) => {
              const isCaramel = card.tone === "caramel";
              return (
                <Link
                  key={card.id}
                  href={card.href}
                  onClick={onClose}
                  className={cn(
                    "px-[18px] py-[16px] rounded-[18px] flex items-center gap-3.5 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
                    isCaramel
                      ? "bg-caramel-100 hover:bg-caramel-100/80"
                      : "bg-sage-100 hover:bg-sage-100/80"
                  )}
                >
                  <span
                    className={cn(
                      "size-[44px] rounded-full shrink-0 flex items-center justify-center text-cream-50",
                      isCaramel ? "bg-caramel-700" : "bg-sage-700"
                    )}
                  >
                    {isCaramel ? (
                      <Sparkles
                        size={20}
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    ) : (
                      <Ruler size={20} strokeWidth={1.6} aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-heading [font-variation-settings:'SOFT'_75] font-medium text-[17px] leading-snug text-cocoa-900">
                      {card.title}
                    </span>
                    <span className="block font-body text-[13px] text-cocoa-700">
                      {card.subtitle}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>

          {/* 10. QUICK BUTTONS (3-column grid: Track order · Returns · Wishlist) */}
          <div className="mx-[20px] mt-[18px] grid grid-cols-3 gap-[6px]">
            {DRAWER_QUICK_BUTTONS.map((btn) => (
              <Link
                key={btn.id}
                href={btn.href}
                onClick={onClose}
                className="min-h-[44px] py-2.5 px-1 rounded-[14px] bg-cream-50 border border-sand-300 flex flex-col items-center justify-center gap-1.5 text-center hover:bg-sand-100 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
              >
                {btn.id === "track-order" && (
                  <Package
                    size={20}
                    strokeWidth={1.5}
                    className="text-caramel-700"
                    aria-hidden="true"
                  />
                )}
                {btn.id === "returns" && (
                  <RotateCcw
                    size={20}
                    strokeWidth={1.5}
                    className="text-caramel-700"
                    aria-hidden="true"
                  />
                )}
                {btn.id === "wishlist" && (
                  <Heart
                    size={20}
                    strokeWidth={1.5}
                    className="text-caramel-700"
                    aria-hidden="true"
                  />
                )}
                <span className="font-body font-semibold text-[11.5px] leading-tight text-cocoa-900">
                  {btn.label}
                </span>
              </Link>
            ))}
          </div>

          {/* 11. BOTTOM LINKS */}
          <div className="mx-[20px] mt-[18px] border-t border-b border-sand-300 divide-y divide-sand-300 text-[15px]">
            <button
              ref={storyTriggerRef}
              type="button"
              aria-expanded={showStorySubPanel}
              aria-controls="drawer-story-subpanel"
              onClick={(e) => {
                const viaKeyboard = e.currentTarget.matches(":focus-visible");
                setSuppressBackRing(!viaKeyboard);
                setShowStorySubPanel(true);
                window.setTimeout(() => {
                  storyBackBtnRef.current?.focus({
                    focusVisible: viaKeyboard,
                  } as FocusOptions);
                }, 40);
              }}
              className="w-full min-h-[48px] flex items-center justify-between font-body text-cocoa-900 hover:text-blush-700 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              <span>{drawerLabels.ourStory}</span>
              <ChevronRight
                size={16}
                strokeWidth={1.5}
                className="text-cocoa-500"
                aria-hidden="true"
              />
            </button>

            {cfg.showRecentlyViewed && recentlyViewed.length > 0 && (
              <div>
                <button
                  type="button"
                  onClick={() => setShowRecentList((prev) => !prev)}
                  aria-expanded={showRecentList}
                  className="w-full min-h-[48px] flex items-center justify-between font-body text-cocoa-900 hover:text-blush-700 text-left focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                >
                  <span>
                    {drawerLabels.recentlyViewed} ({recentlyViewed.length})
                  </span>
                  <ChevronRight
                    size={16}
                    strokeWidth={1.5}
                    className={cn(
                      "text-cocoa-500 transition-transform duration-200",
                      showRecentList && "rotate-90"
                    )}
                    aria-hidden="true"
                  />
                </button>
                {showRecentList && (
                  <ul className="pb-2 pl-2 space-y-1">
                    {recentlyViewed.map((id) => (
                      <li key={id}>
                        <Link
                          href={`/products/${id}`}
                          onClick={onClose}
                          className="min-h-[36px] inline-flex items-center text-[13px] text-cocoa-700 hover:text-blush-700 hover:underline"
                        >
                          {id}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {renderLowerSection(false)}
        </div>

        {/* OUR STORY SUB-PANEL (slides in from right inside drawer below top bar) */}
        <div
          id="drawer-story-subpanel"
          ref={storySubPanelRef}
          aria-hidden={!showStorySubPanel}
          className={cn(
            "absolute inset-0 z-20 bg-cream-50 flex flex-col overflow-y-auto transition-transform duration-[280ms] ease-out motion-reduce:transition-none",
            showStorySubPanel
              ? "translate-x-0"
              : "translate-x-full pointer-events-none"
          )}
        >
          <div className="h-[56px] shrink-0 bg-sand-100 border-b border-sand-300 px-3 flex items-center gap-2">
            <button
              ref={storyBackBtnRef}
              type="button"
              tabIndex={showStorySubPanel ? undefined : -1}
              onClick={closeStorySubPanel}
              onBlur={() => setSuppressBackRing(false)}
              aria-label="Back to main menu"
              className={cn(
                "min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-cocoa-900 hover:bg-cream-50/70 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
                suppressBackRing && "focus-visible:!outline-none"
              )}
            >
              <ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <span className="font-body text-[15px] font-semibold tracking-[0.06em] uppercase text-cocoa-900">
              OUR STORY
            </span>
          </div>

          <nav aria-label="Our story" className="px-[20px] divide-y divide-sand-300">
            {visibleStoryLinks().map((item) => (
              <Link
                key={item.href}
                href={item.href}
                tabIndex={showStorySubPanel ? undefined : -1}
                onClick={onClose}
                className="min-h-[52px] flex items-center justify-between font-body text-[17px] text-cocoa-900 hover:text-blush-700 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
              >
                <span>{item.label}</span>
                <ChevronRight
                  size={16}
                  strokeWidth={1.5}
                  className="text-cocoa-500"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </nav>

          {renderLowerSection(!showStorySubPanel)}
        </div>
        </div>
      </div>
    </div>
  );
}
