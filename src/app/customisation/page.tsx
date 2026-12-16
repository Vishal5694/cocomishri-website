import type { Metadata } from "next";
import { CustomisationClient } from "@/components/customisation/CustomisationClient";
import { customisationPageContent } from "@/content/pages/customisation";

export const metadata: Metadata = {
  title: customisationPageContent.metaTitle,
  description: customisationPageContent.metaDescription,
};

export default function CustomisationPage() {
  return <CustomisationClient />;
}
