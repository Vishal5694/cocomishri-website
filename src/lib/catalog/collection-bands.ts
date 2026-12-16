import {
  productPageContent,
  type BandTone,
  type CollectionBand,
} from "@/content/product-page";

export type { BandTone, CollectionBand };

export const COLLECTION_BANDS: readonly CollectionBand[] =
  productPageContent.collectionBands;

export function getCollectionBand(slug: string): CollectionBand | null {
  return COLLECTION_BANDS.find((band) => band.slug === slug) ?? null;
}
