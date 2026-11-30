import type { Metadata } from "next";
import { BigWordBanner } from "@/components/trial/BigWordBanner";

export const metadata: Metadata = {
  title: "Trial: Department Banners — Cocomishri",
  robots: {
    index: false,
    follow: false,
  },
};

export default function TrialDepartmentsPage() {
  return (
    <main className="w-full min-h-[60vh] bg-cream-50 px-4 md:px-6 pt-6 pb-16">
      {process.env.NODE_ENV !== "production" && (
        <p className="mx-auto max-w-[1200px] mb-4 font-body text-[12px] text-cocoa-500">
          Trial — not on the live site
        </p>
      )}
      <BigWordBanner />
    </main>
  );
}
