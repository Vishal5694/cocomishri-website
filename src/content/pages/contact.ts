import type { DayPhaseId } from "@/lib/hours";

export const contactPageContent = {
  metaTitle: "Contact Us",
  metaDescription:
    "Reach the Cocomishri family by WhatsApp, phone or email. Mon–Sat 9:00 AM to 6:00 PM (IST).",
  title: "Contact Us",
  eyebrow: "Help & Support",

  hero: {
    eyebrow: "Talk to us",
    heading: "Real parents, real answers.",
    neutralStatusLine: "We're available Mon–Sat, 9 AM to 6 PM (IST).",
    greetings: {
      earlyMorning: "Early bird?",
      morning: "Good morning!",
      afternoon: "Good afternoon!",
      evening: "Good evening.",
      night: "Good night.",
    } satisfies Record<DayPhaseId, string>,
    timePrefix: "It's",
    statusLines: {
      open: "We're here right now — call or message us.",
      "before-open": "We open at 9 AM",
      "just-closed": "We just closed, see you at 9 AM",
      "after-hours":
        "We're away for the night. Leave a message and we'll reply at 9 AM.",
      "rest-day":
        "Sunday is our family rest day. Leave a message and we'll reply Monday at 9 AM.",
    },
    actions: {
      whatsappLabel: "WhatsApp us",
      callPrefix: "Call",
      emailPrefix: "Or email",
    },
    dial: {
      mascotAlt: "Cocomishri mascot",
      closesIn: "CLOSES IN",
      opensIn: "OPENS IN",
      neutralLabel: "SUPPORT HOURS",
      neutralValue: "9 AM – 6 PM",
      legendOpen: "Open 9 AM – 6 PM",
      legendDaylight: "Daylight",
      tickLabels: {
        midnight: "12 AM",
        sunrise: "6 AM",
        noon: "12 PM",
        sunset: "6 PM",
      },
      days: [
        { label: "Mon", dayOfWeek: 1 },
        { label: "Tue", dayOfWeek: 2 },
        { label: "Wed", dayOfWeek: 3 },
        { label: "Thu", dayOfWeek: 4 },
        { label: "Fri", dayOfWeek: 5 },
        { label: "Sat", dayOfWeek: 6 },
        { label: "Sun", dayOfWeek: 0 },
      ],
    },
  },
} as const;

export type ContactPageContent = typeof contactPageContent;
