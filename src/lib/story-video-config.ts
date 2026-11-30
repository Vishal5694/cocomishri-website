import { asset } from "@/lib/asset";

export const STORY_VIDEO_CONFIG = Object.freeze({
  label: "Our story",
  title: "It all began with her",
  body: "When our daughter Adira came into our lives, we wanted one simple thing for her naming ceremony: an outfit as soft and pure as she was. What we found was shimmery, stiff and scratchy. So we set out to make it ourselves.",
  quote: "Would we put this on our Mishri?",
  quoteBy: "— Mishri's parents",
  linkText: "Read our story",
  href: "/our-story",
  videoSrc: asset("/videos/story.mp4"),
  videoSrcWebm: asset("/videos/story.webm"),
  posterKey: "story-video-poster",
  phonePosterKey: "story-video-poster-phone",
  blurPx: 6,
  overlayStrength: 45,
  videoSide: "left",
  sectionHeightVh: 100,
  kenBurnsOn: true,
  animationOn: true,
} as const);
// LOCKED by owner on 2026-11-30. Do not change without written approval.
