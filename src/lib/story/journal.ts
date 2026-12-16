export interface JournalStory {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  cover?: string;
}

export const STORIES: JournalStory[] = [];

export const JOURNAL_PAGE_COPY = {
  title: "Little stories",
  description: "Notes for parents, from our family to yours.",
  headerSmallLine: "FROM OUR FAMILY",
  headerBigLine: "LITTLE STORIES",
} as const;
