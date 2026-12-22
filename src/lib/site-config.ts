export interface SocialLinks {
  instagram: {
    handle: string;
    url: string;
  };
  facebook?: {
    url: string;
  };
  x?: {
    url: string;
  };
  linkedin?: {
    url: string;
  };
  pinterest?: {
    url: string;
  };
  youtube?: {
    url: string;
  };
  whatsappCommunity: string;
}

export interface SiteConfig {
  name: string;
  domain: string;
  tagline: string;
  logoTagline: string;
  email: string;
  emails: {
    general: string;
    care: string;
    corporate: string;
  };
  instagram: {
    handle: string;
    url: string;
  };
  social: SocialLinks;
  phone: string;
  phoneHref: string;
  whatsapp: string;
  mapsUrl: string;
  supportHours: string;
  holidays?: readonly string[];
  legal: {
    entityName: string;
    cin: string;
    gstin: string;
    address: string;
    corporateAddress: string;
  };
  shipping: {
    prepaidFree: boolean;
    codFee: number;
    codMaxOrderValue: number;
    dispatchDays: string;
    deliveryDays: string;
  };
  returns: {
    windowDays: number;
    reviewTimeText: string;
    refundText: string;
  };
  gifting: {
    freeWrap: boolean;
    freeNote: boolean;
  };
  ageGroups: readonly string[];
  announcements: readonly string[];
  topBarMessages: readonly string[];
  countries: {
    current: string;
    global: {
      enabled: boolean;
      note: string;
    };
  };
  weather: {
    enabled: boolean;
    fallback: "clear" | "cloudy" | "fog" | "rain" | "storm";
  };
}

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  return inrFormatter.format(amount);
}

const shippingConfig = {
  prepaidFree: true,
  codFee: 99,
  codMaxOrderValue: 1999,
  dispatchDays: "1–2",
  deliveryDays: "3–7",
};

const returnsConfig = {
  windowDays: 7,
  reviewTimeText: "within 24–48 hours",
  refundText: "within 7 working days after the item reaches us and passes our check",
};

const giftingConfig = {
  freeWrap: true,
  freeNote: true,
};

const registeredAddress =
  "House No. 20, Lane No. 3, Near Pitanjali Store, Faridabad, Haryana - 121005, India";

export const siteConfig: SiteConfig = {
  name: "Cocomishri",
  domain: "cocomishri.com",
  tagline: "Sweet like Mishri. Soft like a hug.",
  logoTagline: "Where little dreams wear love",
  email: "connect@cocomishri.com",
  emails: {
    general: "connect@cocomishri.com",
    care: "care@cocomishri.com",
    corporate: "corporate@cocomishri.com",
  },
  instagram: {
    handle: "@cocomishri",
    url: "https://instagram.com/cocomishri",
  },
  social: {
    instagram: {
      handle: "@cocomishri",
      url: "https://instagram.com/cocomishri",
    },
    facebook: {
      url: "https://www.facebook.com/cocomishri", // TODO verify before launch
    },
    x: {
      url: "https://x.com/cocomishri", // TODO verify before launch
    },
    linkedin: {
      url: "https://www.linkedin.com/company/cocomishri", // TODO verify before launch
    },
    whatsappCommunity: "#", // TODO: replace with https://chat.whatsapp.com/... invite link
  },
  phone: "+91 98715 55951",
  phoneHref: "tel:+919871555951",
  whatsapp: "919871555951",
  mapsUrl: "https://maps.app.goo.gl/PTfWL4gkYKNWzJ6w8",
  supportHours: "Mon–Sat 9:00 AM to 6:00 PM (IST)",
  holidays: [] as const,
  legal: {
    entityName: "Swarnagaurav Ventures Private Limited",
    cin: "PLACEHOLDER_CIN",
    gstin: "PLACEHOLDER_GSTIN",
    address: registeredAddress,
    corporateAddress: registeredAddress,
  },
  shipping: shippingConfig,
  returns: returnsConfig,
  gifting: giftingConfig,
  ageGroups: ["0–6M", "6–12M", "1–2Y", "2–4Y", "4–6Y", "6–8Y", "8–12Y"] as const,
  announcements: [
    "Free shipping on all prepaid orders",
    `Easy ${returnsConfig.windowDays}-day returns and exchanges`,
    `Cash on delivery available on orders up to ${formatINR(shippingConfig.codMaxOrderValue)}`,
  ] as const,
  topBarMessages: [
    "Cocomishri will never ask for OTPs or payments over calls.",
    "Free shipping on all prepaid orders",
    `Easy ${returnsConfig.windowDays}-day returns and exchanges`,
    `Cash on delivery available on orders up to ${formatINR(shippingConfig.codMaxOrderValue)}`,
    "An unboxing video is needed for all returns and exchanges.",
  ] as const,
  countries: {
    current: "India",
    global: {
      enabled: false,
      note: "International shipping is coming soon. Write to us at care@cocomishri.com.",
    },
  },
  weather: {
    enabled: true,
    fallback: "clear",
  },
};
