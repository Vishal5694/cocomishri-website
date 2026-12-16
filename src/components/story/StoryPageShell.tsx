import * as React from "react";
import { Container } from "@/components/layout/Container";
import { MoreFromStory } from "./MoreFromStory";
import { STORY_SHELL_COPY } from "@/lib/story/story-nav";

interface StoryPageShellProps {
  title: string;
  intro?: string;
  currentHref: string;
  hideEyebrow?: boolean;
  children: React.ReactNode;
}

export function StoryPageShell({
  title,
  intro,
  currentHref,
  hideEyebrow = false,
  children,
}: StoryPageShellProps) {
  return (
    <section className="w-full bg-cream-50 py-12 lg:py-16">
      <Container>
        <div className="max-w-[640px] space-y-3">
          {!hideEyebrow ? (
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-caramel-700">
              {STORY_SHELL_COPY.eyebrow}
            </p>
          ) : null}
          <h1 className="font-heading text-[34px] lg:text-[46px] leading-[1.15] font-medium text-cocoa-900">
            {title}
          </h1>
          {intro ? (
            <p className="text-base lg:text-[17px] leading-relaxed text-cocoa-700">
              {intro}
            </p>
          ) : null}
        </div>

        <div className="mt-10">{children}</div>

        <MoreFromStory excludeHref={currentHref} />
      </Container>
    </section>
  );
}
