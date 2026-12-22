import type { Metadata } from "next";
import { Mrs_Saint_Delafield } from "next/font/google";
import { FounderStory } from "@/components/story/FounderStory";
import { FAMILY, FAMILY_PAGE_COPY } from "@/lib/story/family";

const signatureFont = Mrs_Saint_Delafield({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: FAMILY_PAGE_COPY.title,
  description: FAMILY_PAGE_COPY.description,
};

export default function FamilyPage() {
  return (
    <div className="w-full bg-cream-50">
      <h1 className="sr-only">{FAMILY_PAGE_COPY.title}</h1>

      <FounderStory
        members={FAMILY}
        signatureFontClass={signatureFont.className}
      />
    </div>
  );
}
