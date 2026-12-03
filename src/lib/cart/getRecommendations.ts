import { SAMPLE_PRODUCTS, type SampleProduct } from "@/lib/mock/sample-products";
import type { CartLine } from "./cart-store";

export function getRecommendations(
  lines: readonly CartLine[] = []
): readonly SampleProduct[] {
  if (SAMPLE_PRODUCTS.length === 0) return [];
  const inBag = new Set(lines.map((l) => l.productId));
  return SAMPLE_PRODUCTS.filter((p) => !inBag.has(p.id)).slice(0, 4);
}
