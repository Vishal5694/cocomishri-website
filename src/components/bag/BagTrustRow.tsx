"use client";

import Link from "next/link";
import { RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { siteConfig } from "@/lib/site-config";

export function BagTrustRow() {
  return (
    <div
      aria-label="Shopping assurances"
      className="w-full grid grid-cols-3 rounded-[12px] bg-sand-100 divide-x divide-sand-300 text-[13px] font-body text-cocoa-900"
    >
      <div className="flex flex-col sm:flex-row items-center justify-center text-center gap-1.5 sm:gap-2 px-2 py-3 sm:py-3.5">
        <RotateCcw
          size={18}
          strokeWidth={1.6}
          className="shrink-0 text-cocoa-900"
          aria-hidden="true"
        />
        <Link
          href="/returns"
          className="underline underline-offset-2 hover:text-blush-700 leading-snug focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
        >
          {siteConfig.returns.windowDays}-day easy returns
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center text-center gap-1.5 sm:gap-2 px-2 py-3 sm:py-3.5">
        <ShieldCheck
          size={18}
          strokeWidth={1.6}
          className="shrink-0 text-cocoa-900"
          aria-hidden="true"
        />
        <span className="leading-snug">Secure payment</span>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-center text-center gap-1.5 sm:gap-2 px-2 py-3 sm:py-3.5">
        <Truck
          size={18}
          strokeWidth={1.6}
          className="shrink-0 text-cocoa-900"
          aria-hidden="true"
        />
        <span className="leading-snug">Free shipping on prepaid orders</span>
      </div>
    </div>
  );
}
