import { siteConfig } from "@/lib/site-config";
import type { ImageKey } from "@/lib/images";

// Customer photos show children — written parent permission first.

export interface CommunityPhotoSlot {
  readonly imageKey: ImageKey;
  /** Describe the outfit/moment when real photos are added; never a child's name. */
  readonly alt: string;
  /** Optional caption for the polaroid strip; empty = no caption. */
  readonly caption: string;
}

// LOCKED by owner on 2026-12-02. Do not change without written approval.
export const COMMUNITY_CONFIG = Object.freeze({
  heading: "Little ones, big family",
  primaryLink: Object.freeze({
    text: "JOIN THE COMMUNITY",
    href: siteConfig.social.whatsappCommunity,
  }),
  primaryNote: "Our WhatsApp community for parents",
  photos: Object.freeze([
    Object.freeze({ imageKey: "community-1", alt: "", caption: "" }),
    Object.freeze({ imageKey: "community-2", alt: "", caption: "" }),
    Object.freeze({ imageKey: "community-3", alt: "", caption: "" }),
    Object.freeze({ imageKey: "community-4", alt: "", caption: "" }),
    Object.freeze({ imageKey: "community-5", alt: "", caption: "" }),
    Object.freeze({ imageKey: "community-6", alt: "", caption: "" }),
  ] satisfies readonly CommunityPhotoSlot[]),
} as const);
