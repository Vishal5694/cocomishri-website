// LOCKED by owner on 2026-12-02. Do not change without written approval.

export interface ImageEntry {
  src: string | null;
  sampleSrc: string | null;
  alt: string;
  shot: string;
  ratio: string;
  position?: string;
}

const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const homeImages = {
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
} as const satisfies Record<string, ImageEntry>;
