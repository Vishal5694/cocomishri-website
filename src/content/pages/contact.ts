import type { DayPhaseId } from "@/lib/hours";

export const contactPageContent = {
  metaTitle: "Contact Us",
  metaDescription:
    "Reach the Cocomishri family by WhatsApp, phone or email. Mon–Sat 9:00 AM to 6:00 PM (IST).",
  title: "Contact Us",
  eyebrow: "Help & Support",

  hero: {
    eyebrow: "Talk to us",
    greetings: {
      earlyMorning: "Early bird?",
      morning: "Good morning!",
      afternoon: "Good afternoon!",
      evening: "Good evening.",
      night: "Good night.",
    } satisfies Record<DayPhaseId, string>,
    timePrefix: "It's",
    neutralHeading: "We're here Mon – Sat, 9\u00A0AM – 6\u00A0PM (IST).",
    stateHeadings: {
      open: { prefix: "in Faridabad. ", italic: "We're open." },
      "before-open": {
        prefix: "in Faridabad. We open at ",
        italic: "9\u00A0AM.",
      },
      "just-closed": {
        prefix: "in Faridabad. We just closed, ",
        italic: "see you at 9\u00A0AM.",
      },
      "just-closed-saturday": {
        prefix: "in Faridabad. We just closed, ",
        italic: "see you Monday at 9\u00A0AM.",
      },
      "after-hours": { prefix: "in Faridabad. ", italic: "We're resting." },
      "rest-day": { prefix: "in Faridabad. ", italic: "It's our rest day." },
    },
    bodyOpen:
      "Talk to us, we're parents too. Mon – Sat, 9\u00A0AM – 6\u00A0PM (IST).",
    bodyClosedPrefix:
      "Leave us a WhatsApp or an email now. We'll reply when we're back at 9\u00A0AM",
    actions: {
      whatsappOpen: "WhatsApp",
      whatsappClosed: "Leave a WhatsApp",
      call: "Call",
      email: "Email",
      directions: "Directions",
    },
    otpNote: "We will never ask for OTPs or payments over calls.",
    weatherAttribution: {
      prefix: "Weather data provided by ",
      linkLabel: "OpenWeather",
      href: "https://openweathermap.org",
    },
    weatherLabels: {
      clear: "Clear",
      cloudy: "Cloudy",
      fog: "Foggy",
      rain: "Rainy",
      storm: "Stormy",
    },
    dial: {
      mascotAlt: "Cocomishri mascot",
      closesIn: "CLOSES IN",
      opensIn: "OPENS IN",
      neutralLabel: "SUPPORT HOURS",
      neutralValue: "9\u00A0AM – 6\u00A0PM",
      legendOpen: "Open 9\u00A0AM – 6\u00A0PM",
      openLabel: "9\u00A0AM",
      closeLabel: "6\u00A0PM",
      tickLabels: {
        midnight: "12\u00A0AM",
        noon: "12\u00A0PM",
      },
      days: [
        { label: "Mon", hours: "9–6", dayOfWeek: 1 },
        { label: "Tue", hours: "9–6", dayOfWeek: 2 },
        { label: "Wed", hours: "9–6", dayOfWeek: 3 },
        { label: "Thu", hours: "9–6", dayOfWeek: 4 },
        { label: "Fri", hours: "9–6", dayOfWeek: 5 },
        { label: "Sat", hours: "9–6", dayOfWeek: 6 },
        { label: "Sun", hours: "Closed", dayOfWeek: 0 },
      ],
    },
  },

  bento: {
    eyebrow: "HOW CAN WE HELP?",
    heading: {
      prefix: "Pick a topic, ",
      italic: "we'll keep it short.",
    },
    sub: "Tap a card to open it. Tap again to close.",
    whatsappButtonLabel: "Ask on WhatsApp",
    whatsappMessageTemplate: "Hi Cocomishri, I have a question about {title}.",
    defaultOpenId: "help-track",
    cards: [
      {
        id: "help-track",
        icon: "package" as const,
        title: "Track my order",
        closedLine: "Where is my parcel?",
        openParagraph:
          "We dispatch in {dispatchDays} days. Delivery takes {deliveryDays} days. Track your parcel with your order number and phone.",
        openBullets: null,
        includeWhatsApp: true,
        buttons: [{ label: "Track my order", href: "/track-order" }],
      },
      {
        id: "help-returns",
        icon: "returns" as const,
        title: "Returns & exchanges",
        closedLine: "{windowDays} days, free pickup",
        openParagraph: null,
        openBullets: [
          "Request within {windowDays} days of delivery.",
          "Unworn, unwashed, tags on, original packaging.",
          "An unboxing video is needed for every return and exchange.",
          "Pickup is free. We review your request {reviewTimeText}.",
          "Refunds go out {refundText}.",
          "Not for sale items, innerwear or personalised pieces.",
        ],
        includeWhatsApp: true,
        buttons: [
          { label: "Start a return", href: "/returns/start" },
          { label: "Full policy", href: "/returns" },
        ],
      },
      {
        id: "help-shipping",
        icon: "shipping" as const,
        title: "Shipping & COD",
        closedLine: "Free on prepaid",
        openParagraph: null,
        openBullets: [
          "Free shipping on every prepaid order (UPI, cards, netbanking).",
          "Cash on delivery: ₹{codFee} extra, for orders up to {codMaxOrderValue}.",
          "Dispatch in {dispatchDays} days, delivery in {deliveryDays} days.",
          "We ship within India for now.",
        ],
        includeWhatsApp: true,
        buttons: [{ label: "Shipping policy", href: "/shipping" }],
      },
      {
        id: "help-sizes",
        icon: "sizes" as const,
        title: "Sizes",
        closedLine: "Help choosing a size",
        openParagraph:
          "Not sure which size? Our size finder helps you pick the right one.",
        openBullets: null,
        includeWhatsApp: false,
        buttons: [
          { label: "Find my size", href: "/size-finder" },
          { label: "Size guide", href: "/size-guide" },
        ],
      },
      {
        id: "help-personalise",
        icon: "personalise" as const,
        title: "Personalise",
        closedLine: "Names, initials, made to measure",
        openParagraph: null,
        openBullets: [
          "Name or initials embroidery, made-to-measure pieces and sibling sets.",
          "We confirm the price and timeline with you before we start.",
          "Personalised pieces can't be returned.",
        ],
        includeWhatsApp: true,
        buttons: [{ label: "Personalise", href: "/customisation" }],
      },
      {
        id: "help-payments",
        icon: "payments" as const,
        title: "Payments",
        closedLine: "UPI, cards, netbanking, COD",
        openParagraph: null,
        openBullets: [
          "Pay securely with UPI, cards or netbanking.",
          "Cash on delivery for orders up to {codMaxOrderValue} (₹{codFee} extra).",
          "We will never ask for OTPs or payments over calls.",
        ],
        includeWhatsApp: true,
        buttons: [],
      },
      {
        id: "help-gifts",
        icon: "gifts" as const,
        title: "Gifts & sets",
        closedLine: "Free gift wrap",
        openParagraph:
          "Every gift can be wrapped for free, with a gift note in your words. Gift sets and boxes are on their way.",
        openBullets: null,
        includeWhatsApp: true,
        buttons: [{ label: "Gifting", href: "/gifting" }],
      },
      {
        id: "help-bulk",
        icon: "bulk" as const,
        title: "Corporate & bulk",
        closedLine: "{corporateEmail}",
        openParagraph:
          "Planning return gifts or a bulk order? Write to us at {corporateEmail} and we'll get back to you.",
        openBullets: null,
        includeWhatsApp: true,
        buttons: [{ label: "Email us", href: "mailto:{corporateEmail}" }],
      },
    ],
  },

  messageForm: {
    id: "message",
    eyebrow: "SEND US A MESSAGE",
    heading: {
      prefix: "Still need us? ",
      italic: "Write it down.",
    },
    sub: "Tell us what you need and we'll take it from there.",
    photo: {
      src: "/images/contact/old-phone.avif",
      alt: "A vintage telephone handset on its cord",
      fallbackAlt: "Cocomishri mascot",
    },
    bgPhoto: {
      src: "/images/contact/message-bg.avif",
      alt: "",
    },
    photoCredits: [
      {
        name: "Alexander Andrews",
        url: "https://unsplash.com/photos/black-corded-telephone-JYGnB9gTCls",
      },
      {
        name: "Kate Macate",
        url: "https://unsplash.com/photos/white-paper-and-brown-envelope-xmddEHyCisc",
      },
    ],
    fields: {
      name: {
        label: "Your name",
        placeholder: "e.g. Priya",
      },
      phone: {
        label: "Phone",
        prefix: "+91",
        placeholder: "10-digit mobile number",
      },
      email: {
        label: "Email",
        optionalTag: "(optional)",
        placeholder: "you@example.com",
      },
      order: {
        label: "Order number",
        optionalTag: "(optional)",
        placeholder: "CM-",
      },
      topic: {
        label: "What is it about?",
        placeholder: "Pick a topic",
      },
      message: {
        label: "Your message",
        placeholder: "Tell us how we can help...",
        maxLength: 1000,
      },
    },
    topics: [
      { key: "order", label: "Order & delivery" },
      { key: "returns", label: "Returns & exchanges" },
      { key: "sizes", label: "Sizes" },
      { key: "personalise", label: "Personalise" },
      { key: "gifts", label: "Gifts" },
      { key: "bulk", label: "Corporate & bulk" },
      { key: "other", label: "Something else" },
    ],
    errors: {
      name: "Please add your name.",
      phone: "Please add a 10-digit mobile number.",
      email: "Please check this email.",
      topic: "Please pick a topic.",
      message: "Please write a short message.",
    },
    buttons: {
      whatsapp: "Send on WhatsApp",
      email: "Send by email",
    },
    note: "Your message opens in WhatsApp or your email app, ready to send.",
    success: "All set! Just press send in WhatsApp or your email app.",
  },

  findUs: {
    eyebrow: "FIND US",
    heading: {
      prefix: "Find us in ",
      italic: "Faridabad.",
    },
    sub: "Our registered address, with directions.",
    mapAriaLabel: "Map of India showing Faridabad, Haryana",
    pinLabel: "Faridabad",
    addressLabel: "REGISTERED ADDRESS",
    directionsButton: "Get directions",
    copyButton: "Copy address",
    copiedStatus: "Address copied",
  },
} as const;

export type ContactPageContent = typeof contactPageContent;
