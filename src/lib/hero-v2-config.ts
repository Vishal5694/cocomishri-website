import { getContent } from "@/content";
import type { ImageKey } from "./images";

export interface HeroV2SlideSetting {
  readonly id: string;
  readonly enabled: boolean;
  readonly title: string;
  readonly imageKey: ImageKey;
  readonly link1Text: string;
  readonly link1Href: string;
  readonly link2Text: string;
  readonly link2Href: string;
  readonly focusX: number;
  readonly focusY: number;
  readonly previewVideoUrl: string;
}

export interface HeroV2Controls {
  readonly arrows: boolean;
  readonly dots: boolean;
  readonly pause: boolean;
  readonly progress: boolean;
  readonly counter: boolean;
  readonly swipe: boolean;
}

export interface HeroV2Config {
  readonly height: "full" | "85" | "70";
  readonly mediaType: "photo" | "video";
  readonly slides: readonly HeroV2SlideSetting[];
  readonly textPosition: "bottom-centre" | "centre" | "bottom-left" | "left-middle";
  readonly titleSizeDesktop: number;
  readonly titleSizeMobile: number;
  readonly headingText: string;
  readonly headingVisible: boolean;
  readonly linkStyle: "link" | "outline" | "solid";
  readonly autoplay: boolean;
  readonly intervalSec: number;
  readonly transition: "fade" | "slide";
  readonly controls: HeroV2Controls;
  readonly scrimPercent: number;
  readonly placeholderMode: "sample" | "colour";
}

const homeHero = getContent("home").hero;

// LOCKED by owner on 2026-11-28. Do not change without written approval.
export const HERO_CONFIG: Readonly<HeroV2Config> = Object.freeze({
  height: "full",
  mediaType: "video",
  slides: Object.freeze([
    Object.freeze({
      id: homeHero.slides[0].id,
      enabled: true,
      title: homeHero.slides[0].title,
      imageKey: homeHero.slides[0].imageKey,
      link1Text: homeHero.slides[0].link1Text,
      link1Href: homeHero.slides[0].link1Href,
      link2Text: homeHero.slides[0].link2Text,
      link2Href: homeHero.slides[0].link2Href,
      focusX: 50,
      focusY: 40,
      previewVideoUrl: homeHero.slides[0].previewVideoUrl,
    }),
    Object.freeze({
      id: homeHero.slides[1].id,
      enabled: true,
      title: homeHero.slides[1].title,
      imageKey: homeHero.slides[1].imageKey,
      link1Text: homeHero.slides[1].link1Text,
      link1Href: homeHero.slides[1].link1Href,
      link2Text: homeHero.slides[1].link2Text,
      link2Href: homeHero.slides[1].link2Href,
      focusX: 40,
      focusY: 35,
      previewVideoUrl: homeHero.slides[1].previewVideoUrl,
    }),
    Object.freeze({
      id: homeHero.slides[2].id,
      enabled: true,
      title: homeHero.slides[2].title,
      imageKey: homeHero.slides[2].imageKey,
      link1Text: homeHero.slides[2].link1Text,
      link1Href: homeHero.slides[2].link1Href,
      link2Text: homeHero.slides[2].link2Text,
      link2Href: homeHero.slides[2].link2Href,
      focusX: 58,
      focusY: 40,
      previewVideoUrl: homeHero.slides[2].previewVideoUrl,
    }),
    Object.freeze({
      id: homeHero.slides[3].id,
      enabled: true,
      title: homeHero.slides[3].title,
      imageKey: homeHero.slides[3].imageKey,
      link1Text: homeHero.slides[3].link1Text,
      link1Href: homeHero.slides[3].link1Href,
      link2Text: homeHero.slides[3].link2Text,
      link2Href: homeHero.slides[3].link2Href,
      focusX: 78,
      focusY: 40,
      previewVideoUrl: homeHero.slides[3].previewVideoUrl,
    }),
  ]),
  textPosition: "bottom-centre",
  titleSizeDesktop: 48,
  titleSizeMobile: 32,
  headingText: homeHero.headingText,
  headingVisible: false,
  linkStyle: "link",
  autoplay: true,
  intervalSec: 5,
  transition: "fade",
  controls: Object.freeze({
    arrows: true,
    dots: true,
    pause: false,
    progress: false,
    counter: false,
    swipe: true,
  }),
  scrimPercent: 60,
  placeholderMode: "sample",
});
