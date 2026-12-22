"use client";

import * as React from "react";
import Image from "next/image";
import { Mail, MessageCircle } from "lucide-react";
import { contactPageContent } from "@/content/pages/contact";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const copy = contactPageContent.messageForm;

type FieldErrors = {
  name?: string;
  phone?: string;
  email?: string;
  topic?: string;
  message?: string;
};

interface DiamondVisualProps {
  imgError: boolean;
  onError: () => void;
}

function DiamondVisual({ imgError, onError }: DiamondVisualProps) {
  if (imgError) {
    return (
      <div className="w-full h-full bg-blush-100 flex items-center justify-center">
        <div className="-rotate-45 flex items-center justify-center">
          <Image
            src="/brand/mascot.svg"
            alt={copy.photo.fallbackAlt}
            width={200}
            height={200}
            className="w-[120px] md:w-[200px] h-auto"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full -rotate-45 scale-[1.45]">
      <Image
        src={copy.photo.src}
        alt={copy.photo.alt}
        fill
        sizes="(min-width: 1024px) 620px, (min-width: 768px) 420px, 220px"
        className="object-cover"
        onError={onError}
      />
    </div>
  );
}

function normalizePhoneDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  return digits;
}

function validateFields(values: {
  name: string;
  phone: string;
  email: string;
  topic: string;
  message: string;
}): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.name.trim()) {
    errors.name = copy.errors.name;
  }

  const phoneDigits = normalizePhoneDigits(values.phone);
  if (phoneDigits.length !== 10) {
    errors.phone = copy.errors.phone;
  }

  const trimmedEmail = values.email.trim();
  if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = copy.errors.email;
  }

  if (!values.topic) {
    errors.topic = copy.errors.topic;
  }

  if (!values.message.trim()) {
    errors.message = copy.errors.message;
  }

  return errors;
}

