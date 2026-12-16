import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { termsPageContent } from "@/content/pages/terms";

export const metadata: Metadata = {
  title: termsPageContent.metaTitle,
};

export default function TermsPage() {
  return (
    <ComingSoon
      title={termsPageContent.title}
      eyebrow={termsPageContent.eyebrow}
    />
  );
}
