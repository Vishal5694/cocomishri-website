import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { privacyPageContent } from "@/content/pages/privacy";

export const metadata: Metadata = {
  title: privacyPageContent.metaTitle,
};

export default function PrivacyPage() {
  return (
    <ComingSoon
      title={privacyPageContent.title}
      eyebrow={privacyPageContent.eyebrow}
    />
  );
}
