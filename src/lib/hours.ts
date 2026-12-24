import { siteConfig } from "./site-config";

export type DayPhaseId =
  | "earlyMorning"
  | "morning"
  | "afternoon"
  | "evening"
  | "night";

export interface PhaseConfig {
  readonly id: DayPhaseId;
  readonly startMin: number;
  readonly endMin: number; // exclusive; for night wraps across midnight
  readonly bgStops: readonly string[];
  readonly sunColor: string;
  readonly starsOpacity: number;
  readonly starCount: number;
  readonly cloudCount: number;
  readonly warmHaze: boolean;
  readonly isNight: boolean;
  readonly nextPhase: DayPhaseId;
}

export const PHASES: Record<DayPhaseId, PhaseConfig> = {
  earlyMorning: {
    id: "earlyMorning",
    startMin: 5 * 60, // 05:00
    endMin: 7 * 60, // 07:00
    bgStops: ["#E9D6D8", "#F8E6DF", "#F6D2BE"],
    sunColor: "#EFA36B",
    starsOpacity: 0.35,
    starCount: 16,
    cloudCount: 0,
    warmHaze: false,
    isNight: false,
    nextPhase: "morning",
  },
  morning: {
    id: "morning",
    startMin: 7 * 60, // 07:00
    endMin: 12 * 60, // 12:00
    bgStops: ["#F8E6DF", "#FCF8F2"],
    sunColor: "#E9B44C",
    starsOpacity: 0,
    starCount: 0,
    cloudCount: 2,
    warmHaze: false,
    isNight: false,
    nextPhase: "afternoon",
  },
  afternoon: {
    id: "afternoon",
    startMin: 12 * 60, // 12:00
    endMin: 16 * 60, // 16:00
    bgStops: ["#FCF8F2", "#F4EADD"],
    sunColor: "#E9B44C",
    starsOpacity: 0,
    starCount: 0,
    cloudCount: 3,
    warmHaze: false,
    isNight: false,
    nextPhase: "evening",
  },
  evening: {
    id: "evening",
    startMin: 16 * 60, // 16:00
    endMin: 19 * 60, // 19:00
    bgStops: ["#E7B9A3", "#F3D5C3", "#F8E6DF"],
    sunColor: "#E0855A",
    starsOpacity: 0.15,
    starCount: 10,
    cloudCount: 0,
    warmHaze: true,
    isNight: false,
    nextPhase: "night",
  },
  night: {
    id: "night",
    startMin: 19 * 60, // 19:00
    endMin: 5 * 60, // 05:00 next day
    bgStops: ["#2E1603", "#452104"],
    sunColor: "#FCF8F2",
    starsOpacity: 1,
    starCount: 40,
    cloudCount: 0,
    warmHaze: false,
    isNight: true,
    nextPhase: "earlyMorning",
  },
};

export interface ISTDateTime {
  dayOfWeek: number; // 0 = Sun ... 6 = Sat
  hour: number; // 0..23
  minute: number; // 0..59
  totalMinutes: number; // 0..1439
  fractionalHour: number; // 0..24
  dateStr?: string; // YYYY-MM-DD in IST
}

export const SUPPORT_OPEN_MIN = 9 * 60; // 09:00
export const SUPPORT_CLOSE_MIN = 18 * 60; // 18:00
export const SUPPORT_OPEN_DAYS = [1, 2, 3, 4, 5, 6] as const; // Mon–Sat
export const SUPPORT_HOURS_LABEL = siteConfig.supportHours;

const WEEKDAY_MAP: Record<string, number> = {
  sun: 0,
  sunday: 0,
  mon: 1,
  monday: 1,
  tue: 2,
  tues: 2,
  tuesday: 2,
  wed: 3,
  wednesday: 3,
  thu: 4,
  thur: 4,
  thurs: 4,
  thursday: 4,
  fri: 5,
  friday: 5,
  sat: 6,
  saturday: 6,
};

const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

