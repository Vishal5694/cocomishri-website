import type { Metadata } from "next";
import { SizeFinderClient } from "@/components/size-finder/SizeFinderClient";

export const metadata: Metadata = {
  title: "Size Finder | Cocomishri",
  description:
    "Answer a few questions and we'll suggest the right size for your little one.",
};

export default function SizeFinderPage() {
  return <SizeFinderClient />;
}
