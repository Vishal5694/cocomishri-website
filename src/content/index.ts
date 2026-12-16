// Content files hold only words, photos ({ src, alt, focus?, zoom? }), links and lists.
// Sizes, colours, layout, animation stay in components/config. Sample items stay marked SAMPLE.

import { ourStoryContent } from "@/content/our-story";

const CONTENT_REGISTRY = {
  ourStory: ourStoryContent,
} as const;

export type ContentKey = keyof typeof CONTENT_REGISTRY;

export function getContent<K extends ContentKey>(
  key: K
): (typeof CONTENT_REGISTRY)[K] {
  return CONTENT_REGISTRY[key];
}