export function MessageSection() {
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [order, setOrder] = React.useState("");
  const [topic, setTopic] = React.useState("");
  const [message, setMessage] = React.useState("");

  const [submitted, setSubmitted] = React.useState(false);
  const [sentSuccess, setSentSuccess] = React.useState(false);
  const [imgError, setImgError] = React.useState(false);
  const [visible, setVisible] = React.useState(false);

  const sectionRef = React.useRef<HTMLElement>(null);
  const nameRef = React.useRef<HTMLInputElement>(null);
  const phoneRef = React.useRef<HTMLInputElement>(null);
  const emailRef = React.useRef<HTMLInputElement>(null);
  const topicRef = React.useRef<HTMLSelectElement>(null);
  const messageRef = React.useRef<HTMLTextAreaElement>(null);

  // Preselect topic from ?topic=...&...#message
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const topicParam = params.get("topic")?.trim().toLowerCase();
    if (topicParam && copy.topics.some((t) => t.key === topicParam)) {
      setTopic(topicParam);
    }
    if (window.location.hash === `#${copy.id}` && sectionRef.current) {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      sectionRef.current.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "start",
      });
    }
  }, []);

  // Scroll-in reveal
  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const errors = React.useMemo(
    () =>
      submitted
        ? validateFields({ name, phone, email, topic, message })
        : {},
    [submitted, name, phone, email, topic, message],
  );

  const handleAction = (channel: "whatsapp" | "email") => {
    setSubmitted(true);
    setSentSuccess(false);

    const nextErrors = validateFields({ name, phone, email, topic, message });
    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.name) nameRef.current?.focus();
      else if (nextErrors.phone) phoneRef.current?.focus();
      else if (nextErrors.email) emailRef.current?.focus();
      else if (nextErrors.topic) topicRef.current?.focus();
      else if (nextErrors.message) messageRef.current?.focus();
      return;
    }

    const topicLabel =
      copy.topics.find((t) => t.key === topic)?.label ?? topic;
    const phoneDigits = normalizePhoneDigits(phone);

    const bodyText = [
      "Hi Cocomishri,",
      `Name: ${name.trim()}`,
      `Phone: +91 ${phoneDigits}`,
      `Email: ${email.trim() || "-"}`,
      `Order: ${order.trim() || "-"}`,
      `Topic: ${topicLabel}`,
      "",
      message.trim(),
    ].join("\n");

    if (channel === "whatsapp") {
      const waUrl = `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(bodyText)}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
    } else {
      const toEmail =
        topic === "bulk"
          ? siteConfig.emails.corporate
          : siteConfig.emails.care;
      const subject = `${topicLabel} – ${name.trim()}`;
      const mailtoUrl = `mailto:${toEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;
      window.location.href = mailtoUrl;
    }

    setSentSuccess(true);
  };

  const revealClass = cn(
    "transition-all duration-[400ms] ease-out motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0",
    visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
  );

  const inputBaseClass =
    "w-full h-[52px] px-4 rounded-[14px] border-[1.5px] bg-[#FFFFFF] font-body text-[15px] text-cocoa-900 placeholder:text-cocoa-500 transition-colors focus:outline-none focus:border-cocoa-900 focus-visible:ring-2 focus-visible:ring-cocoa-900/20";

  return (
    <section
      ref={sectionRef}
      id={copy.id}
      aria-labelledby="contact-message-heading"
      className="relative bg-sand-100 py-14 md:py-[100px] overflow-hidden"
    >
      {/* Background photo + calm sand overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        <Image
          src={copy.bgPhoto.src}
          alt={copy.bgPhoto.alt}
          fill
          sizes="100vw"
          className="object-cover object-[center_40%]"
        />
        <div
          className="md:hidden absolute inset-0"
          style={{ backgroundColor: "rgba(244, 234, 221, 0.75)" }}
        />
        <div
          className="hidden md:block absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(244,234,221,0.85) 0%, rgba(244,234,221,0.55) 50%, rgba(244,234,221,0.35) 100%)",
          }}
        />
      </div>
      <div className="relative z-10 max-w-[1200px] mx-auto px-6">
        {/* Phone diamond: centred above form, fully visible */}
        <div
          aria-hidden="true"
          className={cn(
            "md:hidden mx-auto my-[46px] w-[220px] h-[220px] rotate-45 rounded-[28px] overflow-hidden shadow-[0_30px_60px_-24px_rgba(69,33,4,0.35)]",
            revealClass,
          )}
        >
          <DiamondVisual
            imgError={imgError}
            onError={() => setImgError(true)}
          />
        </div>

        {/* Tablet & Desktop diamond: behind the form on the right */}
        <div
          aria-hidden="true"
          className={cn(
            "hidden md:block absolute md:w-[420px] md:h-[420px] md:right-[-120px] md:top-[80px] lg:w-[620px] lg:h-[620px] lg:right-[-140px] lg:top-[60px] rotate-45 rounded-[44px] lg:rounded-[60px] overflow-hidden pointer-events-none shadow-[0_30px_60px_-24px_rgba(69,33,4,0.35)]",
            revealClass,
          )}
        >
          <DiamondVisual
            imgError={imgError}
            onError={() => setImgError(true)}
          />
        </div>

        {/* Form card */}
        <div
          className={cn(
            "relative z-10 w-full md:max-w-[600px] lg:max-w-[720px] bg-[#FFFFFF] rounded-[24px] md:rounded-[30px] py-[24px] px-[20px] md:py-[44px] md:px-[46px] shadow-[0_50px_90px_-50px_rgba(69,33,4,0.55)]",
            revealClass,
          )}
        >
          <header className="mb-[28px]">
            <p className="font-body font-bold text-[12px] tracking-[0.18em] uppercase text-blush-700">
              {copy.eyebrow}
            </p>
            <h2
              id="contact-message-heading"
              className="mt-2 font-heading font-normal text-[30px] md:text-[46px] leading-[1.1] text-cocoa-900"
            >
              {copy.heading.prefix}
              <em className="italic text-blush-700">{copy.heading.italic}</em>
            </h2>
            <p className="mt-3 font-body text-[17px] leading-[1.6] text-cocoa-700">
              {copy.sub}
            </p>
          </header>

          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              handleAction("whatsapp");
            }}
            className="space-y-5"
          >
            {/* Row 1: Name* + Phone* */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="msg-name"
                  className="block font-body font-bold text-[13px] text-cocoa-900 mb-1.5"
                >
                  {copy.fields.name.label}*
                </label>
                <input
                  ref={nameRef}
                  id="msg-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder={copy.fields.name.placeholder}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "msg-name-error" : undefined}
                  className={cn(
                    inputBaseClass,
                    errors.name ? "border-blush-700" : "border-sand-300",
                  )}
                />
                {errors.name ? (
                  <p
                    id="msg-name-error"
                    className="mt-1.5 font-body text-[13px] text-blush-700"
                  >
                    {errors.name}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="msg-phone"
                  className="block font-body font-bold text-[13px] text-cocoa-900 mb-1.5"
                >
                  {copy.fields.phone.label}*
                </label>
                <div
                  className={cn(
                    "flex items-center h-[52px] rounded-[14px] border-[1.5px] bg-[#FFFFFF] transition-colors focus-within:border-cocoa-900 focus-within:ring-2 focus-within:ring-cocoa-900/20",
                    errors.phone ? "border-blush-700" : "border-sand-300",
                  )}
                >
                  <span className="pl-4 pr-2.5 font-body text-[15px] font-semibold text-cocoa-700 select-none">
                    {copy.fields.phone.prefix}
                  </span>
                  <input
                    ref={phoneRef}
                    id="msg-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder={copy.fields.phone.placeholder}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={
                      errors.phone ? "msg-phone-error" : undefined
                    }
                    className="w-full h-full pr-4 bg-transparent font-body text-[15px] text-cocoa-900 placeholder:text-cocoa-500 focus:outline-none"
                  />
                </div>
                {errors.phone ? (
                  <p
                    id="msg-phone-error"
                    className="mt-1.5 font-body text-[13px] text-blush-700"
                  >
                    {errors.phone}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Row 2: Email (optional) + Order number (optional) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="msg-email"
                  className="block font-body font-bold text-[13px] text-cocoa-900 mb-1.5"
                >
                  {copy.fields.email.label}{" "}
                  <span className="font-normal text-cocoa-500">
                    {copy.fields.email.optionalTag}
                  </span>
                </label>
                <input
                  ref={emailRef}
                  id="msg-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder={copy.fields.email.placeholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? "msg-email-error" : undefined
                  }
                  className={cn(
                    inputBaseClass,
                    errors.email ? "border-blush-700" : "border-sand-300",
                  )}
                />
                {errors.email ? (
                  <p
                    id="msg-email-error"
                    className="mt-1.5 font-body text-[13px] text-blush-700"
                  >
                    {errors.email}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="msg-order"
                  className="block font-body font-bold text-[13px] text-cocoa-900 mb-1.5"
                >
                  {copy.fields.order.label}{" "}
                  <span className="font-normal text-cocoa-500">
                    {copy.fields.order.optionalTag}
                  </span>
                </label>
                <input
                  id="msg-order"
                  name="order"
                  type="text"
                  placeholder={copy.fields.order.placeholder}
                  value={order}
                  onChange={(e) => setOrder(e.target.value)}
                  className={cn(inputBaseClass, "border-sand-300")}
                />
              </div>
            </div>

            {/* Row 3: Topic* */}
            <div>
              <label
                htmlFor="msg-topic"
                className="block font-body font-bold text-[13px] text-cocoa-900 mb-1.5"
              >
                {copy.fields.topic.label}*
              </label>
              <select
                ref={topicRef}
                id="msg-topic"
                name="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                aria-invalid={Boolean(errors.topic)}
                aria-describedby={errors.topic ? "msg-topic-error" : undefined}
                className={cn(
                  inputBaseClass,
                  !topic && "text-cocoa-500",
                  errors.topic ? "border-blush-700" : "border-sand-300",
                )}
              >
                <option value="">{copy.fields.topic.placeholder}</option>
                {copy.topics.map((t) => (
                  <option key={t.key} value={t.key} className="text-cocoa-900">
                    {t.label}
                  </option>
                ))}
              </select>
              {errors.topic ? (
                <p
                  id="msg-topic-error"
                  className="mt-1.5 font-body text-[13px] text-blush-700"
                >
                  {errors.topic}
                </p>
              ) : null}
            </div>

            {/* Row 4: Message* */}
            <div>
              <label
                htmlFor="msg-body"
                className="block font-body font-bold text-[13px] text-cocoa-900 mb-1.5"
              >
                {copy.fields.message.label}*
              </label>
              <div className="relative">
                <textarea
                  ref={messageRef}
                  id="msg-body"
                  name="message"
                  maxLength={copy.fields.message.maxLength}
                  placeholder={copy.fields.message.placeholder}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={
                    errors.message ? "msg-body-error" : undefined
                  }
                  className={cn(
                    "w-full h-[130px] p-4 pb-8 rounded-[14px] border-[1.5px] bg-[#FFFFFF] font-body text-[15px] text-cocoa-900 placeholder:text-cocoa-500 resize-y transition-colors focus:outline-none focus:border-cocoa-900 focus-visible:ring-2 focus-visible:ring-cocoa-900/20",
                    errors.message ? "border-blush-700" : "border-sand-300",
                  )}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3.5 bottom-2.5 font-body text-[12px] text-cocoa-500 tabular-nums"
                >
                  {message.length} / {copy.fields.message.maxLength}
                </span>
              </div>
              {errors.message ? (
                <p
                  id="msg-body-error"
                  className="mt-1.5 font-body text-[13px] text-blush-700"
                >
                  {errors.message}
                </p>
              ) : null}
            </div>

            {/* Buttons */}
            <div className="pt-1 flex flex-wrap items-center gap-[10px]">
              <button
                type="button"
                onClick={() => handleAction("whatsapp")}
                className="min-h-[48px] px-6 rounded-full bg-cocoa-900 text-cream-50 inline-flex items-center justify-center gap-2 font-body font-semibold text-[14px] whitespace-nowrap hover:bg-cocoa-700 transition-colors focus-visible:outline-2 focus-visible:outline-cocoa-900 focus-visible:outline-offset-2"
              >
                <MessageCircle
                  size={17}
                  strokeWidth={1.8}
                  className="text-[#4ADE80] shrink-0"
                  aria-hidden="true"
                />
                <span>{copy.buttons.whatsapp}</span>
              </button>

              <button
                type="button"
                onClick={() => handleAction("email")}
                className="min-h-[48px] px-6 rounded-full border-[1.5px] border-cocoa-900 text-cocoa-900 inline-flex items-center justify-center gap-2 font-body font-semibold text-[14px] whitespace-nowrap hover:bg-cocoa-900/5 transition-colors focus-visible:outline-2 focus-visible:outline-cocoa-900 focus-visible:outline-offset-2"
              >
                <Mail size={16} strokeWidth={1.8} aria-hidden="true" />
                <span>{copy.buttons.email}</span>
              </button>
            </div>

            <p className="font-body text-[13px] text-cocoa-700">{copy.note}</p>

            {copy.photoCredits.length > 0 ? (
              <p className="font-body text-[12px] text-cocoa-500">
                Photos:{" "}
                <a
                  href={copy.photoCredits[0].url}
                  target="_blank"
                  rel="noopener"
                  className="underline underline-offset-2 hover:text-cocoa-700"
                >
                  {copy.photoCredits[0].name}
                </a>{" "}
                and{" "}
                <a
                  href={copy.photoCredits[1].url}
                  target="_blank"
                  rel="noopener"
                  className="underline underline-offset-2 hover:text-cocoa-700"
                >
                  {copy.photoCredits[1].name}
                </a>{" "}
                on Unsplash
              </p>
            ) : null}

            {sentSuccess ? (
              <p
                role="status"
                className="font-body text-[14px] font-semibold text-sage-700"
              >
                {copy.success}
              </p>
            ) : null}
          </form>
        </div>
      </div>
    </section>
  );
}
