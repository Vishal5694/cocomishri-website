export interface CustomisationOption {
  id: "made-to-measure" | "embroidery" | "matching-sets";
  title: string;
  description: string;
  imageKey: "custom-1" | "custom-2" | "custom-3";
  src: string;
  sampleSrc: string;
  alt: string;
  linkLabel?: string;
  linkHref?: string;
}

const u = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const CUSTOMISATION_CONFIG = {
  eyebrow: "CUSTOMISATION",
  title: "Made just for them",
  subtitle:
    "Tell us what you have in mind, and we'll make it under our own watch.",
  options: [
    {
      id: "made-to-measure",
      title: "Made to measure",
      description:
        "Clothes made using your child's measurements, for a comfortable fit.",
      imageKey: "custom-1",
      src: "",
      sampleSrc: u("1661600500531-aa1e8bd7cc11"),
      alt: "Child's cotton outfit tailored for a comfortable fit",
      linkLabel: "How to measure →",
      linkHref: "/size-finder#how-to-measure",
    },
    {
      id: "embroidery",
      title: "Name or initials embroidery",
      description:
        "Your child's name or initials, stitched on their outfit.",
      imageKey: "custom-2",
      src: "",
      sampleSrc: u("1604917621956-10dfa7cce2e7"),
      alt: "Baby outfit with delicate stitched detail",
    },
    {
      id: "matching-sets",
      title: "Matching family & sibling sets",
      description:
        "The same outfit for siblings, or for parent and child.",
      imageKey: "custom-3",
      src: "",
      sampleSrc: u("1641867943064-51eb03c560b8"),
      alt: "Mother and child in coordinated outfits",
    },
  ] satisfies readonly CustomisationOption[],
  steps: [
    "Tell us what you'd like",
    "We confirm the details, price and timing with you",
    "We make it under our own watch",
  ] as const,
  replyNote:
    "We'll reply on WhatsApp, Mon–Sat 9:00 AM to 6:00 PM (IST), to confirm price and timing.",
} as const;
