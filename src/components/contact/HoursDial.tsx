"use client";

import Image from "next/image";
import { asset } from "@/lib/asset";
import type {
  ISTDateTime,
  PhaseConfig,
  SkyTone,
  SupportStatus,
} from "@/lib/hours";
import { contactPageContent } from "@/content/pages/contact";
import { cn } from "@/lib/utils";

interface HoursDialProps {
  nowIST: ISTDateTime | null;
  status: SupportStatus | null;
  phase: PhaseConfig;
  skyTone: SkyTone;
}

const SIZE = 300;
const CX = SIZE / 2;
const CY = SIZE / 2;
const R = SIZE / 2 - 30; // 120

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
  if (span === 0) return "";
  const largeArc = span > 12 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

const OPEN_POINT = hourToPoint(9, R);
const CLOSE_POINT = hourToPoint(18, R);
const OPEN_LABEL_POINT = hourToPoint(9, R + 30);
const CLOSE_LABEL_POINT = hourToPoint(18, R + 30);

export function HoursDial({ nowIST, status, phase, skyTone }: HoursDialProps) {
  const dialCopy = contactPageContent.hero.dial;
  const isNight = skyTone === "dark";
  const isHydrated = Boolean(nowIST && status);

  const trackColor = isNight ? "rgba(252,248,242,0.35)" : "#E3CFB6";
  const openDotColor = isNight ? "#B9C29A" : "#56633A";
  const openHoursLabelColor = isNight ? "#E3CFB6" : "#6B4A35";
  const cardinalLabelColor = isNight
    ? "rgba(227,207,182,0.75)"
    : "rgba(140,107,85,0.75)";

  const progressColor = status?.isOpen
    ? "#E9B44C"
    : isNight
      ? "rgba(244,234,221,0.9)"
      : "#D4917F";

  let progressD = "";
  if (nowIST && status) {
    const startHour = status.isOpen ? 9 : status.isOpenDay ? 18 : 0;
    progressD = arcPath(startHour, nowIST.fractionalHour, R);
  }

  const markerDeg = nowIST ? (nowIST.fractionalHour / 24) * 360 : 0;
  const showOpenMarks = status ? status.isOpenDay : true;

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
        "w-full md:w-[440px] rounded-[28px] pt-[24px] px-[26px] pb-[22px] border transition-colors duration-[600ms] motion-reduce:transition-none",
        isNight
          ? "bg-cream-50/[0.07] border-cream-50/[0.14]"
          : "backdrop-blur-[10px]"
      )}
      style={
        isNight
          ? undefined
          : {
              backgroundColor: "rgba(255, 255, 255, 0.82)",
              border: "1px solid rgba(255, 255, 255, 0.9)",
              boxShadow: "0 40px 70px -44px rgba(69, 33, 4, 0.5)",
            }
      }
    >
      {/* Dial container */}
      <div className="relative mx-auto w-[230px] h-[230px] md:w-[300px] md:h-[300px]">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="w-full h-full overflow-visible"
          aria-hidden="true"
        >
          {/* 1. Dotted full-circle track */}
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            stroke={trackColor}
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray="0.1 9"
          />

          {/* 2. Solid progress arc from last change to now */}
          {progressD ? (
            <path
              d={progressD}
              fill="none"
              stroke={progressColor}
              strokeWidth={3.5}
              strokeLinecap="round"
            />
          ) : null}

          {/* 3. Open-hours dots & labels (9 AM, 6 PM) on open days */}
          {showOpenMarks ? (
            <g>
              <circle
                cx={OPEN_POINT.x}
                cy={OPEN_POINT.y}
                r={5}
                fill={openDotColor}
              />
              <text
                x={OPEN_LABEL_POINT.x}
                y={OPEN_LABEL_POINT.y + 4}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={openHoursLabelColor}
                className="font-body"
              >
                {dialCopy.openLabel}
              </text>

              <circle
                cx={CLOSE_POINT.x}
                cy={CLOSE_POINT.y}
                r={5}
                fill={openDotColor}
              />
              <text
                x={CLOSE_LABEL_POINT.x}
                y={CLOSE_LABEL_POINT.y + 4}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={openHoursLabelColor}
                className="font-body"
              >
                {dialCopy.closeLabel}
              </text>
            </g>
          ) : null}

          {/* 4. Light 12 PM (top) & 12 AM (bottom) labels, 18px outside ring */}
          <text
            x={CX}
            y={CY - R - 18}
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="700"
            fill={cardinalLabelColor}
            className="font-body"
          >
            {dialCopy.tickLabels.noon}
          </text>
          <text
            x={CX}
            y={CY + R + 18}
            textAnchor="middle"
            dominantBaseline="hanging"
            fontSize="10.5"
            fontWeight="700"
            fill={cardinalLabelColor}
            className="font-body"
          >
            {dialCopy.tickLabels.midnight}
          </text>

          {/* 5. Current IST time marker (glides along the ring via rotation) */}
          {nowIST ? (
            <g
              className="motion-reduce:transition-none"
              style={{
                transform: `rotate(${markerDeg}deg)`,
                transformOrigin: `${CX}px ${CY}px`,
                transition: "transform 0.8s ease",
              }}
            >
              {isNight ? (
                <g>
                  <defs>
                    <mask id="cm-dial-moon-crescent">
                      <rect
                        x={CX - 18}
                        y={CY + R - 18}
                        width={36}
                        height={36}
                        fill="white"
                      />
                      <circle
                        cx={CX + 6}
                        cy={CY + R - 3}
                        r={12}
                        fill="black"
                      />
                    </mask>
                  </defs>
                  <circle
                    cx={CX}
                    cy={CY + R}
                    r={24}
                    fill="rgba(252,248,242,0.14)"
                  />
                  <circle
                    cx={CX}
                    cy={CY + R}
                    r={15}
                    fill="#F4EADD"
                    mask="url(#cm-dial-moon-crescent)"
                  />
                </g>
              ) : (
                <g>
                  <circle
                    cx={CX}
                    cy={CY + R}
                    r={26}
                    fill={phase.sunColor}
                    fillOpacity={0.25}
                  />
                  <circle
                    cx={CX}
                    cy={CY + R}
                    r={15}
                    fill={phase.sunColor}
                  />
                </g>
              )}
            </g>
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
              "font-body font-bold text-[12px] tracking-[0.12em] uppercase leading-tight transition-colors duration-[600ms] motion-reduce:transition-none",
              labelColorClass
            )}
          >
            {countdownLabel}
          </p>
          <p
            className={cn(
              "font-heading font-normal text-[22px] md:text-[28px] leading-[1.15] mt-0.5 tabular-nums transition-colors duration-[600ms] motion-reduce:transition-none",
              isNight ? "text-cream-50" : "text-cocoa-900"
            )}
          >
            {countdownValue}
          </p>
        </div>
      </div>

      {/* Legend: only "● Open 9 AM – 6 PM" */}
      <div
        className={cn(
          "mt-5 flex items-center justify-center text-[12px] font-body transition-colors duration-[600ms] motion-reduce:transition-none",
          isNight ? "text-sand-300" : "text-cocoa-700"
        )}
      >
        <span className="inline-flex items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block w-[9px] h-[9px] rounded-full"
            style={{ backgroundColor: openDotColor }}
          />
          <span>{dialCopy.legendOpen}</span>
        </span>
      </div>

      {/* Day pills */}
      <div
        className="mt-4 grid grid-cols-7 gap-[5px]"
        aria-label="Support days"
      >
        {dialCopy.days.map((d) => {
          const isToday = status ? status.todayIndex === d.dayOfWeek : false;
          const isSunday = d.dayOfWeek === 0;
          const pillState = status?.pillState;

          let pillClass: string;
          let todayAriaLabel: string | undefined;

          if (isToday && status && pillState) {
            if (pillState === "open") {
              pillClass = "bg-sage-700 text-cream-50";
              todayAriaLabel = `${status.dayName}, open now`;
            } else if (pillState === "beforeOpen") {
              pillClass = isNight
                ? "bg-cream-50/10 border-2 border-[#B9C29A] text-cream-50"
                : "bg-sage-100 border-2 border-sage-700 text-cocoa-900";
              todayAriaLabel = `${status.dayName}, opens at 9 AM`;
            } else if (pillState === "closedDay") {
              pillClass = isNight
                ? "bg-blush-500 text-cocoa-900"
                : "bg-blush-700 text-cream-50";
              todayAriaLabel = `${status.dayName}, closed for today`;
            } else {
              pillClass = isNight
                ? "bg-blush-500 text-cocoa-900"
                : "bg-blush-700 text-cream-50";
              todayAriaLabel = `${status.dayName}, rest day`;
            }
          } else if (isSunday) {
            pillClass = isNight
              ? "bg-cream-50/[0.06] text-blush-500"
              : "bg-sand-100 text-blush-700";
          } else {
            pillClass = isNight
              ? "bg-cream-50/10 text-sand-300"
              : "bg-sage-100 text-cocoa-900";
          }

          return (
            <div
              key={d.label}
              aria-current={isToday ? "date" : undefined}
              aria-label={todayAriaLabel}
              className={cn(
                "rounded-[12px] py-[9px] px-0 flex flex-col items-center justify-center text-center leading-tight transition-colors duration-[600ms] motion-reduce:transition-none",
                pillClass,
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
