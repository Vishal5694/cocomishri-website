import { siteConfig } from "@/lib/site-config";
import type { ImageKey } from "@/lib/images";

// Customer photos show children: add only with the parent's written permission.

export interface CommunityPhotoSlot {
  imageKey: ImageKey;
  /** Describe the outfit/moment when real photos are added; never a child's name. */
  alt: string;
  /** Optional external link; empty means static photo (no link). */
  href: string;
  focusX: number;
  focusY: number;
}

export const COMMUNITY_CONFIG = {
  eyebrow: "THE COCOMISHRI FAMILY",
  heading: "Little ones, big family",
  body: "Share little moments, swap tips and hear about new collections first, with parents just like you.",
  button: {
    text: "JOIN THE COMMUNITY",
    href: siteConfig.social.whatsappCommunity,
  },
  photos: [
    { imageKey: "community-1", alt: "", href: "", focusX: 50, focusY: 50 },
    { imageKey: "community-2", alt: "", href: "", focusX: 50, focusY: 50 },
    { imageKey: "community-3", alt: "", href: "", focusX: 50, focusY: 50 },
    { imageKey: "community-4", alt: "", href: "", focusX: 50, focusY: 50 },
    { imageKey: "community-5", alt: "", href: "", focusX: 50, focusY: 50 },
  ] satisfies CommunityPhotoSlot[],
} as const;
