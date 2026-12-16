import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { contactPageContent } from "@/content/pages/contact";

export const metadata: Metadata = {
  title: contactPageContent.metaTitle,
};

export default function ContactPage() {
  return (
    <ComingSoon
      title={contactPageContent.title}
      eyebrow={contactPageContent.eyebrow}
    />
  );
}
