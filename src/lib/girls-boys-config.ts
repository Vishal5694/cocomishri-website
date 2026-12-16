import { getContent } from "@/content";
import type { PhotoPairConfig } from "@/components/home/PhotoPair";

const girlsBoysContent = getContent("home").girlsBoys;

// LOCKED by owner, updated 2026-11-30. Do not change without written approval.
export const GIRLS_BOYS_CONFIG = Object.freeze({
  id: girlsBoysContent.id,
  srTitle: girlsBoysContent.srTitle,
  background: "sage-100",
  textPosition: "over",
  tile1LinkText: girlsBoysContent.tile1.linkText,
  tile1AriaLabel: girlsBoysContent.tile1.ariaLabel,
  tile1Label: girlsBoysContent.tile1.label,
  tile1Title: girlsBoysContent.tile1.title,
  tile1Line: girlsBoysContent.tile1.line,
  tile1Href: girlsBoysContent.tile1.href,
  tile1ImageKey: girlsBoysContent.tile1.imageKey,
  tile1PhoneImageKey: girlsBoysContent.tile1.phoneImageKey,
  tile1FocusX: 40,
  tile1FocusY: 50,
  tile2LinkText: girlsBoysContent.tile2.linkText,
  tile2AriaLabel: girlsBoysContent.tile2.ariaLabel,
  tile2Label: girlsBoysContent.tile2.label,
  tile2Title: girlsBoysContent.tile2.title,
  tile2Line: girlsBoysContent.tile2.line,
  tile2Href: girlsBoysContent.tile2.href,
  tile2ImageKey: girlsBoysContent.tile2.imageKey,
  tile2PhoneImageKey: girlsBoysContent.tile2.phoneImageKey,
  tile2FocusX: 50,
  tile2FocusY: 55,
  gradientStrength: 90,
  cornerRadius: 24,
  cornerStyle: "arch",
  phoneLayout: "side-by-side",
  gap: 40,
  stampOn: true,
  stampText: girlsBoysContent.stampText,
  bigWordsOn: true,
  bigWordsOpacity: 0.35,
  bigWordsColorGirls: "blush-700",
  bigWordsColorBoys: "caramel-700",
  animationOn: true,
}) as PhotoPairConfig;
