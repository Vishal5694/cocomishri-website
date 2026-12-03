// TODO Phase 7: real coupons validated on the server at checkout; client value is display only.

export type CouponType = "percent" | "flat";

export interface CouponDefinition {
  code: string;
  type: CouponType;
  value: number;
  label: string;
}

export type CouponValidationResult =
  | {
      ok: true;
      code: string;
      type: CouponType;
      value: number;
      label: string;
    }
  | {
      ok: false;
      message: string;
    };

const MOCK_COUPONS: readonly CouponDefinition[] = [
  {
    code: "WELCOME10",
    type: "percent",
    value: 10,
    label: "10% off your first order",
  },
  {
    code: "TEST50",
    type: "flat",
    value: 50,
    label: "Test code",
  },
];

function getActiveCoupons(): readonly CouponDefinition[] {
  if (process.env.NEXT_PUBLIC_SHOW_SAMPLE_PRODUCTS === "true") {
    return MOCK_COUPONS;
  }
  return [];
}

export function validateCoupon(
  rawCode: string,
  subtotal: number
): CouponValidationResult {
  const normalised = rawCode.trim().toUpperCase();
  if (!normalised || subtotal <= 0) {
    return { ok: false, message: "That code isn't valid." };
  }

  const match = getActiveCoupons().find((c) => c.code === normalised);
  if (!match) {
    return { ok: false, message: "That code isn't valid." };
  }

  return {
    ok: true,
    code: match.code,
    type: match.type,
    value: match.value,
    label: match.label,
  };
}
