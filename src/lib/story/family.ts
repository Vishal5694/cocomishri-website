import { asset } from "@/lib/asset";

export type FounderTint =
  | "blush-100"
  | "sage-100"
  | "sand-100"
  | "caramel-100";

export interface FamilyMember {
  name: string;
  role: string;
  birthYear?: string;
  eyeLine?: number;
  quote?: string;
  note: string | readonly string[];
  photo?: string;
  secondPhoto?: string;
  tint?: FounderTint;
  group: "founders" | "team";
}

export const FAMILY: FamilyMember[] = [
  {
    name: "Vishal Dhiman",
    role: "Coco-founder",
    birthYear: "1994",
    eyeLine: 0.3,
    quote:
      "From virtual worlds to real wardrobes, I still build things people love.",
    note: [
      "My work in apps, AR, and VR took me to tech events across the globe. New cities, new ideas, new people. But through every journey, one dream stayed quietly with me: to build something in fashion.",
      "Somewhere along the way, I noticed something small. Kids’ clothes rarely got the same care and style as grown-ups’. Our little ones deserved better.",
      "So I came home with a promise to create it, right here in my own country. Clothes made with love, from everyday little looks to “like father, like son” and “like mother, like daughter” moments.",
    ],
    photo: asset("/images/family/vishal-dhiman.avif"),
    tint: "blush-100",
    group: "founders",
  },
  {
    name: "Abhishek Singh Rana",
    role: "Coco-founder",
    birthYear: "1995",
    eyeLine: 0.38,
    quote:
      "I’ve built many things in life; I built this one for my daughter.",
    note: [
      "Ask me about construction, real estate, or running a school, and I could talk for hours. Ask me why I started a kids’ clothing brand, and I’ll simply point to my daughter.",
      "Her name is Adira, but at home she’s our Mishri. Before her naming ceremony, we searched for an outfit that was soft, comfortable, and beautiful. It sounded easy. It wasn’t.",
      "So we came together as a family to make the clothes we couldn’t find, and we named the brand after her: Cocomishri.",
      "One day, when she’s old enough to read this, I hope she knows it all began with her.",
    ],
    photo: asset("/images/family/abhishek-singh-rana.avif"),
    tint: "sage-100",
    group: "founders",
  },
  {
    name: "Anvi Singh Jadoun",
    role: "Coco-founder",
    birthYear: "1998",
    eyeLine: 0.4,
    note: [
      "With an MBA and years spent managing a school, I thought I knew where my journey was going. Then came motherhood, and everything changed.",
      "Styling my daughter became something I loved even more than dressing myself. Choosing the perfect little outfit for her was pure joy, and that joy slowly grew into a bigger dream: Cocomishri.",
      "A brand born out of love and creativity, to make childhood a little more special.",
    ],
    photo: asset("/images/family/anvi-singh-jadoun.avif"),
    tint: "sand-100",
    group: "founders",
  },
  {
    name: "Akriti Singh Rana",
    role: "Coco-founder",
    birthYear: "1997",
    eyeLine: 0.37,
    note: "Before anything reaches you, we ask one question: would we put this on our Mishri? Akriti helps keep that promise, so every piece feels as good as it looks.",
    photo: asset("/images/family/akriti-singh-rana.avif"),
    tint: "caramel-100",
    group: "founders",
  },
];

export const WORKSHOP_PHOTO: string | null = null;

export const FAMILY_PAGE_COPY = {
  title: "Meet the family",
  description:
    "The people who cut, stitch, check and fold every Cocomishri piece.",
} as const;

export const FAMILY_STORY_COPY = {
  eyebrow: "MEET THE FAMILY",
  carouselAria: "Our co-founders",
  footerTitle: "The family behind Cocomishri",
  footerLocation: "Faridabad, Haryana",
  nextLabel: "NEXT",
  prevAria: "Previous co-founder",
  nextAria: "Next co-founder",
} as const;
