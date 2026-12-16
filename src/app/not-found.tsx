import type { Metadata } from "next";
import { Button } from "@/components/ui";
import { notFoundPageContent } from "@/content/pages/not-found";

export const metadata: Metadata = {
  title: notFoundPageContent.metaTitle,
};

export default function NotFound() {
  return (
    <section className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-center bg-cream-50">
      <span className="eyebrow mb-3">{notFoundPageContent.eyebrow}</span>
      <h1 className="mb-4">{notFoundPageContent.title}</h1>
      <p className="mb-8 text-cocoa-700 max-w-md">
        {notFoundPageContent.subtitle}
      </p>
      <Button variant="secondary" size="md" href={notFoundPageContent.ctaHref}>
        {notFoundPageContent.ctaLabel}
      </Button>
    </section>
  );
}
