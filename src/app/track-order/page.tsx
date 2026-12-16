import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { trackOrderPageContent } from "@/content/pages/track-order";

export const metadata: Metadata = {
  title: trackOrderPageContent.metaTitle,
};

export default function TrackOrderPage() {
  return (
    <ComingSoon
      title={trackOrderPageContent.title}
      eyebrow={trackOrderPageContent.eyebrow}
    />
  );
}
