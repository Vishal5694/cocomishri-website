import { getContent } from "@/content";

const preFooterContent = getContent("siteChrome").preFooter;

// LOCKED by owner on 2026-12-02. Do not change without written approval.
export const PRE_FOOTER_CONFIG = Object.freeze({
  newsletter: Object.freeze({
    title: preFooterContent.newsletter.title,
    offerPercent: preFooterContent.newsletter.offerPercent,
    placeholder: preFooterContent.newsletter.placeholder,
    buttonText: preFooterContent.newsletter.buttonText,
    successText: preFooterContent.newsletter.successText,
  }),
  cultureLines: Object.freeze([...preFooterContent.cultureLines]),
} as const);
