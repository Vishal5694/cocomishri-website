import type { Metadata } from "next";
import { CustomisationClient } from "@/components/customisation/CustomisationClient";
import { CUSTOMISATION_CONFIG } from "@/lib/customisation-config";

export const metadata: Metadata = {
  title: "Customisation | Cocomishri",
  description: CUSTOMISATION_CONFIG.subtitle,
};

export default function CustomisationPage() {
  return <CustomisationClient />;
}
