import Link from "next/link";
import { STORY_SHELL_COPY, visibleStoryLinks } from "@/lib/story/story-nav";

interface MoreFromStoryProps {
  excludeHref: string;
}

export function MoreFromStory({ excludeHref }: MoreFromStoryProps) {
  const links = visibleStoryLinks().filter((item) => item.href !== excludeHref);
  if (links.length === 0) return null;

  return (
    <nav
      aria-label={STORY_SHELL_COPY.moreHeading}
      className="pt-10 mt-12 border-t border-sand-300 space-y-4"
    >
      <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-caramel-700">
        {STORY_SHELL_COPY.moreHeading}
      </p>
      <div className="flex flex-wrap gap-2.5">
        {links.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="min-h-[44px] px-4 rounded-pill border border-sand-300 bg-white text-sm font-medium text-cocoa-900 inline-flex items-center hover:bg-sand-100 hover:border-cocoa-900 transition-colors focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
