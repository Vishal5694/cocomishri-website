import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { shippingPageContent } from "@/content/pages/shipping";

export const metadata: Metadata = {
  title: shippingPageContent.metaTitle,
};

export default function ShippingPage() {
  return (
    <ComingSoon
      title={shippingPageContent.title}
      eyebrow={shippingPageContent.eyebrow}
    />
  );
}
