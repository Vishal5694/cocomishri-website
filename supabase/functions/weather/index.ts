// PARKED – use at launch
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type WeatherKind = "clear" | "cloudy" | "fog" | "rain" | "storm";

interface WeatherCacheRow {
  id: string;
  kind: string;
  temp_c: number;
  label: string | null;
  fetched_at: string;
}

const CACHE_ID = "faridabad";
const CACHE_TTL_MS = 30 * 60 * 1000;
const FETCH_TIMEOUT_MS = 5000;

const DEFAULT_ORIGINS = [
  "https://vishal5694.github.io",
  "http://localhost:3000",
];

const LABELS: Record<WeatherKind, string> = {
  clear: "Clear",
  cloudy: "Cloudy",
  fog: "Foggy",
  rain: "Rainy",
  storm: "Stormy",
};

function getAllowedOrigins(): string[] {
  const extra = (Deno.env.get("ALLOWED_ORIGINS") ?? "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  return [...DEFAULT_ORIGINS, ...extra];
}

function corsHeaders(origin: string | null): Record<string, string> {
  const allowed = getAllowedOrigins();
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    Vary: "Origin",
  };
  if (origin && allowed.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function mapConditionId(id: number): WeatherKind {
  if (id >= 200 && id <= 299) return "storm";
  if ((id >= 300 && id <= 399) || (id >= 500 && id <= 599)) return "rain";
  if (id >= 600 && id <= 699) return "cloudy";
  if (id >= 700 && id <= 799) return "fog";
  if (id === 800 || id === 801) return "clear";
  if (id >= 802 && id <= 804) return "cloudy";
  return "clear";
}

function formatPayload(row: WeatherCacheRow) {
  return {
    kind: row.kind,
    tempC: Math.round(Number(row.temp_c)),
    updatedAt: row.fetched_at,
  };
}

function jsonResponse(
  body: unknown,
  origin: string | null,
  status = 200,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(origin),
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=600",
    },
  });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");

  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: corsHeaders(origin),
    });
  }

  if (req.method !== "GET") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: corsHeaders(origin),
    });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const openWeatherKey = Deno.env.get("OPENWEATHER_API_KEY");

  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(null, {
      status: 204,
      headers: corsHeaders(origin),
    });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  // 1. Read cached row
  let cachedRow: WeatherCacheRow | null = null;
  try {
    const { data } = await supabase
      .from("weather_cache")
      .select("id, kind, temp_c, label, fetched_at")
      .eq("id", CACHE_ID)
      .maybeSingle();
    if (data) {
      cachedRow = data as WeatherCacheRow;
    }
  } catch {
    cachedRow = null;
  }

  // 2. Return cache if < 30 min old
  if (cachedRow) {
    const ageMs = Date.now() - new Date(cachedRow.fetched_at).getTime();
    if (Number.isFinite(ageMs) && ageMs >= 0 && ageMs < CACHE_TTL_MS) {
      return jsonResponse(formatPayload(cachedRow), origin);
    }
  }

  // 3. Fetch fresh weather from OpenWeather (5s timeout)
  if (!openWeatherKey) {
    if (cachedRow) {
      return jsonResponse(formatPayload(cachedRow), origin);
    }
    return new Response(null, {
      status: 204,
      headers: corsHeaders(origin),
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const url =
      `https://api.openweathermap.org/data/2.5/weather?lat=28.41&lon=77.32&units=metric&appid=${encodeURIComponent(openWeatherKey)}`;
    const owRes = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!owRes.ok) {
      throw new Error(`OpenWeather HTTP ${owRes.status}`);
    }

    const owData = await owRes.json();
    const conditionId = Number(owData?.weather?.[0]?.id ?? 800);
    const rawTemp = Number(owData?.main?.temp);

    if (!Number.isFinite(rawTemp)) {
      throw new Error("Invalid temperature");
    }

    const kind = mapConditionId(conditionId);
    const tempC = Math.round(rawTemp);
    const label = LABELS[kind];
    const nowIso = new Date().toISOString();

    const freshRow: WeatherCacheRow = {
      id: CACHE_ID,
      kind,
      temp_c: tempC,
      label,
      fetched_at: nowIso,
    };

    await supabase.from("weather_cache").upsert(freshRow, { onConflict: "id" });

    return jsonResponse(formatPayload(freshRow), origin);
  } catch {
    clearTimeout(timer);
    if (cachedRow) {
      return jsonResponse(formatPayload(cachedRow), origin);
    }
    return new Response(null, {
      status: 204,
      headers: corsHeaders(origin),
    });
  }
});
