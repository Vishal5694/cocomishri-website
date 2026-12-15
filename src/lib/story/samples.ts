import type { FamilyMember } from "./family";
import type { CareerDepartment } from "./careers";

const u = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;

export const isSampleStoriesEnabled =
  process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true";

export const FAMILY_SAMPLE: readonly FamilyMember[] = [
  {
    name: "Founder name",
    role: "Co-founder",
    note: "A few lines about this person will go here.",
    photo: u("1600377202759-e783ff47dff7"),
    secondPhoto: u("1515563562861-4d2514edb3e3"),
    group: "founders",
  },
  {
    name: "Founder name",
    role: "Co-founder",
    note: "A few lines about this person will go here.",
    photo: u("1595762336539-66770550bcad"),
    secondPhoto: u("1530047625168-4b29bfbbe1fc"),
    group: "founders",
  },
  {
    name: "Team member",
    role: "Pattern making",
    note: "A few lines about this person will go here.",
    photo: u("1751450236048-aa1981f7bc2d"),
    group: "team",
  },
  {
    name: "Team member",
    role: "Stitching",
    note: "A few lines about this person will go here.",
    photo: u("1621198059871-0d5f9b449233"),
    group: "team",
  },
  {
    name: "Team member",
    role: "Quality check",
    note: "A few lines about this person will go here.",
    photo: u("1765010608917-23001bd2415c"),
    group: "team",
  },
  {
    name: "Team member",
    role: "Folding and packing",
    note: "A few lines about this person will go here.",
    photo: u("1560707857-b897819e06fb"),
    group: "team",
  },
];

export const WORKSHOP_PHOTO_SAMPLE = u("1530047625168-4b29bfbbe1fc");

export interface SamplePlaylist {
  title: string;
  description: string;
  spotifyUrl: string | null;
}

export const PLAYLISTS_SAMPLE: readonly SamplePlaylist[] = [
  {
    title: "Bedtime",
    description: "Soft songs for sleepy eyes",
    spotifyUrl: null,
  },
  {
    title: "Play time",
    description: "Happy songs for little dancers",
    spotifyUrl: null,
  },
  {
    title: "Car rides",
    description: "Sing-alongs for the road",
    spotifyUrl: null,
  },
];

export interface SamplePressItem {
  publication: string;
  title: string;
  url: string | null;
  date: string | null;
  logo?: string;
  showLogo: boolean;
  cover: string;
}

export const PRESS_SAMPLE: readonly SamplePressItem[] = [
  {
    publication: "Publication name",
    title: "Article title will go here",
    url: null,
    date: null,
    showLogo: false,
    cover: u("1621198059871-0d5f9b449233"),
  },
  {
    publication: "Publication name",
    title: "Article title will go here",
    url: null,
    date: null,
    showLogo: false,
    cover: u("1515563562861-4d2514edb3e3"),
  },
  {
    publication: "Publication name",
    title: "Article title will go here",
    url: null,
    date: null,
    showLogo: false,
    cover: u("1600377202759-e783ff47dff7"),
  },
];

export const CAREERS_SAMPLE: {
  intro: string;
  departments: readonly CareerDepartment[];
  location: string;
  apply: null;
} = {
  intro: "A few lines about working with us will go here.",
  departments: [
    {
      title: "Making",
      text: "Placeholder: what this team does.",
      roles: ["Pattern making", "Cutting", "Stitching"],
    },
    {
      title: "Quality and packing",
      text: "Placeholder: what this team does.",
      roles: ["Quality check", "Folding", "Packing"],
    },
    {
      title: "Studio and online",
      text: "Placeholder: what this team does.",
      roles: ["Photography", "Customer care", "Social media"],
    },
  ],
  location: "Location to be added",
  apply: null,
};

export interface SampleStoryItem {
  slug: string;
  title: string;
  excerpt: string;
  date: string | null;
  cover: string;
}

export const STORIES_SAMPLE: readonly SampleStoryItem[] = [
  {
    slug: "caring-for-soft-cotton",
    title: "Caring for soft cotton",
    excerpt: "A short preview of this story will go here.",
    date: null,
    cover: u("1621198059871-0d5f9b449233"),
  },
  {
    slug: "what-to-pack-for-a-newborn",
    title: "What to pack for a newborn",
    excerpt: "A short preview of this story will go here.",
    date: null,
    cover: u("1515563562861-4d2514edb3e3"),
  },
  {
    slug: "choosing-a-naming-ceremony-outfit",
    title: "Choosing a naming ceremony outfit",
    excerpt: "A short preview of this story will go here.",
    date: null,
    cover: u("1600377202759-e783ff47dff7"),
  },
];

export const COLLABS_SAMPLE: readonly { name: string }[] = Array.from(
  { length: 6 },
  () => ({ name: "Partner logo" })
);

export const COLLAB_TEXT_SAMPLE =
  "A few lines about the people and brands we work with will go here.";

export const COLLAB_PARAGRAPHS_SAMPLE = [
  "We handpick the people and brands we work with. A few lines about our partners will go here, with their names in bold.",
  "Partner names and details will be added soon.",
] as const;