const WEEKDAY_FROM_INTL: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export function getRealNowIST(date: Date = new Date()): ISTDateTime {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const p of parts) {
    map[p.type] = p.value;
  }

  const rawHour = Number.parseInt(map.hour ?? "0", 10);
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number.parseInt(map.minute ?? "0", 10);
  const dayOfWeek = WEEKDAY_FROM_INTL[map.weekday ?? "Mon"] ?? 1;
  const totalMinutes = hour * 60 + minute;
  const dateStr =
    map.year && map.month && map.day
      ? `${map.year}-${map.month}-${map.day}`
      : undefined;

  return {
    dayOfWeek,
    hour,
    minute,
    totalMinutes,
    fractionalHour: totalMinutes / 60,
    dateStr,
  };
}

/**
 * Parses ?now= preview override, supporting:
 * - "05:30", "18:45" (uses today's IST weekday)
 * - "Tue 18:45", "Sun 12:00"
 * - ISO datetime like "2026-12-22T13:08"
 */
export function parseNowOverride(
  raw: string | null | undefined,
  baseDate: Date = new Date()
): ISTDateTime | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const baseIST = getRealNowIST(baseDate);

  // Pattern: optional weekday + HH:MM
  const hmMatch = trimmed.match(/^(?:([a-zA-Z]+)\s+)?(\d{1,2}):(\d{2})$/);
  if (hmMatch) {
    const dayStr = hmMatch[1]?.toLowerCase();
    const hour = Number.parseInt(hmMatch[2], 10);
    const minute = Number.parseInt(hmMatch[3], 10);
    if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
      const dayOfWeek =
        dayStr && dayStr in WEEKDAY_MAP ? WEEKDAY_MAP[dayStr] : baseIST.dayOfWeek;
      const totalMinutes = hour * 60 + minute;
      return {
        dayOfWeek,
        hour,
        minute,
        totalMinutes,
        fractionalHour: totalMinutes / 60,
        dateStr: baseIST.dateStr,
      };
    }
  }

  // ISO datetime fallback
  const parsedDate = new Date(trimmed);
  if (!Number.isNaN(parsedDate.getTime())) {
    return getRealNowIST(parsedDate);
  }

  return null;
}

export function getNowIST(
  date: Date = new Date(),
  nowOverride?: string | null
): ISTDateTime {
  return parseNowOverride(nowOverride, date) ?? getRealNowIST(date);
}

export function getDayPhase(nowIST: ISTDateTime): PhaseConfig {
  const m = nowIST.totalMinutes;
  if (m >= 5 * 60 && m < 7 * 60) return PHASES.earlyMorning;
  if (m >= 7 * 60 && m < 12 * 60) return PHASES.morning;
  if (m >= 12 * 60 && m < 16 * 60) return PHASES.afternoon;
  if (m >= 16 * 60 && m < 19 * 60) return PHASES.evening;
  return PHASES.night;
}

export type SkyTone = "dark" | "light";

export interface SkyBlend {
  from: PhaseConfig;
  to: PhaseConfig;
  t: number; // 0..1 during the last 30 minutes of `from`
  skyTone: SkyTone;
}

export function getSkyBlend(nowIST: ISTDateTime): SkyBlend {
  const from = getDayPhase(nowIST);
  const m = nowIST.totalMinutes;
  let minutesLeft: number;

  if (from.id === "night") {
    // Night runs 19:00 (1140) -> 05:00 (300)
    minutesLeft = m >= 19 * 60 ? 24 * 60 - m + 5 * 60 : 5 * 60 - m;
  } else {
    minutesLeft = from.endMin - m;
  }

  if (minutesLeft <= 30 && minutesLeft > 0) {
    const to = PHASES[from.nextPhase];
    const t = Math.min(1, Math.max(0, (30 - minutesLeft) / 30));
    const skyTone: SkyTone =
      from.isNight !== to.isNight && t >= 0.5
        ? to.isNight
          ? "dark"
          : "light"
        : from.isNight
          ? "dark"
          : "light";
    return { from, to, t, skyTone };
  }

  return {
    from,
    to: from,
    t: 0,
    skyTone: from.isNight ? "dark" : "light",
  };
}

export type SupportAvailabilityState =
  | "open"
  | "before-open"
  | "just-closed"
  | "after-hours"
  | "rest-day";

export type TodayPillState =
  | "open"
  | "beforeOpen"
  | "closedDay"
  | "restDay";

