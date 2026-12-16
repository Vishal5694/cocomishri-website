export interface CareerRole {
  title: string;
  type: string;
  location: string;
  note: string;
}

export interface CareerDepartment {
  title: string;
  text: string;
  roles: string[];
}

export const CAREERS: {
  intro: string | null;
  departments: CareerDepartment[];
  roles: CareerRole[];
  location: string | null;
  apply: { email?: string; whatsapp?: string } | null;
} = {
  intro: null,
  departments: [],
  roles: [],
  location: null,
  apply: null,
};

export const CAREERS_PAGE_COPY = {
  title: "Work with us",
  description: "Open roles at Cocomishri.",
  eyebrow: "OUR STORY",
  emptyMessage: "Open roles will be listed here.",
} as const;
