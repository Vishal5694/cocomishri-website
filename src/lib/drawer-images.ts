import { getContent } from "@/content";

export interface DrawerImageEntry {
  src: string;
  sampleSrc: string;
  alt: string;
  ratio: "1/1";
}

export const drawerImages = getContent("siteChrome").drawer.images;

export type DrawerImageKey = keyof typeof drawerImages;
