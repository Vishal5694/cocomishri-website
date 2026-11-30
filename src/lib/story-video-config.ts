import type { ImageKey } from "@/lib/images";

// Video file guidance: MP4 H.264 + WebM, 1080x1350 or 1920x1080, 8-15s, no audio, <= 4 MB;
// put in public/videos/ and use asset('/videos/story.mp4').

export type StoryVideoSide = "left" | "right";

export interface StoryVideoConfig {
  label: string;
  title: string;
  body: string;
  quote: string;
  quoteBy: string;
  linkText: string;
  href: string;
  videoSrc: string;
  videoSrcWebm: string;
  posterKey: ImageKey;
  phonePosterKey: ImageKey;
  blurPx: number;
  overlayStrength: number;
  videoSide: StoryVideoSide;
  sectionHeightVh: number;
  kenBurnsOn: boolean;
  animationOn: boolean;
}

export const DEFAULT_STORY_VIDEO_CONFIG: StoryVideoConfig = {
  label: "Our story",
  title: "It all began with her",
  body: "When our daughter Adira came into our lives, we wanted one simple thing for her naming ceremony: an outfit as soft and pure as she was. What we found was shimmery, stiff and scratchy. So we set out to make it ourselves.",
  quote: "Would we put this on our Mishri?",
  quoteBy: "— Mishri's parents",
  linkText: "Read our story",
  href: "/our-story",
  videoSrc: "/videos/story.mp4",
  videoSrcWebm: "/videos/story.webm",
  posterKey: "story-video-poster",
  phonePosterKey: "story-video-poster-phone",
  blurPx: 18,
  overlayStrength: 45,
  videoSide: "left",
  sectionHeightVh: 100,
  kenBurnsOn: true,
  animationOn: true,
};

function clampInt(
  val: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  if (typeof val !== "number" || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function clampText(val: unknown, fallback: string, maxLen: number): string {
  if (typeof val !== "string") return fallback;
  return val.slice(0, maxLen);
}

function pickChoice<T extends string>(
  val: unknown,
  allowed: readonly T[],
  fallback: T
): T {
  return typeof val === "string" && (allowed as readonly string[]).includes(val)
    ? (val as T)
    : fallback;
}

function pickBool(val: unknown, fallback: boolean): boolean {
  return typeof val === "boolean" ? val : fallback;
}

const ALLOWED_POSTER_KEYS: readonly ImageKey[] = [
  "story-video-poster",
  "story-video-poster-phone",
  "story-hero",
  "story",
  "dept-baby-toddler",
  "hero-baby-toddler",
  "occasion-naming-ceremony",
];

const ALLOWED_HREFS = [
  "/our-story",
  "/shop",
  "/collections/baby-toddler",
  "/collections/naming-ceremony",
  "/fabric-care",
  "/gifting",
] as const;

export function validateStoryVideoConfig(raw: unknown): StoryVideoConfig {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return DEFAULT_STORY_VIDEO_CONFIG;
  }
  const obj = raw as Record<string, unknown>;
  const def = DEFAULT_STORY_VIDEO_CONFIG;

  return {
    label: clampText(obj.label, def.label, 30),
    title: clampText(obj.title, def.title, 60),
    body: clampText(obj.body, def.body, 400),
    quote: clampText(obj.quote, def.quote, 80),
    quoteBy: clampText(obj.quoteBy, def.quoteBy, 40),
    linkText: clampText(obj.linkText, def.linkText, 30),
    href: pickChoice(obj.href, ALLOWED_HREFS, def.href as (typeof ALLOWED_HREFS)[number]),
    videoSrc: clampText(obj.videoSrc, def.videoSrc, 240),
    videoSrcWebm: clampText(obj.videoSrcWebm, def.videoSrcWebm, 240),
    posterKey: pickChoice(obj.posterKey, ALLOWED_POSTER_KEYS, def.posterKey),
    phonePosterKey: pickChoice(
      obj.phonePosterKey,
      ALLOWED_POSTER_KEYS,
      def.phonePosterKey
    ),
    blurPx: clampInt(obj.blurPx, 0, 30, def.blurPx),
    overlayStrength: clampInt(obj.overlayStrength, 20, 70, def.overlayStrength),
    videoSide: pickChoice(
      obj.videoSide,
      ["left", "right"] as const,
      def.videoSide
    ),
    sectionHeightVh: clampInt(obj.sectionHeightVh, 70, 100, def.sectionHeightVh),
    kenBurnsOn: pickBool(obj.kenBurnsOn, def.kenBurnsOn),
    animationOn: pickBool(obj.animationOn, def.animationOn),
  };
}
