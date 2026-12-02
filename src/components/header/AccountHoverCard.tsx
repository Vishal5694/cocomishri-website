"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { formatMaskedPhone } from "@/lib/auth/auth-config";

interface AccountHoverCardProps {
  isOpen: boolean;
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onOpenSignIn: () => void;
}

export function AccountHoverCard({
  isOpen,
  onClose,
  onMouseEnter,
  onMouseLeave,
  onOpenSignIn,
}: AccountHoverCardProps) {
  const { user, signOut } = useAuth();

  if (!isOpen) return null;

  const displayName = user
    ? user.name ||
      (user.phone ? formatMaskedPhone(user.phone) : user.email || "Friend")
    : "";

  const rowClass =
    "w-full min-h-[44px] px-4 flex items-center justify-between font-body font-semibold text-[14px] text-cocoa-900 hover:bg-sand-100/70 transition-colors text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:-outline-offset-2";

  return (
    <div
      role="region"
      aria-label="Account menu"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="absolute right-0 top-full mt-2 w-[230px] rounded-[16px] bg-cream-50 text-cocoa-900 border border-sand-300 shadow-[0_12px_30px_rgba(69,33,4,0.15)] z-50"
    >
      {/* Small arrow pointing to the icon */}
      <span
        aria-hidden="true"
        className="absolute -top-[6px] right-[16px] w-3 h-3 rotate-45 bg-cream-50 border-l border-t border-sand-300"
      />

      {user ? (
        <div className="relative rounded-[16px] overflow-hidden divide-y divide-sand-300/60">
          <div className="px-4 py-3 font-heading text-[16px] font-medium text-cocoa-900 truncate">
            Hi, {displayName}
          </div>

          <Link href="/account" onClick={onClose} className={rowClass}>
            <span>My account</span>
            <ChevronRight size={15} strokeWidth={1.75} className="text-cocoa-500" aria-hidden="true" />
          </Link>

          <Link href="/account#orders" onClick={onClose} className={rowClass}>
            <span>My orders</span>
            <ChevronRight size={15} strokeWidth={1.75} className="text-cocoa-500" aria-hidden="true" />
          </Link>

          <Link href="/wishlist" onClick={onClose} className={rowClass}>
            <span>Wishlist</span>
            <ChevronRight size={15} strokeWidth={1.75} className="text-cocoa-500" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => {
              onClose();
              void signOut();
            }}
            className={rowClass}
          >
            <span className="text-blush-700">Sign out</span>
            <ChevronRight size={15} strokeWidth={1.75} className="text-blush-700" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="relative rounded-[16px] overflow-hidden divide-y divide-sand-300/60">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSignIn();
            }}
            className={rowClass}
          >
            <span>Sign in</span>
            <ChevronRight size={15} strokeWidth={1.75} className="text-cocoa-500" aria-hidden="true" />
          </button>

          <Link href="/track-order" onClick={onClose} className={rowClass}>
            <span>Track order</span>
            <ChevronRight size={15} strokeWidth={1.75} className="text-cocoa-500" aria-hidden="true" />
          </Link>

          <Link href="/wishlist" onClick={onClose} className={rowClass}>
            <span>Wishlist</span>
            <ChevronRight size={15} strokeWidth={1.75} className="text-cocoa-500" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
