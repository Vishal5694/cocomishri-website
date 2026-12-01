import type { Metadata } from "next";
import { getImageProps } from "next/image";
import { HeroSliderV2, type HeroSlideData } from "@/components/v2/HeroSliderV2";
import { WorldOfCocomishri } from "@/components/home/WorldOfCocomishri";
import { DepartmentSection } from "@/components/home/DepartmentSection";
import { BABY_TODDLER_CONFIG } from "@/lib/baby-toddler-config";
import { PhotoPair } from "@/components/home/PhotoPair";
import { GIRLS_BOYS_CONFIG } from "@/lib/girls-boys-config";
import { StoryVideo } from "@/components/home/StoryVideo";
import { Clothesline } from "@/components/home/Clothesline";
import { Occasions } from "@/components/home/Occasions";
import { GoodNews } from "@/components/home/GoodNews";
import { GiftUnwrap } from "@/components/home/GiftUnwrap";
import { Community } from "@/components/home/Community";
import { images, type ImageEntry, type ImageKey } from "@/lib/images";

export const metadata: Metadata = {
  title: "Cocomishri — Sweet like Mishri. Soft like a hug.",
  description:
    "Soft, comfortable kidswear for little moments, made under our own watch. Free shipping on all prepaid orders.",
};

function resolveHeroSrc(entry: ImageEntry): string | null {
  const isDev = process.env.NODE_ENV !== "production";
  const showSample =
    isDev || process.env.NEXT_PUBLIC_SHOW_SAMPLE_IMAGES === "true";
  return entry.src || (showSample ? entry.sampleSrc : null);
}

function buildHeroArtProps(
  desktopKey: ImageKey,
  mobileKey: ImageKey,
  priority: boolean
) {
  const desktopEntry = images[desktopKey] as ImageEntry;
  const mobileEntry = images[mobileKey] as ImageEntry;
  const desktopSrc = resolveHeroSrc(desktopEntry);
  const mobileSrc = resolveHeroSrc(mobileEntry);

  if (!desktopSrc || !mobileSrc) {
    return {
      desktopSrcSet: undefined,
      mobileSrcSet: undefined,
      fallbackSrc: undefined,
      alt: desktopEntry.alt,
      desktopPosition: desktopEntry.position,
      mobilePosition: mobileEntry.position,
      shot: desktopEntry.shot,
    };
  }

  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({
    src: desktopSrc,
    alt: desktopEntry.alt,
    fill: true,
    priority,
    sizes: "100vw",
  });

  const {
    props: { srcSet: mobileSrcSet, src: fallbackSrc },
  } = getImageProps({
    src: mobileSrc,
    alt: mobileEntry.alt,
    fill: true,
    priority,
    sizes: "100vw",
  });

  return {
    desktopSrcSet,
    mobileSrcSet,
    fallbackSrc,
    alt: desktopEntry.alt,
    desktopPosition: desktopEntry.position,
    mobilePosition: mobileEntry.position,
    shot: desktopEntry.shot,
  };
}

export default function HomePage() {
  const heroSlides: HeroSlideData[] = [
    {
      id: "slide-1",
      title: "Sweet like Mishri. Soft like a hug.",
      isPrimaryHeading: true,
      links: [
        { label: "SHOP NEW IN", href: "/collections/baby-new-in" },
        { label: "OUR STORY", href: "/our-story" },
      ],
      ...buildHeroArtProps("hero-desktop", "hero-mobile", true),
    },
    {
      id: "slide-2",
      title: "Made for little moments. Loved for a lifetime.",
      links: [
        { label: "SHOP NAMING CEREMONY", href: "/collections/naming-ceremony" },
      ],
      ...buildHeroArtProps("v2-slide-2", "occasion-naming-ceremony", false),
    },
    {
      id: "slide-3",
      title: "Where little dreams wear love",
      links: [{ label: "SHOP FESTIVE", href: "/collections/festive" }],
      ...buildHeroArtProps("v2-slide-3", "occasion-festive", false),
    },
  ];

  return (
    <div className="flex flex-col w-full overflow-x-hidden">
      {/* 2.1 Hero (shared v2 hero component, exactly ONE sr-only h1) */}
      <HeroSliderV2
        slides={heroSlides}
        headingText="Sweet like Mishri. Soft like a hug."
        useCustomizerConfig
      />

      {/* 2.1b The World of Cocomishri */}
      <WorldOfCocomishri />

      {/* 2.1c Baby + Toddler Department Feature */}
      <DepartmentSection defaultConfig={BABY_TODDLER_CONFIG} />

      {/* 2.1d Girls + Boys Photo Pair */}
      <PhotoPair defaultConfig={GIRLS_BOYS_CONFIG} />

      {/* 2.1e Our Story Video */}
      <StoryVideo />

      <Clothesline />

      <Occasions />

      <GoodNews />

      {/* "New in" hidden until real products exist (owner, 2026-12-01). */}

      <GiftUnwrap />

      <Community />
    </div>
  );
}
