"use client";

import * as React from "react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { DaySky, type SkyBoxBounds } from "@/components/contact/DaySky";
import { HoursDial } from "@/components/contact/HoursDial";
import WeatherLayer from "@/components/contact/WeatherLayer";
import { contactPageContent } from "@/content/pages/contact";
import {
  PHASES,
  getDayPhase,
  getNowIST,
  getSkyBlend,
  getSupportStatus,
  type ISTDateTime,
} from "@/lib/hours";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import {
  getWeather,
  parseWeatherPreview,
  type WeatherData,
} from "@/lib/weather";

const heroCopy = contactPageContent.hero;
const MAPS_URL = siteConfig.mapsUrl;

export function LiveHoursHero() {
  const [nowIST, setNowIST] = React.useState<ISTDateTime | null>(null);
  const [bounds, setBounds] = React.useState<SkyBoxBounds | null>(null);
  const [weather, setWeather] = React.useState<WeatherData | null>(null);

  const sectionRef = React.useRef<HTMLElement>(null);
  const cardWrapRef = React.useRef<HTMLDivElement>(null);
  const greetingRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const readNow = () => {
      const params = new URLSearchParams(window.location.search);
      const override = params.get("now");
      setNowIST(getNowIST(new Date(), override));
    };

    readNow();
    const timer = window.setInterval(readNow, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  React.useEffect(() => {
    let active = true;
    const preview = parseWeatherPreview(window.location.search);
    if (preview) {
      setWeather(preview);
      return;
    }
    if (!siteConfig.weather.enabled) {
      setWeather(null);
      return;
    }

    let lastFetchAt = 0;
    const refresh = () => {
      if (document.visibilityState !== "visible") return;
      lastFetchAt = Date.now();
      getWeather().then((data) => {
        if (active) setWeather(data);
      });
    };

    refresh();

    const interval = window.setInterval(refresh, 30 * 60 * 1000);
    const onVisibility = () => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastFetchAt >= 30 * 60 * 1000
      ) {
        refresh();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  React.useEffect(() => {
    const sec = sectionRef.current;
    const card = cardWrapRef.current;
    const greeting = greetingRef.current;
    if (!sec || !card || !greeting) return;

    const measure = () => {
      const secRect = sec.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const greetingRect = greeting.getBoundingClientRect();
      setBounds({
        sectionWidth: secRect.width,
        sectionHeight: secRect.height,
        cardLeft: cardRect.left - secRect.left,
        cardRight: cardRect.right - secRect.left,
        cardTop: cardRect.top - secRect.top,
        greetingTop: greetingRect.top - secRect.top,
      });
    };

    measure();
    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(sec);
    ro?.observe(card);
    ro?.observe(greeting);
    window.addEventListener("resize", measure);

    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const phase = nowIST ? getDayPhase(nowIST) : PHASES.morning;
  const blend = nowIST
    ? getSkyBlend(nowIST)
    : {
        from: PHASES.morning,
        to: PHASES.morning,
        t: 0,
        skyTone: "light" as const,
      };
  const status = nowIST ? getSupportStatus(nowIST) : null;

  const isNight = blend.skyTone === "dark";
  const isEvening = !isNight && phase.id === "evening";
  const weatherKind = weather?.kind ?? siteConfig.weather.fallback;
  const isMutedDayWeather =
    !isNight &&
    (weatherKind === "fog" ||
      weatherKind === "rain" ||
      weatherKind === "storm");
  const isOpen = Boolean(status?.isOpen);

  const weatherLabel =
    weather?.label ?? heroCopy.weatherLabels[weatherKind];
  const showWeatherChip = weather !== null && weather.tempC !== undefined;

  const greetingText = nowIST ? heroCopy.greetings[phase.id] : heroCopy.eyebrow;

  const stateHeading = !status
    ? null
    : status.state === "just-closed" && status.isSaturdayAfterClose
      ? heroCopy.stateHeadings["just-closed-saturday"]
      : heroCopy.stateHeadings[status.state];

  const stateItalicColor = !status
    ? ""
    : status.state === "open"
      ? isNight
        ? "text-[#B9C29A]"
        : "text-sage-700"
      : status.state === "after-hours"
        ? isNight
          ? "text-blush-500"
          : isEvening || isMutedDayWeather
            ? "text-[#6D2C24]"
            : "text-blush-500"
        : isNight
          ? "text-blush-500"
          : isEvening || isMutedDayWeather
            ? "text-[#6D2C24]"
            : "text-blush-700";

  const bodyText = !status
    ? heroCopy.bodyOpen
    : status.isOpen
      ? heroCopy.bodyOpen
      : `${heroCopy.bodyClosedPrefix} ${status.nextOpenWhen}.`;

  const whatsappHref = `https://wa.me/${siteConfig.whatsapp}`;
  const mailHref = `mailto:${siteConfig.emails.care}`;

  return (
    <section
      ref={sectionRef}
      data-transparent-header={nowIST && isNight ? "dark" : "light"}
      aria-labelledby="contact-hero-heading"
      className="relative -mt-16 lg:-mt-[72px] w-full overflow-hidden md:min-h-[832px] flex items-center"
    >
      <DaySky
        nowIST={nowIST}
        blend={blend}
        bounds={bounds}
        weather={weatherKind}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 top-16 lg:top-[72px] z-[1] overflow-hidden"
      >
        <WeatherLayer
          weather={weatherKind}
          isNight={isNight}
          bounds={
            bounds
              ? {
                  ...bounds,
                  greetingTop: Math.max(
                    0,
                    bounds.greetingTop - (bounds.sectionWidth >= 1024 ? 72 : 64),
                  ),
                  cardTop: Math.max(
                    0,
                    bounds.cardTop - (bounds.sectionWidth >= 1024 ? 72 : 64),
                  ),
                }
              : null
          }
        />
      </div>

      <div className="relative z-10 w-full max-w-[1200px] mx-auto px-6 pt-32 pb-12 md:pt-32 md:pb-16 lg:pt-[136px] lg:pb-16 grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] items-center gap-[30px]">
        {/* Left side */}
        <div className="min-w-0">
          {/* a. Greeting + optional weather chip */}
          <div ref={greetingRef} className="flex flex-wrap items-center gap-2.5">
            <p
              className={cn(
                "font-body font-bold text-[16px] leading-snug transition-colors duration-[600ms] motion-reduce:transition-none",
                isNight
                  ? "text-blush-500"
                  : isEvening || isMutedDayWeather
                    ? "text-[#6D2C24]"
                    : "text-blush-700"
              )}
            >
              {greetingText}
            </p>
            {showWeatherChip ? (
              <span
                className={cn(
                  "inline-flex items-center rounded-full py-[4px] px-[10px] font-body font-bold text-[13px] leading-none transition-colors duration-[600ms] motion-reduce:transition-none",
                  isNight ? "text-sand-100" : "text-cocoa-700"
                )}
                style={{
                  backgroundColor: isNight
                    ? "rgba(252, 248, 242, 0.12)"
                    : "rgba(255, 255, 255, 0.7)",
                }}
              >
                {weatherLabel} · {weather.tempC}°C
              </span>
            ) : null}
          </div>

          {/* b & c. "It's" + BIG TIME (aria-hidden; sr-only full sentence) */}
          {nowIST && status ? (
            <>
              <p className="sr-only">
                {heroCopy.timePrefix} {status.formattedTimeIST} on{" "}
                {status.dayName}
              </p>
              <p
                aria-hidden="true"
                className={cn(
                  "mt-1 font-body text-[19px] transition-colors duration-[600ms] motion-reduce:transition-none",
                  isNight
                    ? "text-sand-300"
                    : isEvening || isMutedDayWeather
                      ? "text-cocoa-900"
                      : "text-cocoa-700"
                )}
              >
                {heroCopy.timePrefix}
              </p>
              <div
                aria-hidden="true"
                className={cn(
                  "mt-1 flex items-baseline gap-[10px] font-heading font-normal leading-[0.9] tabular-nums transition-colors duration-[600ms] motion-reduce:transition-none",
                  isNight ? "text-cream-50" : "text-cocoa-900"
                )}
              >
                <span className="text-[80px] md:text-[132px] tracking-[-0.02em]">
                  {status.timeNumeric}
                </span>
                <span className="text-[28px] md:text-[44px]">
                  {status.timePeriod}
                </span>
              </div>
            </>
          ) : null}

          {/* d. STATE LINE (h1) */}
          <h1
            id="contact-hero-heading"
            className={cn(
              "mt-3 font-heading font-normal text-[24px] md:text-[40px] leading-[1.15] transition-colors duration-[600ms] motion-reduce:transition-none",
              isNight ? "!text-cream-50" : "text-cocoa-900"
            )}
          >
            {stateHeading ? (
              <>
                {stateHeading.prefix}
                <em
                  className={cn(
                    "italic transition-colors duration-[600ms] motion-reduce:transition-none",
                    stateItalicColor
                  )}
                >
                  {stateHeading.italic}
                </em>
              </>
            ) : (
              heroCopy.neutralHeading
            )}
          </h1>

          {/* e. Body copy */}
          <p
            className={cn(
              "mt-3 max-w-[480px] font-body text-[17px] leading-[1.6] transition-colors duration-[600ms] motion-reduce:transition-none",
              isNight
                ? "text-sand-300"
                : isEvening || isMutedDayWeather
                  ? "text-cocoa-900"
                  : "text-cocoa-700"
            )}
          >
            {bodyText}
          </p>

          {/* f. Actions */}
          <div className="mt-6">
            {isOpen ? (
              <div className="grid grid-cols-2 sm:inline-flex items-center gap-2 p-[8px] rounded-[24px] sm:rounded-full bg-[#FFFFFF] shadow-[0_20px_40px_-20px_rgba(69,33,4,0.45)] max-w-full">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-[48px] px-5 rounded-full bg-cocoa-900 text-cream-50 inline-flex items-center justify-center gap-2 font-body font-semibold text-[13.5px] whitespace-nowrap hover:bg-cocoa-700 transition-colors focus-visible:outline-2 focus-visible:outline-cocoa-900 focus-visible:outline-offset-2"
                >
                  <MessageCircle
                    size={17}
                    strokeWidth={1.8}
                    className="text-[#4ADE80] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{heroCopy.actions.whatsappOpen}</span>
                </a>

                <a
                  href={siteConfig.phoneHref}
                  className="h-[48px] px-4 rounded-full bg-sand-100 text-cocoa-900 inline-flex items-center justify-center gap-2 font-body font-semibold text-[13.5px] whitespace-nowrap hover:bg-sand-300/60 transition-colors focus-visible:outline-2 focus-visible:outline-cocoa-900 focus-visible:outline-offset-2"
                >
                  <Phone
                    size={16}
                    strokeWidth={1.8}
                    className="text-blush-700 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{heroCopy.actions.call}</span>
                </a>

                <a
                  href={mailHref}
                  className="h-[48px] px-4 rounded-full bg-sand-100 text-cocoa-900 inline-flex items-center justify-center gap-2 font-body font-semibold text-[13.5px] whitespace-nowrap hover:bg-sand-300/60 transition-colors focus-visible:outline-2 focus-visible:outline-cocoa-900 focus-visible:outline-offset-2"
                >
                  <Mail
                    size={16}
                    strokeWidth={1.8}
                    className="text-blush-700 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{heroCopy.actions.email}</span>
                </a>

                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-[48px] px-4 rounded-full bg-sand-100 text-cocoa-900 inline-flex items-center justify-center gap-2 font-body font-semibold text-[13.5px] whitespace-nowrap hover:bg-sand-300/60 transition-colors focus-visible:outline-2 focus-visible:outline-cocoa-900 focus-visible:outline-offset-2"
                >
                  <MapPin
                    size={16}
                    strokeWidth={1.8}
                    className="text-blush-700 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{heroCopy.actions.directions}</span>
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 max-w-[460px] sm:max-w-none">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "col-span-2 sm:col-span-1 h-[48px] px-6 rounded-full inline-flex items-center justify-center gap-2 font-body font-semibold text-[13.5px] whitespace-nowrap transition-colors duration-[600ms] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2",
                    isNight
                      ? "bg-cream-50 text-cocoa-900 hover:bg-sand-100 focus-visible:outline-cream-50"
                      : "bg-cocoa-900 text-cream-50 hover:bg-cocoa-700 focus-visible:outline-cocoa-900"
                  )}
                >
                  <MessageCircle
                    size={17}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span>{heroCopy.actions.whatsappClosed}</span>
                </a>

                <a
                  href={mailHref}
                  className={cn(
                    "h-[48px] px-5 rounded-full border inline-flex items-center justify-center gap-2 font-body font-semibold text-[13.5px] whitespace-nowrap transition-colors duration-[600ms] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2",
                    isNight
                      ? "border-cream-50/40 text-cream-50 hover:bg-cream-50/10 focus-visible:outline-cream-50"
                      : "border-cocoa-900/30 text-cocoa-900 hover:bg-cocoa-900/5 focus-visible:outline-cocoa-900"
                  )}
                >
                  <Mail size={16} strokeWidth={1.8} aria-hidden="true" />
                  <span>{heroCopy.actions.email}</span>
                </a>

                <a
                  href={MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "h-[48px] px-5 rounded-full border inline-flex items-center justify-center gap-2 font-body font-semibold text-[13.5px] whitespace-nowrap transition-colors duration-[600ms] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2",
                    isNight
                      ? "border-cream-50/40 text-cream-50 hover:bg-cream-50/10 focus-visible:outline-cream-50"
                      : "border-cocoa-900/30 text-cocoa-900 hover:bg-cocoa-900/5 focus-visible:outline-cocoa-900"
                  )}
                >
                  <MapPin size={16} strokeWidth={1.8} aria-hidden="true" />
                  <span>{heroCopy.actions.directions}</span>
                </a>
              </div>
            )}
          </div>

          {/* g. OTP note + OpenWeather attribution (only when live chip is shown) */}
          <p
            className={cn(
              "mt-4 font-body text-[13px] transition-colors duration-[600ms] motion-reduce:transition-none",
              isNight
                ? "text-sand-300"
                : isEvening || isMutedDayWeather
                  ? "text-cocoa-900"
                  : "text-cocoa-700"
            )}
          >
            {heroCopy.otpNote}
          </p>
          {showWeatherChip && weather?.isLive ? (
            <p
              className={cn(
                "mt-1 font-body text-[12px] transition-colors duration-[600ms] motion-reduce:transition-none",
                isNight
                  ? "text-sand-300"
                  : isEvening || isMutedDayWeather
                    ? "text-cocoa-900"
                    : "text-cocoa-500"
              )}
            >
              {heroCopy.weatherAttribution.prefix}
              <a
                href={heroCopy.weatherAttribution.href}
                target="_blank"
                rel="noopener"
                className="underline underline-offset-2 hover:opacity-80"
              >
                {heroCopy.weatherAttribution.linkLabel}
              </a>
            </p>
          ) : null}
        </div>

        {/* Right side: 24-hour dial card */}
        <div
          ref={cardWrapRef}
          className="flex justify-center lg:justify-self-end"
        >
          <HoursDial
            nowIST={nowIST}
            status={status}
            phase={phase}
            skyTone={blend.skyTone}
          />
        </div>
      </div>
    </section>
  );
}
