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
  note: string;
  photo?: string;
  secondPhoto?: string;
  tint?: FounderTint;
  group: "founders" | "team";
}

export const FAMILY: FamilyMember[] = [
  {
    name: "Vishal Dhiman",
    role: "Co-founder",
    birthYear: "1994",
    eyeLine: 0.3,
    note: "",
    photo: asset("/images/family/vishal-dhiman.avif"),
    tint: "blush-100",
    group: "founders",
  },
  {
    name: "Abhishek Singh Rana",
    role: "Co-founder",
    birthYear: "1995",
    eyeLine: 0.38,
    note: "",
    photo: asset("/images/family/abhishek-singh-rana.avif"),
    tint: "sage-100",
    group: "founders",
  },
  {
    name: "Anvi Singh Jadoun",
    role: "Co-founder",
    birthYear: "1998",
    eyeLine: 0.4,
    note: "",
    photo: asset("/images/family/anvi-singh-jadoun.avif"),
    tint: "sand-100",
    group: "founders",
  },
  {
    name: "Akriti Singh Rana",
    role: "Co-founder",
    birthYear: "1997",
    eyeLine: 0.37,
    note: "",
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
