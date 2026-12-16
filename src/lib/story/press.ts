export interface PressFeature {
  publication: string;
  title: string;
  url: string;
  date: string;
  logo?: string;
  showLogo: boolean;
}

export const PRESS: PressFeature[] = [];

export const PRESS_PAGE_COPY = {
  title: "In the press",
  description: "Where Cocomishri has been featured.",
  headerSmallLine: "FRESH OFF",
  headerBigLine: "THE PRESS",
} as const;
