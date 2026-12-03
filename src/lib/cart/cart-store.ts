"use client";

import * as React from "react";
import { CART_CONFIG } from "./cart-config";
import { validateCoupon } from "./coupons";
import { calculateCartTotals, type CartTotals } from "./totals";
import { addFavouriteId } from "@/lib/storage/useFavourites";
import { showToast } from "@/lib/ui/toast-store";

export interface CartLine {
  key: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  colour: string;
  size: string;
  unitPrice: number;
  qty: number;
}

export type NewCartItem = Omit<CartLine, "key" | "qty">;

export interface CartState {
  lines: CartLine[];
  giftNote: {
    enabled: boolean;
    text: string;
  };
  couponCode: string | null;
}

const STORAGE_KEY = "cm_cart";

export const EMPTY_CART: CartState = {
  lines: [],
  giftNote: { enabled: false, text: "" },
  couponCode: null,
};

export function makeCartKey(
  productId: string,
  size: string,
  colour: string
): string {
  return `${productId}__${size}__${colour}`;
}

export function clampQty(qty: number): number {
  if (!Number.isFinite(qty)) return 1;
  return Math.max(1, Math.min(CART_CONFIG.maxQtyPerLine, Math.round(qty)));
}

function isValidLine(raw: unknown): raw is CartLine {
  if (!raw || typeof raw !== "object") return false;
  const r = raw as Record<string, unknown>;
  return (
    typeof r.key === "string" &&
    typeof r.productId === "string" &&
    typeof r.slug === "string" &&
    typeof r.name === "string" &&
    typeof r.image === "string" &&
    typeof r.colour === "string" &&
    typeof r.size === "string" &&
    typeof r.unitPrice === "number" &&
    Number.isFinite(r.unitPrice) &&
    typeof r.qty === "number" &&
    Number.isFinite(r.qty) &&
    r.qty >= 1
  );
}

function revalidateCoupon(state: CartState): CartState {
  if (!state.couponCode) return state;
  const subtotal = state.lines.reduce(
    (sum, line) => sum + Math.round(line.unitPrice) * line.qty,
    0
  );
  const check = validateCoupon(state.couponCode, subtotal);
  if (!check.ok) {
    return { ...state, couponCode: null };
  }
  return { ...state, couponCode: check.code };
}

export function parseCartJson(raw: string | null): CartState {
  if (!raw) return EMPTY_CART;
  try {
    const parsed = JSON.parse(raw) as Partial<CartState>;
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.lines)) {
      return EMPTY_CART;
    }
    const validLines = parsed.lines.filter(isValidLine).map((l) => ({
      ...l,
      unitPrice: Math.round(l.unitPrice),
      qty: clampQty(l.qty),
    }));
    const giftNote =
      parsed.giftNote && typeof parsed.giftNote === "object"
        ? {
            enabled: Boolean(parsed.giftNote.enabled),
            text:
              typeof parsed.giftNote.text === "string"
                ? parsed.giftNote.text.slice(0, CART_CONFIG.giftNoteMaxChars)
                : "",
          }
        : { enabled: false, text: "" };
    const couponCode =
      typeof parsed.couponCode === "string" && parsed.couponCode.trim()
        ? parsed.couponCode.trim().toUpperCase()
        : null;

    return revalidateCoupon({
      lines: validLines,
      giftNote,
      couponCode,
    });
  } catch {
    return EMPTY_CART;
  }
}

export function reduceAddItem(
  state: CartState,
  item: NewCartItem,
  qty = 1
): CartState {
  const key = makeCartKey(item.productId, item.size, item.colour);
  const existingIdx = state.lines.findIndex((l) => l.key === key);
  let nextLines: CartLine[];
  if (existingIdx >= 0) {
    nextLines = state.lines.map((line, i) =>
      i === existingIdx ? { ...line, qty: clampQty(line.qty + qty) } : line
    );
  } else {
    nextLines = [
      ...state.lines,
      {
        ...item,
        key,
        unitPrice: Math.round(item.unitPrice),
        qty: clampQty(qty),
      },
    ];
  }
  return revalidateCoupon({ ...state, lines: nextLines });
}

