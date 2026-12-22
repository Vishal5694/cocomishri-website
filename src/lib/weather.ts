export type WeatherKind = "clear" | "cloudy" | "fog" | "rain" | "storm";

export interface WeatherData {
  kind: WeatherKind;
  tempC?: number;
  label?: string;
  updatedAt?: string;
  isLive?: boolean;
}

const VALID_KINDS = new Set<WeatherKind>([
  "clear",
  "cloudy",
  "fog",
  "rain",
  "storm",
]);

export function isWeatherKind(value: string | null | undefined): value is WeatherKind {
  return Boolean(value && VALID_KINDS.has(value as WeatherKind));
}

const WEATHER_FETCH_TIMEOUT_MS = 5000;
const WEATHER_CACHE_KEY = "cm-weather";
const WEATHER_CACHE_TTL_MS = 30 * 60 * 1000;

interface CachedWeather {
  kind: WeatherKind;
  tempC?: number;
  updatedAt: string;
}

function readCachedWeather(): WeatherData | null {
  try {
    const raw = window.localStorage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedWeather>;
    if (!isWeatherKind(parsed.kind) || typeof parsed.updatedAt !== "string") {
      return null;
    }
    const ageMs = Date.now() - new Date(parsed.updatedAt).getTime();
    if (!Number.isFinite(ageMs) || ageMs < 0 || ageMs >= WEATHER_CACHE_TTL_MS) {
      return null;
    }
    const tempC =
      typeof parsed.tempC === "number" && Number.isFinite(parsed.tempC)
        ? Math.round(parsed.tempC)
        : undefined;
    return {
      kind: parsed.kind,
      tempC,
      updatedAt: parsed.updatedAt,
      isLive: true,
    };
  } catch {
    return null;
  }
}

function writeCachedWeather(payload: CachedWeather): void {
  try {
    window.localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export async function getWeather(): Promise<WeatherData | null> {
  // Later at launch: NEXT_PUBLIC_WEATHER_URL will point to the Supabase function.
  const endpoint = process.env.NEXT_PUBLIC_WEATHER_URL?.trim();
  if (!endpoint) {
    return null;
  }

  const cached = readCachedWeather();
  if (cached) {
    return cached;
  }

  const controller = new AbortController();
  const timer = window.setTimeout(
    () => controller.abort(),
    WEATHER_FETCH_TIMEOUT_MS,
  );

  try {
    const res = await fetch(endpoint, {
      method: "GET",
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (!res.ok || res.status === 204) {
      return null;
    }

    const data = await res.json();
    const kind = typeof data?.kind === "string" ? data.kind.toLowerCase() : "";
    if (!isWeatherKind(kind)) {
      return null;
    }

    const rawTemp = Number(data?.tempC);
    const tempC = Number.isFinite(rawTemp) ? Math.round(rawTemp) : undefined;
    const updatedAt =
      typeof data?.updatedAt === "string"
        ? data.updatedAt
        : new Date().toISOString();

    writeCachedWeather({ kind, tempC, updatedAt });

    return {
      kind,
      tempC,
      updatedAt,
      isLive: true,
    };
  } catch {
    window.clearTimeout(timer);
    return null;
  }
}

export function parseWeatherPreview(
  search: string
): WeatherData | null {
  if (process.env.NEXT_PUBLIC_SHOW_SAMPLE_IMAGES !== "true") {
    return null;
  }
  const params = new URLSearchParams(search);
  const rawKind = params.get("weather")?.trim().toLowerCase();
  if (!isWeatherKind(rawKind)) {
    return null;
  }

  const rawTemp = params.get("temp");
  let tempC: number | undefined;
  if (rawTemp !== null && rawTemp.trim() !== "") {
    const parsed = Number(rawTemp);
    if (Number.isFinite(parsed)) {
      tempC = Math.round(parsed);
    }
  }

  return {
    kind: rawKind,
    tempC,
    isLive: false,
  };
}
