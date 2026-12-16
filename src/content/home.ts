import { asset } from "@/lib/asset";
import { siteConfig } from "@/lib/site-config";

const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

export interface HomeImageEntry {
  readonly src: string | null;
  readonly sampleSrc: string | null;
  readonly alt: string;
  readonly shot: string;
  readonly ratio: string;
  readonly position?: string;
}

export const homeContent = {
  images: {
    "hero-desktop": {
      src: null,
      sampleSrc: u("1765010608917-23001bd2415c"),
      alt: "A mother holding her baby",
      shot: "Baby/toddler, natural light, cream backdrop, subject right",
      ratio: "16/9",
      position: "center 30%",
    },
    "hero-mobile": {
      src: null,
      sampleSrc: u("1560707857-b897819e06fb"),
      alt: "Baby in a Cocomishri outfit",
      shot: "Same scene, portrait, subject in upper half",
      ratio: "4/5",
      position: "center 25%",
    },
    "hero-sweet": {
      src: "/images/home/hero/hero-sweet.webp",
      sampleSrc: u("1600377202759-e783ff47dff7"),
      alt: "A mother cuddling her newborn wrapped in a teddy-print swaddle",
      shot: "Mother cuddling swaddled newborn",
      ratio: "16/9",
    },
    "hero-moments": {
      src: "/images/home/hero/hero-moments.webp",
      sampleSrc: u("1515563562861-4d2514edb3e3"),
      alt: "A newborn in a printed sleepsuit and bonnet yawning on a green blanket",
      shot: "Newborn yawning in printed sleepsuit",
      ratio: "16/9",
    },
    "hero-dreams": {
      src: "/images/home/hero/hero-dreams.webp",
      sampleSrc: u("1595762336539-66770550bcad"),
      alt: "A baby sleeping cheek to cheek with their mother on a cream blanket",
      shot: "Baby sleeping next to mother",
      ratio: "16/9",
    },
    "hero-thread": {
      src: "/images/home/hero/hero-thread.webp",
      sampleSrc: u("1773243086631-962baefccd8a"),
      alt: "A smiling baby in an orange cap and floral top on a cream knit blanket",
      shot: "Smiling baby in orange cap",
      ratio: "16/9",
    },
    "world-fabric": {
      src: "",
      sampleSrc: u("1734216736145-7cd4b41e6f77") + "?monochrome=EFCFC2&bri=14",
      alt: "",
      shot: "Smooth blush fabric with large soft folds",
      ratio: "16/9",
    },
    "dept-baby-toddler": {
      src: "",
      sampleSrc: u("1661600500531-aa1e8bd7cc11"),
      alt: "A toddler resting cosily under a soft blanket at home",
      shot: "Toddler resting cosily under a soft blanket at home",
      ratio: "4/5",
    },
    "dept-baby-toddler-phone": {
      src: "",
      sampleSrc: u("1661600500531-aa1e8bd7cc11"),
      alt: "A toddler resting cosily under a soft blanket at home",
      shot: "Toddler resting cosily under a soft blanket at home (tall phone crop)",
      ratio: "4/5",
    },
    "pair-girls": {
      src: "",
      sampleSrc: u("1663050006423-4cb1dc19ff7f"),
      alt: "A toddler girl in a pink tulle dress by a lake",
      shot: "Toddler girl in pink tulle dress by a lake",
      ratio: "4/5",
    },
    "pair-boys": {
      src: "",
      sampleSrc: u("1515215676803-119c88d493cf"),
      alt: "A toddler boy running through tall golden grass",
      shot: "Toddler boy running through tall golden grass",
      ratio: "4/5",
    },
    "pair-girls-phone": {
      src: "",
      sampleSrc: u("1663050006423-4cb1dc19ff7f"),
      alt: "A toddler girl in a pink tulle dress by a lake",
      shot: "Toddler girl in pink tulle dress by a lake (phone)",
      ratio: "4/5",
    },
    "pair-boys-phone": {
      src: "",
      sampleSrc: u("1515215676803-119c88d493cf"),
      alt: "A toddler boy running through tall golden grass",
      shot: "Toddler boy running through tall golden grass (phone)",
      ratio: "4/5",
    },
    "story-video-poster": {
      src: "/images/home/story-poster.jpg",
      sampleSrc: u("1641867943064-51eb03c560b8"),
      alt: "",
      shot: "Mother smiling at her baby (story video poster)",
      ratio: "3/4",
    },
    "story-video-poster-phone": {
      src: "/images/home/story-poster.jpg",
      sampleSrc: u("1641867943064-51eb03c560b8"),
      alt: "",
      shot: "Mother smiling at her baby (phone story video poster)",
      ratio: "4/5",
    },
    "occasion-naming-ceremony": {
      src: null,
      sampleSrc: u("1604917621956-10dfa7cce2e7"),
      alt: "Naming ceremony outfit",
      shot: "Baby in ceremony outfit in a parent's arms",
      ratio: "3/4",
      position: "50% 40%",
    },
    "occasion-first-birthday": {
      src: null,
      sampleSrc: u("1757693075207-32944391b4de"),
      alt: "First birthday outfit",
      shot: "One-year-old in a celebration outfit",
      ratio: "3/4",
      position: "50% 40%",
    },
    "occasion-festive": {
      src: null,
      sampleSrc: u("1597294150753-b6e790b68d1c"),
      alt: "Festive outfit",
      shot: "Child in festive wear, marigolds, warm light",
      ratio: "3/4",
      position: "50% 40%",
    },
    "occasion-everyday-comfort": {
      src: null,
      sampleSrc: u("1610674632272-2d3e9a345453"),
      alt: "Everyday comfort outfit",
      shot: "Child playing at home in everyday wear",
      ratio: "3/4",
      position: "50% 40%",
    },
    "good-news": {
      src: null, // real photo later: "/images/home/good-news.jpg"
      sampleSrc: u("1605276277265-84f97980a425"),
      alt: "Round ladoos in a dark metal bowl on a wooden stand, with soft cloth behind",
      shot: "Mithai / ladoos on wooden stand with soft cloth",
      ratio: "4/5",
      position: "50% 45%",
    },
    "gift-hero": {
      src: null,
      sampleSrc: u("1751450236048-aa1981f7bc2d"),
      alt: "A gift box tied with a soft ribbon",
      shot: "Wrapped gift box hero",
      ratio: "16/9",
    },
    "gift-hero-phone": {
      src: null,
      sampleSrc: u("1751450236048-aa1981f7bc2d"),
      alt: "A gift box tied with a soft ribbon",
      shot: "Wrapped gift box hero (phone)",
      ratio: "4/5",
    },
    // Community section (real files later: /images/home/community-1.webp … community-6.webp)
    "community-1": {
      src: null,
      sampleSrc: u("1578178107900-e8ef3855b9cf"),
      alt: "",
      shot: "Community photo 1 (big mosaic tile)",
      ratio: "3/4",
    },
    "community-2": {
      src: null,
      sampleSrc: u("1662916269397-3c1a71515735"),
      alt: "",
      shot: "Community photo 2",
      ratio: "1/1",
    },
    "community-3": {
      src: null,
      sampleSrc: u("1700751616070-f7ed13448630"),
      alt: "",
      shot: "Community photo 3",
      ratio: "1/1",
    },
    "community-4": {
      src: null,
      sampleSrc: u("1583710457367-47de0ea21fef"),
      alt: "",
      shot: "Community photo 4",
      ratio: "1/1",
    },
    "community-5": {
      src: null,
      sampleSrc: u("1627297713549-4a630282c760"),
      alt: "",
      shot: "Community photo 5",
      ratio: "4/5",
    },
    "community-6": {
      src: null,
      sampleSrc: u("1608365151231-7dbed3034787"),
      alt: "",
      shot: "Community photo 6",
      ratio: "4/5",
    },
  } as const satisfies Record<string, HomeImageEntry>,

  hero: {
    headingText: "Sweet like Mishri. Soft like a hug.",
    slides: [
      {
        id: "slide-1",
        title: "Sweet like Mishri. Soft like a hug.",
        imageKey: "hero-sweet",
        link1Text: "New arrivals",
        link1Href: "/collections/baby-new-in",
        link2Text: "",
        link2Href: "",
        previewVideoUrl: "",
      },
      {
        id: "slide-2",
        title: "Made for little moments. Loved for a lifetime.",
        imageKey: "hero-moments",
        link1Text: "SHOP FIT+",
        link1Href: "/shop",
        link2Text: "",
        link2Href: "",
        previewVideoUrl: "",
      },
      {
        id: "slide-3",
        title: "Where little dreams wear love",
        imageKey: "hero-dreams",
        link1Text: "SHOP COCO CORE",
        link1Href: "/shop",
        link2Text: "",
        link2Href: "",
        previewVideoUrl: "",
      },
      {
        id: "slide-4",
        title: "Love in Every Little Thread.",
        imageKey: "hero-thread",
        link1Text: "Discover the collection",
        link1Href: "/shop",
        link2Text: "",
        link2Href: "",
        previewVideoUrl: "",
      },
    ],
  },

  world: {
    title: "THE WORLD OF",
    logoAlt: "Cocomishri",
    subtitle: "Little Ones. Thoughtfully Dressed.",
    paragraph:
      "At Cocomishri, we believe childhood deserves a little extra thought. Inspired by life's little moments, we create comfortable, timeless clothing with carefully chosen fabrics, considered details, and playful designs. After all, childhood isn't about dressing up. It's about feeling free to explore, play, dream, and grow.",
    highlightWords: "explore, play, dream, grow",
    closing: "Made with care. Created for little adventures.",
  },

  babyToddler: {
    id: "baby-toddler",
    label: "Baby + Toddler",
    ageLabel: "",
    title: "Soft enough for their very first days",
    line: "Smooth, breathable and gentle on delicate skin, so little ones can crawl, nap and explore freely.",
    buttonText: "Shop Baby + Toddler",
    href: "/collections/baby-toddler",
    imageKey: "dept-baby-toddler",
    phoneImageKey: "dept-baby-toddler-phone",
    videoSrc: "",
  },

  girlsBoys: {
    id: "girls-boys",
    srTitle: "Shop girls and boys",
    stampText: "LITTLE ONES ✦ THOUGHTFULLY DRESSED ✦",
    tile1: {
      linkText: "Shop now",
      ariaLabel: "Shop girls",
      label: "Girls",
      title: "Made to feel as good as they look",
      line: "Soft, comfortable pieces for twirling, playing and every little celebration.",
      href: "/collections/girls",
      imageKey: "pair-girls",
      phoneImageKey: "pair-girls-phone",
    },
    tile2: {
      linkText: "Shop now",
      ariaLabel: "Shop boys",
      label: "Boys",
      title: "Made for little adventures",
      line: "Breathable, easy-moving clothes for running, climbing and exploring all day.",
      href: "/collections/boys",
      imageKey: "pair-boys",
      phoneImageKey: "pair-boys-phone",
    },
  },

  storyVideo: {
    label: "Our story",
    title: "It all began with her",
    body: "When our daughter Adira came into our lives, we wanted one simple thing for her naming ceremony: an outfit as soft and pure as she was. What we found was shimmery, stiff and scratchy. So we set out to make it ourselves.",
    quote: "Would we put this on our Mishri?",
    quoteBy: "— Mishri's parents",
    linkText: "Read our story",
    href: "/our-story",
    videoSrc: asset("/videos/story.mp4"),
    videoSrcWebm: asset("/videos/story.webm"),
    posterKey: "story-video-poster",
    phonePosterKey: "story-video-poster-phone",
  },

  clothesline: {
    lineText: "Hung out with love, ready for little adventures.",
    item1Label: "Soft",
    item2Label: "Breathable",
    item3Label: "Gentle on skin",
    item4Label: "Fair price",
  },

  occasions: {
    title: "What's the little occasion?",
    tile1: {
      label: "Naming ceremony",
      href: "/collections/naming-ceremony",
      imageKey: "occasion-naming-ceremony",
    },
    tile2: {
      label: "First birthday",
      href: "/collections/first-birthday",
      imageKey: "occasion-first-birthday",
    },
    tile3: {
      label: "Festive",
      href: "/collections/festive",
      imageKey: "occasion-festive",
    },
    tile4: {
      label: "Everyday comfort",
      href: "/collections/everyday-comfort",
      imageKey: "occasion-everyday-comfort",
    },
  },

  goodNews: {
    imageSrc: asset("/images/home/good-news.webp"),
    imageAlt: "Clear mishri crystals close up, soft and sparkling",
    eyebrow: "Good news travels sweet",
    headingLine1: "“It's a baby!”",
    headingLine2: "Bring the mishri.",
    body: "In India, good news always comes with something sweet. Send a gift that feels just as sweet, and much softer.",
    linkText: "Send a newborn gift",
    linkHref: "/gifting",
  },

  gifting: {
    label: "The gift shop",
    title: "A soft first gift",
    line: "For naming ceremonies, baby showers and first birthdays. Soft, comfortable and made under our own watch.",
    link1Text: "Naming ceremony gifts",
    link1Href: "/collections/gifts-naming-ceremony",
    link2Text: "Baby shower gifts",
    link2Href: "/collections/gifts-baby-shower",
    buttonText: "Shop all gifts",
    buttonHref: "/gifting",
    imageKey: "gift-hero",
    phoneImageKey: "gift-hero-phone",
  },

  community: {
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
    ],
  },
} as const;

export type HomeContent = typeof homeContent;
