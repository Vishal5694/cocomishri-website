"use client";

import { useCart } from "./cart-store";

export function useCartCount(): number {
  const { itemCount } = useCart();
  return itemCount;
}
