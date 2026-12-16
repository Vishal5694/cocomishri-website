import type { Metadata } from "next";
import { SizeFinderClient } from "@/components/size-finder/SizeFinderClient";
import { sizeGuidePageContent } from "@/content/pages/size-guide";

export const metadata: Metadata = {
  title: sizeGuidePageContent.metaTitle,
  description: sizeGuidePageContent.metaDescription,
};

export default function SizeGuidePage() {
  return <SizeFinderClient />;
}
