"use client";

import Image from "next/image";
import { asset } from "@/lib/asset";
import type { ISTDateTime, PhaseConfig, SupportStatus } from "@/lib/hours";
import { contactPageContent } from "@/content/pages/contact";
import { cn } from "@/lib/utils";

interface HoursDialProps {
  nowIST: ISTDateTime | null;
  status: SupportStatus | null;
  phase: PhaseConfig;
}

const SIZE = 300;
const CX = SIZE / 2;
const CY = SIZE / 2;
const R = SIZE / 2 - 22; // 128

function hourToPoint(hour: number, radius: number = R): { x: number; y: number } {
  const angle = (hour / 24) * 2 * Math.PI;
  return {
    x: CX - radius * Math.sin(angle),
    y: CY + radius * Math.cos(angle),
  };
}

function arcPath(startHour: number, endHour: number, radius: number = R): string {
  const start = hourToPoint(startHour, radius);
  const end = hourToPoint(endHour, radius);
  const span = ((endHour - startHour) % 24 + 24) % 24;
  const largeArc = span > 12 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

const TICKS = Array.from({ length: 24 }, (_, h) => {
  const isMajor = h % 6 === 0;
  const inner = hourToPoint(h, isMajor ? R - 13 : R - 9);
  const outer = hourToPoint(h, R - 5);
  return { h, isMajor, inner, outer };
});

export function HoursDial({ nowIST, status, phase }: HoursDialProps) {
  const dialCopy = contactPageContent.hero.dial;
  const isNight = phase.isNight;
  const isHydrated = Boolean(nowIST && status);

  const trackColor = isNight ? "rgba(252,248,242,0.18)" : "#F4EADD";
  const nightBandColor = isNight
    ? "rgba(252,248,242,0.10)"
    : "rgba(69,33,4,0.12)";
  const daylightBandColor = "rgba(233,180,76,0.22)";
  const openBandColor = isNight ? "#B9C29A" : "#56633A";
  const tickLabelColor = isNight ? "#E3CFB6" : "#8C6B55";
  const tickColor = isNight
    ? "rgba(227,207,182,0.45)"
    : "rgba(140,107,85,0.4)";

  const markerPoint = nowIST ? hourToPoint(nowIST.fractionalHour, R) : null;
  const showOpenBand = status ? status.isOpenDay : true;

  const countdownLabel = !isHydrated
    ? dialCopy.neutralLabel
    : status!.isOpen
      ? dialCopy.closesIn
      : dialCopy.opensIn;

  const countdownValue = !isHydrated
    ? dialCopy.neutralValue
    : status!.countdownText;

  const labelColorClass = !isHydrated
    ? "text-cocoa-700"
    : status!.isOpen
      ? isNight
        ? "text-[#B9C29A]"
        : "text-sage-700"
      : isNight
        ? "text-blush-500"
        : "text-blush-700";

  return (
    <div
      className={cn(
        "w-full md:w-[440px] rounded-[28px] pt-[24px] px-[26px] pb-[22px] border transition-colors duration-300",
        isNight
          ? "bg-cream-50/[0.07] border-cream-50/[0.14]"
          : "bg-white/[0.82] border-white/90 backdrop-blur-[10px] shadow-[0_40px_70px_-44px_rgba(69,33,4,0.5)]"
      )}
    >
      {/* Dial container */}
      <div className="relative mx-auto w-[230px] h-[230px] md:w-[300px] md:h-[300px]">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="w-full h-full overflow-visible"
          aria-hidden="true"
        >
          {/* 1. Full circle track */}
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            stroke={trackColor}
            strokeWidth={14}
          />

          {/* 2. Night band: 18:00 -> 06:00 */}
          <path
            d={arcPath(18, 6)}
            fill="none"
            stroke={nightBandColor}
            strokeWidth={14}
            strokeLinecap="round"
          />

          {/* 3. Daylight band: 06:00 -> 18:00 */}
          <path
            d={arcPath(6, 18)}
            fill="none"
            stroke={daylightBandColor}
            strokeWidth={14}
            strokeLinecap="round"
          />

          {/* 4. Open-hours band: 09:00 -> 18:00 on open days */}
          {showOpenBand ? (
            <path
              d={arcPath(9, 18)}
              fill="none"
              stroke={openBandColor}
              strokeWidth={14}
              strokeLinecap="round"
            />
          ) : null}

          {/* 5. 24 ticks */}
          {TICKS.map((t) => (
            <line
              key={t.h}
              x1={t.inner.x}
              y1={t.inner.y}
              x2={t.outer.x}
              y2={t.outer.y}
              stroke={t.isMajor ? tickLabelColor : tickColor}
              strokeWidth={t.isMajor ? 2 : 1}
              strokeLinecap="round"
            />
          ))}

          {/* 6. Cardinal hour labels */}
          <text
            x={CX}
            y={CY + R + 19}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill={tickLabelColor}
            className="font-body"
          >
            {dialCopy.tickLabels.midnight}
          </text>
          <text
            x={CX - R - 13}
            y={CY + 4}
            textAnchor="end"
            fontSize="11"
            fontWeight="700"
            fill={tickLabelColor}
            className="font-body"
          >
            {dialCopy.tickLabels.sunrise}
          </text>
          <text
            x={CX}
            y={CY - R - 12}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill={tickLabelColor}
            className="font-body"
          >
            {dialCopy.tickLabels.noon}
          </text>
          <text
            x={CX + R + 13}
            y={CY + 4}
            textAnchor="start"
            fontSize="11"
            fontWeight="700"
            fill={tickLabelColor}
            className="font-body"
          >
            {dialCopy.tickLabels.sunset}
          </text>

          {/* 7. Current IST time marker */}
          {markerPoint ? (
            isNight ? (
              <g>
                <defs>
                  <mask id="cm-dial-moon-crescent">
                    <rect
                      x={markerPoint.x - 12}
                      y={markerPoint.y - 12}
                      width={24}
                      height={24}
                      fill="white"
                    />
                    <circle
                      cx={markerPoint.x + 4}
                      cy={markerPoint.y - 2}
                      r={7.5}
                      fill="black"
                    />
                  </mask>
                </defs>
                <circle
                  cx={markerPoint.x}
                  cy={markerPoint.y}
                  r={17}
                  fill="#452104"
                  stroke="#F4EADD"
                  strokeWidth={2}
                />
                <circle
                  cx={markerPoint.x}
                  cy={markerPoint.y}
                  r={9}
                  fill="#F4EADD"
                  mask="url(#cm-dial-moon-crescent)"
                />
              </g>
            ) : (
              <g>
                <circle
                  cx={markerPoint.x}
                  cy={markerPoint.y}
                  r={24}
                  fill={phase.sunColor}
                  fillOpacity={0.25}
                />
                <circle
                  cx={markerPoint.x}
                  cy={markerPoint.y}
                  r={14}
                  fill={phase.sunColor}
                  stroke="#FFFFFF"
                  strokeWidth={3}
                />
              </g>
            )
          ) : null}
        </svg>

        {/* Centre overlay: mascot + countdown */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
          <Image
            src={asset("/brand/mascot.svg")}
            alt={dialCopy.mascotAlt}
            width={92}
            height={92}
            className={cn(
              "w-[70px] h-[70px] md:w-[92px] md:h-[92px] object-contain mb-1.5",
              isNight && "brightness-[0.8]"
            )}
          />
          <p
            className={cn(
              "font-body font-bold text-[12px] tracking-[0.12em] uppercase leading-tight",
              labelColorClass
            )}
          >
            {countdownLabel}
          </p>
          <p
            className={cn(
              "font-heading font-normal text-[22px] md:text-[28px] leading-[1.15] mt-0.5 tabular-nums",
              isNight ? "text-cream-50" : "text-cocoa-900"
            )}
          >
            {countdownValue}
          </p>
        </div>
      </div>

      {/* Legend */}
      <div
        className={cn(
          "mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[12px] font-body",
          isNight ? "text-sand-300" : "text-cocoa-700"
        )}
      >
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block w-3 h-1.5 rounded-full"
            style={{ backgroundColor: openBandColor }}
          />
          <span>{dialCopy.legendOpen}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block w-3 h-1.5 rounded-full"
            style={{ backgroundColor: "#E9B44C" }}
          />
          <span>{dialCopy.legendDaylight}</span>
        </span>
      </div>

      {/* Day pills */}
      <div
        className="mt-4 grid grid-cols-7 gap-[5px]"
        aria-label="Support days"
      >
        {dialCopy.days.map((d) => {
          const isActive = status
            ? status.activeDayIndex === d.dayOfWeek
            : d.dayOfWeek >= 1 && d.dayOfWeek <= 6;
          const isSunday = d.dayOfWeek === 0;
          return (
            <div
              key={d.label}
              className={cn(
                "rounded-[12px] py-[9px] px-0 flex flex-col items-center justify-center text-center leading-tight transition-colors",
                isActive && !isSunday
                  ? isNight
                    ? "bg-[#B9C29A] text-cocoa-900"
                    : "bg-sage-700 text-cream-50"
                  : isActive && isSunday
                    ? isNight
                      ? "bg-blush-500 text-cocoa-900"
                      : "bg-blush-700 text-cream-50"
                    : isSunday
                      ? isNight
                        ? "bg-cream-50/[0.06] text-blush-500"
                        : "bg-sand-100 text-blush-700"
                      : isNight
                        ? "bg-cream-50/10 text-sand-300"
                        : "bg-sage-100 text-cocoa-900"
              )}
            >
              <span className="font-body font-bold text-[12px]">
                {d.label}
              </span>
              <span className="font-body text-[10.5px] mt-0.5 opacity-90">
                {d.hours}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
