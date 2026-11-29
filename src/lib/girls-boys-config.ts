import type { PhotoPairConfig } from "@/components/home/PhotoPair";

// LOCKED by owner on 2026-11-29. Do not change without written approval.
export const GIRLS_BOYS_CONFIG = Object.freeze({
  id: "girls-boys",
  srTitle: "Shop girls and boys",
  background: "sage-100",
  textPosition: "over",
  tile1LinkText: "Shop now",
  tile1AriaLabel: "Shop girls",
  tile1Label: "Girls",
  tile1Title: "Made to feel as good as they look",
  tile1Line:
    "Soft, comfortable pieces for twirling, playing and every little celebration.",
  tile1Href: "/collections/girls",
  tile1ImageKey: "pair-girls",
  tile1PhoneImageKey: "pair-girls-phone",
  tile1FocusX: 40,
  tile1FocusY: 50,
  tile2LinkText: "Shop now",
  tile2AriaLabel: "Shop boys",
  tile2Label: "Boys",
  tile2Title: "Made for little adventures",
  tile2Line:
    "Breathable, easy-moving clothes for running, climbing and exploring all day.",
  tile2Href: "/collections/boys",
  tile2ImageKey: "pair-boys",
  tile2PhoneImageKey: "pair-boys-phone",
  tile2FocusX: 50,
  tile2FocusY: 55,
  gradientStrength: 90,
  cornerRadius: 24,
  phoneLayout: "side-by-side",
  gap: 40,
  animationOn: true,
}) as PhotoPairConfig;
