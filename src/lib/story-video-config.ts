import { getContent } from "@/content";

const storyVideoContent = getContent("home").storyVideo;

export const STORY_VIDEO_CONFIG = Object.freeze({
  label: storyVideoContent.label,
  title: storyVideoContent.title,
  body: storyVideoContent.body,
  quote: storyVideoContent.quote,
  quoteBy: storyVideoContent.quoteBy,
  linkText: storyVideoContent.linkText,
  href: storyVideoContent.href,
  videoSrc: storyVideoContent.videoSrc,
  videoSrcWebm: storyVideoContent.videoSrcWebm,
  posterKey: storyVideoContent.posterKey,
  phonePosterKey: storyVideoContent.phonePosterKey,
  blurPx: 6,
  overlayStrength: 45,
  videoSide: "left",
  sectionHeightVh: 100,
  kenBurnsOn: true,
  animationOn: true,
} as const);
// LOCKED by owner on 2026-11-30. Do not change without written approval.
