import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const PORT = 8787;
const ALLOWED_ORIGIN = "http://localhost:3000";
const CACHE_TTL_MS = 30 * 60 * 1000;
const FETCH_TIMEOUT_MS = 5000;

function readEnvLocalKey(keyName) {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return "";
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const k = line.slice(0, eqIdx).trim();
    if (k !== keyName) continue;
    let v = line.slice(eqIdx + 1).trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    return v.trim();
  }
  return "";
}

function mapConditionId(id) {
  if (id >= 200 && id <= 299) return "storm";
  if ((id >= 300 && id <= 399) || (id >= 500 && id <= 599)) return "rain";
  if (id >= 600 && id <= 699) return "cloudy";
  if (id >= 700 && id <= 799) return "fog";
  if (id === 800 || id === 801) return "clear";
  if (id >= 802 && id <= 804) return "cloudy";
  return "clear";
}

function corsHeaders(origin) {
  const headers = {
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
  if (origin === ALLOWED_ORIGIN) {
    headers["Access-Control-Allow-Origin"] = ALLOWED_ORIGIN;
  }
  return headers;
}

const apiKey = readEnvLocalKey("OPENWEATHER_API_KEY");
if (!apiKey) {
  console.error("OPENWEATHER_API_KEY missing in .env.local");
  process.exit(1);
}

let cached = null;
let cachedAt = 0;

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin;
  const headers = corsHeaders(origin);
  const reqUrl = new URL(req.url ?? "/", `http://localhost:${PORT}`);

  if (req.method === "OPTIONS" && reqUrl.pathname === "/weather") {
    res.writeHead(204, headers);
    res.end();
    return;
  }

  if (reqUrl.pathname !== "/weather") {
    res.writeHead(404, headers);
    res.end();
    return;
  }

  if (req.method !== "GET") {
    res.writeHead(405, headers);
    res.end();
    return;
  }

  if (cached && Date.now() - cachedAt < CACHE_TTL_MS) {
    res.writeHead(200, {
      ...headers,
      "Content-Type": "application/json",
    });
    res.end(JSON.stringify(cached));
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const owUrl =
      `https://api.openweathermap.org/data/2.5/weather?lat=28.41&lon=77.32&units=metric&appid=${encodeURIComponent(apiKey)}`;
    const owRes = await fetch(owUrl, { signal: controller.signal });
    clearTimeout(timer);

    if (!owRes.ok) {
      throw new Error(`HTTP ${owRes.status}`);
    }

    const owData = await owRes.json();
    const conditionId = Number(owData?.weather?.[0]?.id ?? 800);
    const rawTemp = Number(owData?.main?.temp);
    if (!Number.isFinite(rawTemp)) {
      throw new Error("Invalid temp");
    }

    const payload = {
      kind: mapConditionId(conditionId),
      tempC: Math.round(rawTemp),
      updatedAt: new Date().toISOString(),
    };

    cached = payload;
    cachedAt = Date.now();

    res.writeHead(200, {
      ...headers,
      "Content-Type": "application/json",
    });
    res.end(JSON.stringify(payload));
  } catch {
    clearTimeout(timer);
    res.writeHead(204, headers);
    res.end();
  }
});

server.listen(PORT, () => {
  console.log(`Local weather helper listening on http://localhost:${PORT}/weather`);
});
