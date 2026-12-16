import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { faqPageContent } from "@/content/pages/faq";

export const metadata: Metadata = {
  title: faqPageContent.metaTitle,
};

export default function FaqPage() {
  return (
    <ComingSoon
      title={faqPageContent.title}
      eyebrow={faqPageContent.eyebrow}
    />
  );
}
