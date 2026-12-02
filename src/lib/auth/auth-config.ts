export type AuthMode = "mock" | "live";

export interface BenefitSlide {
  title: string;
  description: string;
}

export const AUTH_CONFIG = {
  mode: (process.env.NEXT_PUBLIC_AUTH_MODE === "live" ? "live" : "mock") as AuthMode,
  methods: {
    smsOtp: true,
    whatsappOtp: true,
    emailOtp: true,
    google: true,
  },
  otpLength: 6,
  resendSeconds: 30,
  maxResends: 3,
  maxWrongTries: 5,
  lockMinutes: 10,
  testCode: "123456",
  benefitRotateMs: 4000,
} as const;

export const BENEFIT_SLIDES: readonly BenefitSlide[] = [
  {
    title: "Track every little order",
    description: "See where your parcel is, in one place.",
  },
  {
    title: "Save favourites",
    description: "Tap the heart to keep pieces for later.",
  },
  {
    title: "Faster checkout",
    description: "Your addresses saved for next time.",
  },
] as const;

export function isValidIndianMobile(digits: string): boolean {
  return /^[6-9]\d{9}$/.test(digits);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Masks a 10-digit Indian mobile number (or +91XXXXXXXXXX) as "+91 98XXX XX321".
 */
export function formatMaskedPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (digits.length !== 10) return phone;
  return `+91 ${digits.slice(0, 2)}XXX XX${digits.slice(7)}`;
}