export interface SupportStatus {
  isOpen: boolean;
  isOpenDay: boolean;
  isSaturdayAfterClose: boolean;
  state: SupportAvailabilityState;
  countdownLabel: "CLOSES IN" | "OPENS IN";
  minutesUntil: number;
  countdownText: string;
  todayIndex: number; // 0..6 (Sun..Sat)
  pillState: TodayPillState;
  dayName: string;
  formattedTimeIST: string;
  timeNumeric: string;
  timePeriod: "AM" | "PM";
  nextOpenWhen: "today" | "tomorrow" | "on Monday";
}

export function isOpenDay(dayOfWeek: number): boolean {
  return (SUPPORT_OPEN_DAYS as readonly number[]).includes(dayOfWeek);
}

export function formatDuration(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (hours > 0 && mins > 0) return `${hours} h ${mins} min`;
  if (hours > 0) return `${hours} h`;
  return `${mins} min`;
}

export function formatTime12h(hour: number, minute: number): string {
  const period = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const mm = String(minute).padStart(2, "0");
  return `${h12}:${mm} ${period}`;
}

export function getSupportStatus(nowIST: ISTDateTime): SupportStatus {
  const isHolidayToday = Boolean(
    nowIST.dateStr && (siteConfig.holidays ?? []).includes(nowIST.dateStr),
  );
  const openDayToday = isOpenDay(nowIST.dayOfWeek) && !isHolidayToday;
  const m = nowIST.totalMinutes;
  const isOpen = openDayToday && m >= SUPPORT_OPEN_MIN && m < SUPPORT_CLOSE_MIN;

  let state: SupportAvailabilityState;
  let pillState: TodayPillState;
  let minutesUntil: number;
  let nextOpenDayIndex = nowIST.dayOfWeek;

  if (isOpen) {
    state = "open";
    pillState = "open";
    minutesUntil = SUPPORT_CLOSE_MIN - m;
  } else if (openDayToday && m < SUPPORT_OPEN_MIN) {
    state = "before-open";
    pillState = "beforeOpen";
    minutesUntil = SUPPORT_OPEN_MIN - m;
  } else {
    if (!openDayToday) {
      state = "rest-day";
      pillState = "restDay";
    } else if (m < SUPPORT_CLOSE_MIN + 90) {
      state = "just-closed";
      pillState = "closedDay";
    } else {
      state = "after-hours";
      pillState = "closedDay";
    }

    // Find next open day for countdown & wording
    let daysAhead = 1;
    while (!isOpenDay((nowIST.dayOfWeek + daysAhead) % 7) && daysAhead < 7) {
      daysAhead++;
    }
    nextOpenDayIndex = (nowIST.dayOfWeek + daysAhead) % 7;
    minutesUntil = daysAhead * 24 * 60 - m + SUPPORT_OPEN_MIN;
  }

  const period: "AM" | "PM" = nowIST.hour >= 12 ? "PM" : "AM";
  const h12 = nowIST.hour % 12 === 0 ? 12 : nowIST.hour % 12;
  const timeNumeric = `${h12}:${String(nowIST.minute).padStart(2, "0")}`;
  const isSaturdayAfterClose =
    nowIST.dayOfWeek === 6 && m >= SUPPORT_CLOSE_MIN;
  const nextOpenWhen: "today" | "tomorrow" | "on Monday" =
    state === "before-open"
      ? "today"
      : nextOpenDayIndex === 1 &&
          (nowIST.dayOfWeek === 6 || nowIST.dayOfWeek === 0)
        ? "on Monday"
        : "tomorrow";

  return {
    isOpen,
    isOpenDay: openDayToday,
    isSaturdayAfterClose,
    state,
    countdownLabel: isOpen ? "CLOSES IN" : "OPENS IN",
    minutesUntil,
    countdownText: formatDuration(minutesUntil),
    todayIndex: nowIST.dayOfWeek,
    pillState,
    dayName: WEEKDAY_NAMES[nowIST.dayOfWeek],
    formattedTimeIST: `${formatTime12h(nowIST.hour, nowIST.minute)} IST`,
    timeNumeric,
    timePeriod: period,
    nextOpenWhen,
  };
}
