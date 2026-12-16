import type { Metadata } from "next";
import { SizeFinderClient } from "@/components/size-finder/SizeFinderClient";
import { sizeFinderPageContent } from "@/content/pages/size-finder";

export const metadata: Metadata = {
  title: sizeFinderPageContent.metaTitle,
  description: sizeFinderPageContent.metaDescription,
};

export default function SizeFinderPage() {
  return <SizeFinderClient />;
}
