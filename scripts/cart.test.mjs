import { registerHooks } from "node:module";
import path from "node:path";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const repoRoot = process.cwd();

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const candidate = path.resolve(repoRoot, "src", specifier.slice(2));
      const resolved = fs.existsSync(`${candidate}.ts`)
        ? `${candidate}.ts`
        : `${candidate}.tsx`;
      return nextResolve(pathToFileURL(resolved).href, context);
    }
    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      !path.extname(specifier) &&
      context.parentURL
    ) {
      const parentDir = path.dirname(new URL(context.parentURL).pathname);
      const candidate = path.resolve(parentDir, specifier);
      if (fs.existsSync(`${candidate}.ts`)) {
        return nextResolve(pathToFileURL(`${candidate}.ts`).href, context);
      }
    }
    return nextResolve(specifier, context);
  },
});

const {
  EMPTY_CART,
  clampQty,
  parseCartJson,
  reduceAddItem,
  reduceSetQty,
  reduceRemoveItem,
} = await import("../src/lib/cart/cart-store.ts");
const { calculateCartTotals } = await import("../src/lib/cart/totals.ts");
const { validateCoupon } = await import("../src/lib/cart/coupons.ts");

const SAMPLE_ITEM = {
  productId: "p1",
  slug: "p1",
  name: "Sample cotton jhabla set",
  image: "/img.jpg",
  colour: "Cream",
  size: "0–6M",
  unitPrice: 799,
};

describe("cart-store, totals, and coupons", () => {
  it("merges lines with the same productId, size, and colour", () => {
    let state = reduceAddItem(EMPTY_CART, SAMPLE_ITEM, 1);
    state = reduceAddItem(state, SAMPLE_ITEM, 2);
    assert.equal(state.lines.length, 1);
    assert.equal(state.lines[0].qty, 3);
    assert.equal(state.lines[0].key, "p1__0–6M__Cream");
  });

  it("keeps separate lines for different size or colour", () => {
    let state = reduceAddItem(EMPTY_CART, SAMPLE_ITEM, 1);
    state = reduceAddItem(state, { ...SAMPLE_ITEM, colour: "Rose" }, 1);
    assert.equal(state.lines.length, 2);
  });

  it("clamps quantity between 1 and 5", () => {
    assert.equal(clampQty(0), 1);
    assert.equal(clampQty(-3), 1);
    assert.equal(clampQty(99), 5);
    let state = reduceAddItem(EMPTY_CART, SAMPLE_ITEM, 4);
    state = reduceAddItem(state, SAMPLE_ITEM, 3);
    assert.equal(state.lines[0].qty, 5);
    state = reduceSetQty(state, state.lines[0].key, 0);
    assert.equal(state.lines[0].qty, 1);
  });

  it("computes subtotal and WELCOME10 rounded 10% discount when preview flag is on", () => {
    const prev = process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS;
    process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS = "true";
    try {
      const totals = calculateCartTotals(
        [{ unitPrice: 799, qty: 1 }, { unitPrice: 255, qty: 2 }],
        "welcome10"
      );
      // 799 + 510 = 1309; 10% = 130.9 -> 131
      assert.equal(totals.subtotal, 1309);
      assert.equal(totals.discount, 131);
      assert.equal(totals.total, 1178);
      assert.equal(totals.appliedCoupon?.code, "WELCOME10");
    } finally {
      process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS = prev;
    }
  });

  it("caps TEST50 flat discount at subtotal", () => {
    const prev = process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS;
    process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS = "true";
    try {
      const totals = calculateCartTotals([{ unitPrice: 30, qty: 1 }], "TEST50");
      assert.equal(totals.subtotal, 30);
      assert.equal(totals.discount, 30);
      assert.equal(totals.total, 0);
    } finally {
      process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS = prev;
    }
  });

  it("rejects invalid coupons and rejects all coupons when flag is off", () => {
    const prev = process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS;
    process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS = "true";
    assert.equal(validateCoupon("NOPE", 1000).ok, false);

    process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS = "false";
    assert.equal(validateCoupon("WELCOME10", 1000).ok, false);
    process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS = prev;
  });

  it("drops saved coupon when bag becomes empty", () => {
    const prev = process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS;
    process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS = "true";
    try {
      let state = reduceAddItem(EMPTY_CART, SAMPLE_ITEM, 1);
      state = { ...state, couponCode: "WELCOME10" };
      state = reduceRemoveItem(state, state.lines[0].key);
      assert.equal(state.lines.length, 0);
      assert.equal(state.couponCode, null);
    } finally {
      process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS = prev;
    }
  });

  it("resets empty or corrupt localStorage JSON to empty cart", () => {
    assert.deepEqual(parseCartJson(null), EMPTY_CART);
    assert.deepEqual(parseCartJson("{not json"), EMPTY_CART);
    assert.deepEqual(parseCartJson(JSON.stringify({ lines: "bad" })), EMPTY_CART);
  });
});
