import { FAMILY } from "./family";
import { PLAYLISTS } from "./lullabies";
import { PRESS } from "./press";
import { CAREERS } from "./careers";
import { STORIES } from "./journal";

export interface StoryNavItem {
  label: string;
  href: string;
  always?: boolean;
  has?: boolean;
}

export const STORY_NAV: readonly StoryNavItem[] = [
  { label: "About us", href: "/our-story", always: true },
  { label: "Meet the family", href: "/our-story/family", has: FAMILY.length > 0 },
  {
    label: "Made under our own watch",
    href: "/our-story#made-under-our-watch",
    always: true,
  },
  { label: "Little stories", href: "/journal", has: STORIES.length > 0 },
  {
    label: "Mishri lullabies",
    href: "/our-story/lullabies",
    has: PLAYLISTS.length > 0,
  },
  { label: "In the press", href: "/our-story/press", has: PRESS.length > 0 },
  {
    label: "Work with us",
    href: "/our-story/work-with-us",
    has: CAREERS.roles.length > 0 || Boolean(CAREERS.intro),
  },
];

export function visibleStoryLinks(): StoryNavItem[] {
  const showPreview = process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true";
  return STORY_NAV.filter((item) =>
    Boolean(item.always || item.has || showPreview)
  );
}
