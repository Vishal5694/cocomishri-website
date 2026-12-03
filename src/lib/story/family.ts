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
