"use client";

import * as React from "react";
import { Package, MapPin, MessageCircle, LogOut, Check } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { formatMaskedPhone } from "@/lib/auth/auth-config";
import { SignInFlow } from "@/components/auth/SignInModal";
import { cn } from "@/lib/utils";
import { accountPageContent } from "@/content/pages/account";

export function AccountClient() {
  const { user, isLoaded, signOut, updateProfile } = useAuth();

  if (!isLoaded) {
    return (
      <section className="py-12 sm:py-16 px-4 sm:px-6 max-w-4xl mx-auto">
        <div className="h-64 rounded-[24px] bg-sand-100/60 animate-pulse" />
      </section>
    );
  }

  if (!user) {
    return (
      <section className="py-10 sm:py-16 px-4 sm:px-6 max-w-4xl mx-auto">
        <div className="max-w-[460px] mx-auto rounded-[24px] border border-sand-300 bg-cream-50 p-6 sm:p-10 shadow-[0_12px_40px_rgba(69,33,4,0.06)]">
          <SignInFlow titleId="account-page-signin-heading" isModal={false} />
        </div>
      </section>
    );
  }

  const displayName =
    user.name ||
    (user.phone ? formatMaskedPhone(user.phone) : user.email || "Friend");

  return (
    <section className="py-10 sm:py-16 px-4 sm:px-6 max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-sand-300">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-cocoa-700 mb-1">
            {accountPageContent.eyebrow}
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-medium text-cocoa-900">
            Hi, {displayName}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex items-center gap-2 self-start sm:self-auto px-5 py-2.5 rounded-pill border border-sand-300 bg-white text-sm font-medium text-blush-700 hover:bg-sand-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
        >
          <LogOut size={16} />
          <span>{accountPageContent.signOutLabel}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          id="orders"
          className="rounded-[20px] border border-sand-300 bg-white p-6 space-y-3"
        >
          <div className="flex items-center gap-2.5 text-cocoa-900">
            <Package size={20} strokeWidth={1.6} className="text-blush-700" />
            <h2 className="font-heading text-xl font-medium">Orders</h2>
          </div>
          <p className="text-sm text-cocoa-700">Your orders will appear here</p>
        </div>

        <div
          id="addresses"
          className="rounded-[20px] border border-sand-300 bg-white p-6 space-y-3"
        >
          <div className="flex items-center gap-2.5 text-cocoa-900">
            <MapPin size={20} strokeWidth={1.6} className="text-blush-700" />
            <h2 className="font-heading text-xl font-medium">Addresses</h2>
          </div>
          <p className="text-sm text-cocoa-700">No saved addresses yet</p>
        </div>
      </div>

      <div className="rounded-[20px] border border-sand-300 bg-white p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <MessageCircle
            size={20}
            strokeWidth={1.6}
            className="text-sage-700 mt-0.5 shrink-0"
          />
          <div>
            <h2 className="font-heading text-lg font-medium text-cocoa-900">
              WhatsApp order updates
            </h2>
            <p className="text-sm text-cocoa-700">
              Receive dispatch and delivery updates on WhatsApp.
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={user.whatsappUpdates}
          aria-label="Toggle WhatsApp order updates"
          onClick={() =>
            void updateProfile({ whatsappUpdates: !user.whatsappUpdates })
          }
          className={cn(
            "inline-flex items-center gap-2 px-4 py-2 rounded-pill text-sm font-medium border transition-colors cursor-pointer self-start sm:self-auto focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2",
            user.whatsappUpdates
              ? "bg-cocoa-900 border-cocoa-900 text-cream-50"
              : "bg-cream-50 border-sand-300 text-cocoa-900 hover:bg-sand-100"
          )}
        >
          {user.whatsappUpdates ? (
            <>
              <Check size={15} strokeWidth={2.5} />
              <span>On</span>
            </>
          ) : (
            <span>Off</span>
          )}
        </button>
      </div>
    </section>
  );
}
