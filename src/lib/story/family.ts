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
      "We were getting ready to name our daughter. We ended up naming a brand too.",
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
    quote:
      "Behind Cocomishri is a mother’s love, a daughter’s smile and a passion for making little things extraordinary.",
    note: [
      "With an MBA background and experience in managing a school, my journey took a beautiful turn with motherhood. Styling my daughter became something I enjoyed more than dressing myself. What started as a mother’s love for choosing the perfect little outfits soon turned into a bigger dream — Cocomishri. A brand born out of love and the desire to make childhood a little more special. And at the heart of it all will always be the little girl who inspired me to begin this journey. ♥",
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
    quote: "Every little personality deserves its own style.",
    note: [
      "Life happened, and I became a Bua. A moment more precious than any words could hold.",
      "I had always dreamed of a little girl to dress up, to style her outfits and play with her hair. Then came Adira, our little Mishri, and that dream came true.",
      "Every outfit I picked and every tiny detail I imagined made me fall a little more in love with kidswear. That’s how Cocomishri was born, from a Bua’s love and a dream that grew bigger than one little girl.",
      "Today, we hope to bring that same love to every little wardrobe, making childhood a little more beautiful, one outfit at a time. ♥",
    ],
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
