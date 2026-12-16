import {
  productPageContent,
  type CustomStoryConfig,
  type CustomStoryQuote,
  type PdpCategoryTile,
} from "@/content/product-page";

export type { CustomStoryQuote, CustomStoryConfig, PdpCategoryTile };

export const customStory: CustomStoryConfig = productPageContent.customStory;
export const categories: PdpCategoryTile[] = [
  ...productPageContent.categories,
];
