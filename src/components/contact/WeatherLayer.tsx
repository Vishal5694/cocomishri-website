"use client";

import type * as React from "react";
import { Cloud } from "@/components/contact/Cloud";
import type { WeatherKind } from "@/lib/weather";

interface WeatherLayerProps {
  weather: WeatherKind;
  isNight: boolean;
}

interface CloudSpec {
  id: number;
  top: string;
  left: string;
  width: number;
  phoneWidth: number;
  duration: number;
  delay: number;
  phoneHide?: boolean;
}

const CLOUDY_CLOUDS: CloudSpec[] = [
  { id: 1, top: "4%", left: "-3%", width: 260, phoneWidth: 120, duration: 54, delay: -8 },
  { id: 2, top: "11%", left: "22%", width: 310, phoneWidth: 140, duration: 64, delay: -20 },
  { id: 3, top: "3%", left: "48%", width: 240, phoneWidth: 110, duration: 58, delay: -14, phoneHide: true },
  { id: 4, top: "15%", left: "70%", width: 280, phoneWidth: 120, duration: 50, delay: -30, phoneHide: true },
  { id: 5, top: "20%", left: "6%", width: 210, phoneWidth: 100, duration: 68, delay: -40, phoneHide: true },
];

const STORM_CLOUDS: CloudSpec[] = [
  { id: 1, top: "2%", left: "-5%", width: 300, phoneWidth: 135, duration: 40, delay: -5 },
  { id: 2, top: "9%", left: "20%", width: 350, phoneWidth: 150, duration: 48, delay: -16 },
  { id: 3, top: "2%", left: "46%", width: 280, phoneWidth: 125, duration: 44, delay: -12, phoneHide: true },
  { id: 4, top: "13%", left: "68%", width: 320, phoneWidth: 135, duration: 38, delay: -24, phoneHide: true },
  { id: 5, top: "18%", left: "4%", width: 250, phoneWidth: 115, duration: 50, delay: -28, phoneHide: true },
];

const FOG_BANDS = [
  { id: 1, top: "16%", left: "-15%", width: "130%", height: 110, duration: 46, delay: -6 },
  { id: 2, top: "44%", left: "-10%", width: "125%", height: 130, duration: 56, delay: -22 },
  { id: 3, top: "70%", left: "-18%", width: "135%", height: 120, duration: 50, delay: -14 },
];

interface RainStreak {
  id: number;
  left: string;
  top: string;
  height: number;
  duration: number;
  delay: number;
  opacity: number;
  phoneHide: boolean;
}

// Deterministic pseudo-random generator for SSR/client hydration consistency
function makeRainStreaks(count: number, seedOffset: number): RainStreak[] {
  const streaks: RainStreak[] = [];
  for (let i = 0; i < count; i++) {
    const s1 = Math.sin((i + 1 + seedOffset) * 12.9898) * 43758.5453;
    const r1 = s1 - Math.floor(s1);
    const s2 = Math.sin((i + 1 + seedOffset) * 78.233) * 43758.5453;
    const r2 = s2 - Math.floor(s2);
    const s3 = Math.sin((i + 1 + seedOffset) * 39.425) * 43758.5453;
    const r3 = s3 - Math.floor(s3);
    const s4 = Math.sin((i + 1 + seedOffset) * 93.137) * 43758.5453;
    const r4 = s4 - Math.floor(s4);

    streaks.push({
      id: i,
      left: `${(r1 * 112 - 6).toFixed(2)}%`,
      top: `${(r2 * 100 - 15).toFixed(2)}%`,
      height: Math.round(14 + r3 * 14), // 14-28px
      duration: Number((0.8 + r4 * 0.6).toFixed(2)), // 0.8-1.4s
      delay: Number((-r2 * 1.4).toFixed(2)),
      opacity: Number((0.32 + r3 * 0.35).toFixed(2)),
      phoneHide: i % 2 === 1,
    });
  }
  return streaks;
}

const RAIN_STREAKS = makeRainStreaks(90, 0);
const STORM_STREAKS = makeRainStreaks(130, 200);

