export interface FamilyMember {
  name: string;
  role: string;
  note: string;
  photo?: string;
  secondPhoto?: string;
  group: "founders" | "team";
}

export const FAMILY: FamilyMember[] = [];
export const WORKSHOP_PHOTO: string | null = null;

export const FAMILY_PAGE_COPY = {
  title: "Meet the family",
  description:
    "The people who cut, stitch, check and fold every Cocomishri piece.",
} as const;
