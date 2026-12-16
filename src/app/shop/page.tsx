import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { shopPageContent } from "@/content/pages/shop";

export const metadata: Metadata = {
  title: shopPageContent.metaTitle,
};

export default function ShopPage() {
  return (
    <ComingSoon
      title={shopPageContent.title}
      eyebrow={shopPageContent.eyebrow}
    />
  );
}
