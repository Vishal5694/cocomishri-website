import type { Metadata } from "next";
import { HelpBento } from "@/components/contact/HelpBento";
import { LiveHoursHero } from "@/components/contact/LiveHoursHero";
import { MessageSection } from "@/components/contact/MessageSection";
import { contactPageContent } from "@/content/pages/contact";

export const metadata: Metadata = {
  title: contactPageContent.metaTitle,
  description: contactPageContent.metaDescription,
};

export default function ContactPage() {
  return (
    <>
      <LiveHoursHero />
      <HelpBento />
      <MessageSection />
    </>
  );
}
