import { COLLABS, COLLAB_TEXT } from "@/lib/story/collaborations";
import { COLLAB_PARAGRAPHS_SAMPLE } from "@/lib/story/samples";
import {
  HERO_BLUR_DATA_URL,
  resolveStoryImage,
  type StoryImageKey,
} from "@/lib/story/story-images";

export { HERO_BLUR_DATA_URL, resolveStoryImage, type StoryImageKey };

export const ourStoryContent = {
  metadata: {
    title: "Our story",
    description:
      "Cocomishri is named after our daughter, our little Mishri. Soft, comfortable kidswear made under our own watch, at prices that are fair for families.",
  },

  hero: {
    imageKey: "hero" as StoryImageKey,
    estd: "Estd. 2026",
    title: "Where little dreams wear love",
    scrollLabel: "Our story",
    scrollHref: "#intro",
    scrollAriaLabel: "Scroll to our story",
  },

  intro: {
    id: "intro",
    headingLines: [
      "What does modern",
      "Indian kidswear",
      "look like?",
    ] as const,
    paragraph:
      "Somewhere between heavy festive outfits and plain everyday basics, we found a quieter space: simple shapes, gentle colours and little Indian touches, made for how children really live today. We're not just dressing little ones. We're shaping a modern Indian way to grow up in comfort.",
  },

  mosaic: {
    ariaLabel: "Story moments",
  },

  mishri: {
    id: "our-little-mishri",
    headingLines: ["Small crystals,", "big blessings"] as const,
    paragraph:
      "A pinch of mishri is never just sugar. In Indian homes, it carries a wish, a blessing, a little love passed from one hand to another, at temples, naming ceremonies and every happy moment in between. We believe the clothes children grow up in should feel the same way: small things, made with care, that quietly hold a lot of love and stay close through every milestone.",
  },

  founders: {
    id: "it-all-began-with-her",
    imageKey: "founders" as StoryImageKey,
    polaroidCaption: "where it all began",
    headingLines: ["Made by parents,", "for little ones."] as const,
    paragraphs: [
      "We're a family-run label that believes the clothes children grow up in matter as much as the moments they grow up in. Every piece we make is one we'd happily put on our own child.",
      "We blend the warmth of Indian traditions with simple, modern design: gentle colours, soft fabrics and easy shapes, for everyday play and for the big days, from naming ceremonies to first birthdays.",
      "And we make it all under our own watch. We check the fabric, the stitching and the finish, so every piece reaches you with the same care as the very first one.",
    ],
  },

  moments: {
    ariaLabel: "Moments we dress for",
    items: [
      "Naming ceremony",
      "First birthday",
      "Festive days",
      "Everyday play",
      "Nap time",
      "Family weddings",
    ],
  },

  philosophy: {
    id: "made-under-our-watch",
    statement:
      "No glitter, no fuss. Just softness, and it'll always be that way.",
    design: {
      headingLines: ["Our design", "philosophy"] as const,
      paragraphs: [
        "Our aim has always been simple: clothes that feel as good as they look, for little ones who never sit still.",
        "We believe in soft fabrics, easy shapes and gentle colours. Every piece is designed for how children really move: crawling, napping, wriggling and exploring.",
        "We love the small details too, a neat seam, a soft finish, a little Indian touch, because the little things are what children and parents remember.",
        "And every piece is made under our own watch. Before anything reaches you, we ask one question: would we put this on our Mishri?",
      ],
      linkText: "Meet the family",
      linkHref: "/our-story/family",
      imageKeys: ["watch-1", "watch-2", "watch-3", "watch-4"] as [
        StoryImageKey,
        StoryImageKey,
        StoryImageKey,
        StoryImageKey,
      ],
    },
    mindfulness: {
      id: "softness-you-can-feel",
      headingLines: ["Mindfulness", "at Cocomishri"] as const,
      boldLine: "What does it mean to dress little ones mindfully?",
      paragraphs: [
        "A baby can't tell you when something itches. So we always start with the fabric: smooth, breathable and gentle on delicate skin.",
        "We make every piece under our own watch, so the quality stays the same, piece after piece.",
        "We keep our prices honest and fair for families, because good clothes for children shouldn't be a luxury.",
        "Small steps, but they matter to us. For tips on caring for every piece,",
      ],
      linkText: "Fabric & care",
      linkHref: "/fabric-care",
      imageKeys: ["soft-1", "soft-2", "soft-3", "soft-4"] as [
        StoryImageKey,
        StoryImageKey,
        StoryImageKey,
        StoryImageKey,
      ],
    },
  },

  culture: {
    line: "Ours is a family where careful stitches and little feet share the same table.",
  },

  workBand: {
    href: "/our-story/work-with-us",
    ariaLabel: "Work with us",
    label: "Work with us",
    imageKey: "work-band" as StoryImageKey,
  },

  workshop: {
    id: "our-workshop",
    paragraphs: [
      "Every Cocomishri piece is made in our own workshop in Faridabad, inside a family home filled with natural light. It's where patterns are drawn, fabric is cut and every seam is stitched and checked.",
      "Right now, we're a small team of six: the four of us, our master ji and our tailor, working side by side on every piece.",
      "And every afternoon, work pauses for a tea break, chai in hand and fabric swatches still on the table.",
    ],
    linkText: "Meet the family",
    linkHref: "/our-story/family",
    imageKeys: ["work-1", "work-2", "work-3"] as [
      StoryImageKey,
      StoryImageKey,
      StoryImageKey,
    ],
  },

  collaborations: {
    sampleTag: "Sample",
    imageKey: "collab-photo" as StoryImageKey,
    linkText: "Know more",
    // SAMPLE — shown when COLLABS is empty and NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true"
    sampleParagraphs: COLLAB_PARAGRAPHS_SAMPLE,
    items: COLLABS,
    text: COLLAB_TEXT,
  },
};

export type OurStoryContent = typeof ourStoryContent;
