export interface CareerRole {
  title: string;
  type: string;
  location: string;
  note: string;
}

export const CAREERS: {
  intro: string | null;
  roles: CareerRole[];
  apply: { email?: string; whatsapp?: string };
} = {
  intro: null,
  roles: [],
  apply: {},
};
