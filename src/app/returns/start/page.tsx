import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { returnsStartPageContent } from "@/content/pages/returns-start";

export const metadata: Metadata = {
  title: returnsStartPageContent.metaTitle,
};

export default function StartReturnPage() {
  return (
    <ComingSoon
      title={returnsStartPageContent.title}
      eyebrow={returnsStartPageContent.eyebrow}
    />
  );
}
