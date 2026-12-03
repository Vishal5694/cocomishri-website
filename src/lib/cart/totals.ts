import { siteConfig } from "@/lib/site-config";
import { validateCoupon } from "./coupons";

export interface CartLineForTotals {
  unitPrice: number;
  qty: number;
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  shipping: number;
  shippingLabel: string;
  total: number;
  appliedCoupon: {
    code: string;
    label: string;
  } | null;
  codFee: number;
  codMaxOrderValue: number;
  returnsWindowDays: number;
}

export function calculateCartTotals(
  lines: readonly CartLineForTotals[],
  couponCode: string | null
): CartTotals {
  const subtotal = lines.reduce(
    (sum, line) => sum + Math.round(line.unitPrice) * line.qty,
    0
  );

  let discount = 0;
  let appliedCoupon: { code: string; label: string } | null = null;

  if (couponCode) {
    const check = validateCoupon(couponCode, subtotal);
    if (check.ok) {
      discount =
        check.type === "percent"
          ? Math.round((subtotal * check.value) / 100)
          : Math.min(check.value, subtotal);
      appliedCoupon = {
        code: check.code,
        label: check.label,
      };
    }
  }

  const shipping = 0;
  const total = Math.max(0, subtotal - discount);

  return {
    subtotal,
    discount,
    shipping,
    shippingLabel: "Free with online payment",
    total,
    appliedCoupon,
    codFee: siteConfig.shipping.codFee,
    codMaxOrderValue: siteConfig.shipping.codMaxOrderValue,
    returnsWindowDays: siteConfig.returns.windowDays,
  };
}
