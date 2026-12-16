import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { returnsPageContent } from "@/content/pages/returns";

export const metadata: Metadata = {
  title: returnsPageContent.metaTitle,
};

export default function ReturnsPage() {
  return (
    <ComingSoon
      title={returnsPageContent.title}
      eyebrow={returnsPageContent.eyebrow}
    />
  );
}