export function reduceSetQty(
  state: CartState,
  key: string,
  qty: number
): CartState {
  const clamped = clampQty(qty);
  const nextLines = state.lines.map((line) =>
    line.key === key ? { ...line, qty: clamped } : line
  );
  return revalidateCoupon({ ...state, lines: nextLines });
}

export function reduceRemoveItem(state: CartState, key: string): CartState {
  const nextLines = state.lines.filter((line) => line.key !== key);
  return revalidateCoupon({ ...state, lines: nextLines });
}

let cachedRaw: string | null = null;
let cachedState: CartState = EMPTY_CART;

function getSnapshot(): CartState {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedState;
    cachedRaw = raw;
    cachedState = parseCartJson(raw);
    return cachedState;
  } catch {
    return EMPTY_CART;
  }
}

function getServerSnapshot(): CartState {
  return EMPTY_CART;
}

const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedRaw = null;
      callback();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function notify() {
  cachedRaw = null;
  listeners.forEach((listener) => listener());
}

function writeCart(next: CartState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    notify();
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export const cartActions = {
  addItem(item: NewCartItem, qty = 1) {
    const next = reduceAddItem(getSnapshot(), item, qty);
    writeCart(next);
    if (typeof window !== "undefined") {
      showToast({
        message: "Added to bag",
        actionLabel: "View bag",
        href: "/bag",
      });
    }
  },

  restoreLine(line: CartLine) {
    const current = getSnapshot();
    const exists = current.lines.some((l) => l.key === line.key);
    const nextLines = exists
      ? current.lines.map((l) =>
          l.key === line.key ? { ...l, qty: clampQty(l.qty + line.qty) } : l
        )
      : [...current.lines, { ...line, qty: clampQty(line.qty) }];
    writeCart(revalidateCoupon({ ...current, lines: nextLines }));
  },

  setQty(key: string, qty: number) {
    const next = reduceSetQty(getSnapshot(), key, qty);
    writeCart(next);
  },

  removeItem(key: string): CartLine | null {
    const current = getSnapshot();
    const removed = current.lines.find((l) => l.key === key) ?? null;
    if (!removed) return null;
    writeCart(reduceRemoveItem(current, key));
    return removed;
  },

  moveToWishlist(key: string): CartLine | null {
    const current = getSnapshot();
    const target = current.lines.find((l) => l.key === key) ?? null;
    if (!target) return null;
    addFavouriteId(target.productId);
    writeCart(reduceRemoveItem(current, key));
    return target;
  },

  setGiftNote(enabled: boolean, text: string) {
    const current = getSnapshot();
    writeCart({
      ...current,
      giftNote: {
        enabled,
        text: text.slice(0, CART_CONFIG.giftNoteMaxChars),
      },
    });
  },

  applyCoupon(rawCode: string) {
    const current = getSnapshot();
    const subtotal = current.lines.reduce(
      (sum, line) => sum + Math.round(line.unitPrice) * line.qty,
      0
    );
    const check = validateCoupon(rawCode, subtotal);
    if (!check.ok) {
      return check;
    }
    writeCart({ ...current, couponCode: check.code });
    return check;
  },

  removeCoupon() {
    const current = getSnapshot();
    writeCart({ ...current, couponCode: null });
  },

  clearCart() {
    writeCart(EMPTY_CART);
  },
};

export function useCart() {
  const state = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const [isHydrated, setIsHydrated] = React.useState(false);
  React.useEffect(() => {
    setIsHydrated(true);
  }, []);

  const itemCount = React.useMemo(
    () => state.lines.reduce((sum, l) => sum + l.qty, 0),
    [state.lines]
  );

  return {
    lines: state.lines,
    giftNote: state.giftNote,
    couponCode: state.couponCode,
    itemCount,
    isHydrated,
    ...cartActions,
  };
}

export function useCartTotals(): CartTotals {
  const state = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );
  return React.useMemo(
    () => calculateCartTotals(state.lines, state.couponCode),
    [state.lines, state.couponCode]
  );
}
