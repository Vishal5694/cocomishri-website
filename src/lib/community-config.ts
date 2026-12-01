import { siteConfig } from "@/lib/site-config";
import type { ImageKey } from "@/lib/images";

// IMPORTANT: customer photos show children — only add a photo after the
// parent's written permission is on file.

export interface CommunityPhotoSlot {
  imageKey: ImageKey;
  /** Describe the outfit/moment when real photos are added; never a child's name. */
  alt: string;
  /** Optional Instagram post URL; falls back to Instagram profile when empty. */
  href: string;
}

export const COMMUNITY_CONFIG = {
  heading: "Little ones, big family",
  primaryLink: {
    text: "JOIN THE COMMUNITY",
    href: siteConfig.social.whatsappCommunity,
  },
  primaryNote: "Our WhatsApp community for parents",
  secondaryLink: {
    text: "FOLLOW US ON INSTAGRAM",
    href: siteConfig.social.instagram.url,
  },
  photos: [
    { imageKey: "community-1", alt: "", href: "" },
    { imageKey: "community-2", alt: "", href: "" },
    { imageKey: "community-3", alt: "", href: "" },
    { imageKey: "community-4", alt: "", href: "" },
    { imageKey: "community-5", alt: "", href: "" },
    { imageKey: "community-6", alt: "", href: "" },
  ] satisfies CommunityPhotoSlot[],
} as const;
