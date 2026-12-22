export type WeatherKind = "clear" | "cloudy" | "fog" | "rain" | "storm";

export interface WeatherData {
  kind: WeatherKind;
  tempC?: number;
  label?: string;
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

// TODO: Later: call our own server route (Supabase Edge Function) that fetches
// Faridabad weather every 30 min and caches it. API key stays server-side only,
// never NEXT_PUBLIC_.
export async function getWeather(): Promise<WeatherData | null> {
  return null;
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
  };
}
