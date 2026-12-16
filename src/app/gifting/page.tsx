import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { giftingPageContent } from "@/content/pages/gifting";

export const metadata: Metadata = {
  title: giftingPageContent.metaTitle,
};

export default function GiftingPage() {
  return (
    <ComingSoon
      title={giftingPageContent.title}
      eyebrow={giftingPageContent.eyebrow}
    />
  );
}
