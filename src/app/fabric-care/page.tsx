import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { fabricCarePageContent } from "@/content/pages/fabric-care";

export const metadata: Metadata = {
  title: fabricCarePageContent.metaTitle,
};

export default function FabricCarePage() {
  return (
    <ComingSoon
      title={fabricCarePageContent.title}
      eyebrow={fabricCarePageContent.eyebrow}
    />
  );
}