export default function WeatherLayer({ weather, isNight }: WeatherLayerProps) {
  const isCloudy = weather === "cloudy";
  const isFog = weather === "fog";
  const isRain = weather === "rain";
  const isStorm = weather === "storm";

  const showGreyClouds = isCloudy || isRain;

  const greyCloudColor = isNight ? "rgba(107, 74, 53, 0.35)" : "#E6DDD6";
  const stormCloudColor = isNight ? "rgba(43, 20, 3, 0.6)" : "#C8BDB6";
  const streakColor = isNight ? "rgba(244, 234, 221, 0.42)" : "rgba(107, 74, 53, 0.38)";

  return (
    <div
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
      aria-hidden="true"
    >
      <style>{`
        @keyframes cm-weather-drift {
          0% { transform: translate3d(-16px, 0, 0); }
          50% { transform: translate3d(18px, 0, 0); }
          100% { transform: translate3d(-16px, 0, 0); }
        }
        @keyframes cm-fog-drift {
          0% { transform: translate3d(-3%, 0, 0); }
          50% { transform: translate3d(3%, 0, 0); }
          100% { transform: translate3d(-3%, 0, 0); }
        }
        @keyframes cm-rain-fall {
          0% { transform: translate3d(0, -18vh, 0) rotate(12deg); }
          100% { transform: translate3d(-24px, 110vh, 0) rotate(12deg); }
        }
        .cm-weather-cloud {
          animation: cm-weather-drift var(--dur, 48s) ease-in-out var(--delay, 0s) infinite;
        }
        .cm-weather-fog {
          animation: cm-fog-drift var(--dur, 50s) ease-in-out var(--delay, 0s) infinite;
        }
        .cm-weather-streak {
          animation: cm-rain-fall var(--dur, 1s) linear var(--delay, 0s) infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .cm-weather-cloud,
          .cm-weather-fog {
            animation: none !important;
          }
          .cm-weather-streak {
            animation: none !important;
            transform: rotate(12deg) !important;
            opacity: 0.5 !important;
          }
        }
      `}</style>

      {/* Cloudy & Rain clouds */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{ opacity: showGreyClouds ? 1 : 0 }}
      >
        {CLOUDY_CLOUDS.map((c) => (
          <div
            key={c.id}
            className={`cm-weather-cloud absolute ${c.phoneHide ? "hidden md:block" : ""}`}
            style={
              {
                top: c.top,
                left: c.left,
                "--dur": `${c.duration}s`,
                "--delay": `${c.delay}s`,
              } as React.CSSProperties
            }
          >
            <div className="hidden md:block">
              <Cloud
                width={c.width}
                color={greyCloudColor}
                opacity={0.95}
                shadow={!isNight}
              />
            </div>
            {!c.phoneHide ? (
              <div className="md:hidden">
                <Cloud
                  width={c.phoneWidth}
                  color={greyCloudColor}
                  opacity={0.95}
                  shadow={!isNight}
                />
              </div>
            ) : null}
          </div>
        ))}
      </div>

      {/* Fog layer (blurred soft bands, no clouds) */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{ opacity: isFog ? 1 : 0 }}
      >
        {FOG_BANDS.map((band) => (
          <div
            key={band.id}
            className="cm-weather-fog absolute rounded-full"
            style={
              {
                top: band.top,
                left: band.left,
                width: band.width,
                height: band.height,
                backgroundColor: isNight ? "rgba(244, 234, 221, 0.14)" : "rgba(255, 255, 255, 0.55)",
                filter: "blur(18px)",
                "--dur": `${band.duration}s`,
                "--delay": `${band.delay}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Rain streaks (sit in front of clouds) */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{ opacity: isRain ? 1 : 0 }}
      >
        {RAIN_STREAKS.map((s) => (
          <span
            key={s.id}
            className={`cm-weather-streak absolute block w-[1.5px] rounded-full ${s.phoneHide ? "hidden md:block" : ""}`}
            style={
              {
                left: s.left,
                top: s.top,
                height: s.height,
                backgroundColor: streakColor,
                opacity: s.opacity,
                "--dur": `${s.duration}s`,
                "--delay": `${s.delay}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Storm layer (darker clouds + heavier rain streaks in front, no lightning) */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{ opacity: isStorm ? 1 : 0 }}
      >
        {STORM_CLOUDS.map((c) => (
          <div
            key={c.id}
            className={`cm-weather-cloud absolute ${c.phoneHide ? "hidden md:block" : ""}`}
            style={
              {
                top: c.top,
                left: c.left,
                "--dur": `${c.duration}s`,
                "--delay": `${c.delay}s`,
              } as React.CSSProperties
            }
          >
            <div className="hidden md:block">
              <Cloud
                width={c.width}
                color={stormCloudColor}
                opacity={0.95}
                shadow={!isNight}
              />
            </div>
            {!c.phoneHide ? (
              <div className="md:hidden">
                <Cloud
                  width={c.phoneWidth}
                  color={stormCloudColor}
                  opacity={0.95}
                  shadow={!isNight}
                />
              </div>
            ) : null}
          </div>
        ))}
        {STORM_STREAKS.map((s) => (
          <span
            key={s.id}
            className={`cm-weather-streak absolute block w-[1.5px] rounded-full ${s.phoneHide ? "hidden md:block" : ""}`}
            style={
              {
                left: s.left,
                top: s.top,
                height: s.height,
                backgroundColor: streakColor,
                opacity: s.opacity,
                "--dur": `${s.duration}s`,
                "--delay": `${s.delay}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
