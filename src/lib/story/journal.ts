export interface JournalStory {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  cover?: string;
}

export const STORIES: JournalStory[] = [];
