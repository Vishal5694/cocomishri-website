const OFFER_PERCENT = 10; // TODO: must match a real working code before launch

// LOCKED by owner on 2026-12-02. Do not change without written approval.
export const PRE_FOOTER_CONFIG = Object.freeze({
  newsletter: Object.freeze({
    title: "Join our little world",
    offerPercent: OFFER_PERCENT,
    placeholder: "Email address",
    buttonText: "Sign me up",
    // TODO (Phase 7): generate the code + send the welcome email; until then
    // this flow is a placeholder — do not launch without it.
    successText: `Thank you for joining our little world! Your ${OFFER_PERCENT}% welcome code is on its way to your inbox.`,
  }),
  cultureLines: Object.freeze([
    "Every piece passes one test: would we put this on our Mishri?",
    "Named after our daughter, made under our own watch.",
    "Soft, high-quality clothes at fair prices.",
  ]),
} as const);
