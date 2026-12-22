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

export async function getWeather(): Promise<WeatherData | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!supabaseUrl) {
    return null;
  }

  const endpoint = `${supabaseUrl.replace(/\/+$/, "")}/functions/v1/weather`;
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
      typeof data?.updatedAt === "string" ? data.updatedAt : undefined;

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
