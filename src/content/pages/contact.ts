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
} as const;

export type ContactPageContent = typeof contactPageContent;
