import * as React from "react";
import { Container } from "@/components/layout/Container";
import { MoreFromStory } from "./MoreFromStory";

interface StoryPageShellProps {
  title: string;
  intro?: string;
  currentHref: string;
  children: React.ReactNode;
}

export function StoryPageShell({
  title,
  intro,
  currentHref,
  children,
}: StoryPageShellProps) {
  return (
    <section className="w-full bg-cream-50 py-12 lg:py-16">
      <Container>
        <header className="max-w-[640px] space-y-3">
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-caramel-700">
            OUR STORY
          </p>
          <h1 className="font-heading text-[34px] lg:text-[46px] leading-[1.15] font-medium text-cocoa-900">
            {title}
          </h1>
          {intro ? (
            <p className="text-base lg:text-[17px] leading-relaxed text-cocoa-700">
              {intro}
            </p>
          ) : null}
        </header>

        <div className="mt-10">{children}</div>

        <MoreFromStory excludeHref={currentHref} />
      </Container>
    </section>
  );
}
