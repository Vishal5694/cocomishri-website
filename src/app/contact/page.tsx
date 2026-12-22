import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { FindUs } from "@/components/contact/FindUs";
import { HelpBento } from "@/components/contact/HelpBento";
import { LiveHoursHero } from "@/components/contact/LiveHoursHero";
import { MessageSection } from "@/components/contact/MessageSection";
import { contactPageContent } from "@/content/pages/contact";

export const metadata: Metadata = {
  title: contactPageContent.metaTitle,
  description: contactPageContent.metaDescription,
};

function readIndiaMapSvg(): string {
  const candidates = [
    path.join(process.cwd(), "public/brand/maps/india-dots.svg"),
    path.join(process.cwd(), "public/brand/maps/india-dots"),
  ];
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      return fs.readFileSync(filePath, "utf8");
    }
  }
  return "";
}

export default function ContactPage() {
  const indiaMapSvg = readIndiaMapSvg();

  return (
    <>
      <LiveHoursHero />
      <HelpBento />
      <MessageSection />
      <FindUs indiaMapSvg={indiaMapSvg} />
    </>
  );
}
