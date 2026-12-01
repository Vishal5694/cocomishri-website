import { siteConfig } from "@/lib/site-config";
import type { ImageKey } from "@/lib/images";

// Customer photos show children — written parent permission first.

export interface CommunityPhotoSlot {
  imageKey: ImageKey;
  /** Describe the outfit/moment when real photos are added; never a child's name. */
  alt: string;
  /** Optional caption for the polaroid strip; empty = no caption. */
  caption: string;
}

export const COMMUNITY_CONFIG = {
  heading: "Little ones, big family",
  primaryLink: {
    text: "JOIN THE COMMUNITY",
    href: siteConfig.social.whatsappCommunity,
  },
  primaryNote: "Our WhatsApp community for parents",
  photos: [
    { imageKey: "community-1", alt: "", caption: "" },
    { imageKey: "community-2", alt: "", caption: "" },
    { imageKey: "community-3", alt: "", caption: "" },
    { imageKey: "community-4", alt: "", caption: "" },
    { imageKey: "community-5", alt: "", caption: "" },
    { imageKey: "community-6", alt: "", caption: "" },
  ] satisfies CommunityPhotoSlot[],
} as const;
