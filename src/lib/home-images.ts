// LOCKED by owner on 2026-12-02. Do not change without written approval.
import { getContent } from "@/content";

export interface ImageEntry {
  src: string | null;
  sampleSrc: string | null;
  alt: string;
  shot: string;
  ratio: string;
  position?: string;
}

export const homeImages = getContent("home").images;
