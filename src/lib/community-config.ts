import { getContent } from "@/content";
import type { ImageKey } from "@/lib/images";

// Customer photos show children — written parent permission first.

export interface CommunityPhotoSlot {
  readonly imageKey: ImageKey;
  /** Describe the outfit/moment when real photos are added; never a child's name. */
  readonly alt: string;
  /** Optional caption for the polaroid strip; empty = no caption. */
  readonly caption: string;
}

const communityContent = getContent("home").community;

// LOCKED by owner on 2026-12-02. Do not change without written approval.
export const COMMUNITY_CONFIG = Object.freeze({
  heading: communityContent.heading,
  primaryLink: Object.freeze({
    text: communityContent.primaryLink.text,
    href: communityContent.primaryLink.href,
  }),
  primaryNote: communityContent.primaryNote,
  photos: Object.freeze(
    communityContent.photos.map((p) => Object.freeze({ ...p }))
  ) as readonly CommunityPhotoSlot[],
} as const);
