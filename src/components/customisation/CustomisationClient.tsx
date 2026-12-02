"use client";

import * as React from "react";
import Link from "next/link";
import imageLoader from "@/lib/image-loader";
import { CUSTOMISATION_CONFIG } from "@/lib/customisation-config";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

function resolvePreviewSrc(src: string, sampleSrc: string): string | null {
  const isDev = process.env.NODE_ENV !== "production";
  const showSample =
    isDev || process.env.NEXT_PUBLIC_SHOW_SAMPLE_IMAGES === "true";
  return src || (showSample ? sampleSrc : null);
}

interface FormErrors {
  parentName?: string;
  whatsapp?: string;
  email?: string;
  selectedOptions?: string;
  childAge?: string;
  idea?: string;
}

export function CustomisationClient() {
  const cfg = CUSTOMISATION_CONFIG;

  const [parentName, setParentName] = React.useState("");
  const [whatsapp, setWhatsapp] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [selectedOptions, setSelectedOptions] = React.useState<string[]>([]);
  const [childAge, setChildAge] = React.useState("");
  const [embroideryName, setEmbroideryName] = React.useState("");
  const [idea, setIdea] = React.useState("");
  const [errors, setErrors] = React.useState<FormErrors>({});

  const showEmbroideryName = selectedOptions.includes("embroidery");

  const toggleOption = (id: string) => {
    setSelectedOptions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    if (errors.selectedOptions) {
      setErrors((prev) => ({ ...prev, selectedOptions: undefined }));
    }
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!parentName.trim()) {
      next.parentName = "Please enter your name.";
    }
    const digits = whatsapp.replace(/\D/g, "");
    if (digits.length !== 10) {
      next.whatsapp = "Please enter a 10-digit WhatsApp number.";
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (selectedOptions.length === 0) {
      next.selectedOptions = "Please choose at least one option.";
    }
    if (!childAge.trim()) {
      next.childAge = "Please enter your child's age.";
    }
    if (!idea.trim()) {
      next.idea = "Please share a short note about what you have in mind.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildMessage = (): string => {
    const optionTitles = cfg.options
      .filter((opt) => selectedOptions.includes(opt.id))
      .map((opt) => opt.title)
      .join(", ");

    const lines = [
      "Hi Cocomishri, I have a customisation request:",
      `Parent's name: ${parentName.trim()}`,
      `WhatsApp: +91 ${whatsapp.replace(/\D/g, "")}`,
      email.trim() ? `Email: ${email.trim()}` : null,
      `Options: ${optionTitles}`,
      `Child's age: ${childAge.trim()}`,
      showEmbroideryName && embroideryName.trim()
        ? `Name / initials to embroider: ${embroideryName.trim()}`
        : null,
      `Idea: ${idea.trim()}`,
    ].filter(Boolean);

    return lines.join("\n");
  };

  const handleWhatsAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    // TODO (Phase 5): also save the request to Supabase (RLS on).
    const url = `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(
      buildMessage()
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleEmailClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!validate()) return;
    // TODO (Phase 5): also save the request to Supabase (RLS on).
    const mailtoUrl = `mailto:${siteConfig.emails.care}?subject=${encodeURIComponent(
      "Customisation request"
    )}&body=${encodeURIComponent(buildMessage())}`;
    window.location.href = mailtoUrl;
  };

  return (
    <div className="w-full bg-cream-50 text-cocoa-900">
      {/* Hero */}
      <section className="px-5 sm:px-8 pt-12 pb-10 md:pt-16 md:pb-12 text-center max-w-3xl mx-auto">
        <p className="font-body font-semibold text-[12px] tracking-[0.2em] uppercase text-cocoa-700">
          {cfg.eyebrow}
        </p>
        <h1 className="mt-3 font-heading [font-variation-settings:'SOFT'_75] font-medium text-[32px] md:text-[44px] leading-[1.1] text-cocoa-900">
          {cfg.title}
        </h1>
        <p className="mt-4 font-body text-[16px] leading-[1.6] text-cocoa-700 max-w-xl mx-auto">
          {cfg.subtitle}
        </p>
      </section>

      {/* 3 Option Cards */}
      <section
        aria-label="Customisation options"
        className="px-5 sm:px-8 pb-12 md:pb-16 max-w-6xl mx-auto"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cfg.options.map((opt) => {
            const imgSrc = resolvePreviewSrc(opt.src, opt.sampleSrc);
            return (
              <div
                key={opt.id}
                className="bg-sand-100 rounded-[20px] p-[24px] flex flex-col"
              >
                <div className="aspect-[4/3] w-full rounded-[14px] overflow-hidden bg-cream-50 mb-5">
                  {imgSrc && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imageLoader({ src: imgSrc, width: 720, quality: 75 })}
                      alt={opt.alt}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <h2 className="font-heading [font-variation-settings:'SOFT'_75] font-medium text-[20px] text-cocoa-900">
                  {opt.title}
                </h2>
                <p className="mt-2 font-body text-[14px] leading-[1.6] text-cocoa-700 flex-1">
                  {opt.description}
                </p>
                {opt.linkHref && opt.linkLabel && (
                  <Link
                    href={opt.linkHref}
                    className="mt-4 min-h-[44px] inline-flex items-center font-body font-bold text-[13px] tracking-[0.06em] text-blush-700 hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                  >
                    {opt.linkLabel}
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section
        aria-labelledby="how-it-works-heading"
        className="px-5 sm:px-8 pb-12 md:pb-16 max-w-4xl mx-auto"
      >
        <h2
          id="how-it-works-heading"
          className="font-heading [font-variation-settings:'SOFT'_75] font-medium text-[26px] md:text-[32px] text-cocoa-900 text-center mb-8"
        >
          How it works
        </h2>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cfg.steps.map((step, idx) => (
            <li
              key={step}
              className="bg-cream-50 border border-sand-300 rounded-[18px] p-6"
            >
              <span className="font-heading [font-variation-settings:'SOFT'_75] font-semibold text-[24px] text-blush-700 block">
                {idx + 1}.
              </span>
              <p className="mt-2 font-body font-semibold text-[15px] leading-snug text-cocoa-900">
                {step}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Request Form */}
      <section
        aria-labelledby="customisation-form-heading"
        className="px-5 sm:px-8 pb-16 max-w-[640px] mx-auto"
      >
        <div className="bg-sand-100 rounded-[20px] p-6 sm:p-8">
          <h2
            id="customisation-form-heading"
            className="font-heading [font-variation-settings:'SOFT'_75] font-medium text-[24px] text-cocoa-900"
          >
            Tell us what you need
          </h2>

          <form onSubmit={handleWhatsAppSubmit} noValidate className="mt-6 space-y-5">
            {/* Parent's name */}
            <div>
              <label
                htmlFor="cust-parent-name"
                className="block font-body font-semibold text-[14px] text-cocoa-900 mb-1.5"
              >
                Parent&apos;s name *
              </label>
              <input
                id="cust-parent-name"
                type="text"
                value={parentName}
                onChange={(e) => {
                  setParentName(e.target.value);
                  if (errors.parentName)
                    setErrors((prev) => ({ ...prev, parentName: undefined }));
                }}
                aria-invalid={Boolean(errors.parentName)}
                aria-describedby={
                  errors.parentName ? "cust-parent-name-err" : undefined
                }
                className="w-full min-h-[44px] rounded-[12px] bg-cream-50 border border-sand-300 px-4 font-body text-[14px] text-cocoa-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900"
              />
              {errors.parentName && (
                <p
                  id="cust-parent-name-err"
                  className="mt-1 font-body text-[12px] text-blush-700"
                >
                  {errors.parentName}
                </p>
              )}
            </div>

            {/* WhatsApp number */}
            <div>
              <label
                htmlFor="cust-whatsapp"
                className="block font-body font-semibold text-[14px] text-cocoa-900 mb-1.5"
              >
                WhatsApp number *
              </label>
              <div className="flex items-center rounded-[12px] bg-cream-50 border border-sand-300 focus-within:ring-2 focus-within:ring-cocoa-900 overflow-hidden">
                <span className="px-3.5 min-h-[44px] inline-flex items-center bg-sand-100/70 border-r border-sand-300 font-body font-semibold text-[14px] text-cocoa-700">
                  +91
                </span>
                <input
                  id="cust-whatsapp"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="10-digit number"
                  value={whatsapp}
                  onChange={(e) => {
                    setWhatsapp(e.target.value);
                    if (errors.whatsapp)
                      setErrors((prev) => ({ ...prev, whatsapp: undefined }));
                  }}
                  aria-invalid={Boolean(errors.whatsapp)}
                  aria-describedby={
                    errors.whatsapp ? "cust-whatsapp-err" : undefined
                  }
                  className="flex-1 min-w-0 min-h-[44px] bg-transparent px-3.5 font-body text-[14px] text-cocoa-900 focus:outline-none"
                />
              </div>
              {errors.whatsapp && (
                <p
                  id="cust-whatsapp-err"
                  className="mt-1 font-body text-[12px] text-blush-700"
                >
                  {errors.whatsapp}
                </p>
              )}
            </div>

            {/* Email (optional) */}
            <div>
              <label
                htmlFor="cust-email"
                className="block font-body font-semibold text-[14px] text-cocoa-900 mb-1.5"
              >
                Email (optional)
              </label>
              <input
                id="cust-email"
                type="email"
                inputMode="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email)
                    setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "cust-email-err" : undefined}
                className="w-full min-h-[44px] rounded-[12px] bg-cream-50 border border-sand-300 px-4 font-body text-[14px] text-cocoa-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900"
              />
              {errors.email && (
                <p
                  id="cust-email-err"
                  className="mt-1 font-body text-[12px] text-blush-700"
                >
                  {errors.email}
                </p>
              )}
            </div>

            {/* What would you like? */}
            <fieldset>
              <legend className="font-body font-semibold text-[14px] text-cocoa-900 mb-2">
                What would you like? *
              </legend>
              <div className="space-y-2">
                {cfg.options.map((opt) => {
                  const checked = selectedOptions.includes(opt.id);
                  return (
                    <label
                      key={opt.id}
                      className={cn(
                        "min-h-[44px] px-3.5 py-2 rounded-[12px] border bg-cream-50 flex items-center gap-3 cursor-pointer transition-colors",
                        checked
                          ? "border-cocoa-900"
                          : "border-sand-300 hover:border-cocoa-700"
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleOption(opt.id)}
                        className="size-4 accent-cocoa-900"
                      />
                      <span className="font-body text-[14px] text-cocoa-900">
                        {opt.title}
                      </span>
                    </label>
                  );
                })}
              </div>
              {errors.selectedOptions && (
                <p className="mt-1 font-body text-[12px] text-blush-700">
                  {errors.selectedOptions}
                </p>
              )}
            </fieldset>

            {/* Child's age */}
            <div>
              <label
                htmlFor="cust-child-age"
                className="block font-body font-semibold text-[14px] text-cocoa-900 mb-1.5"
              >
                Child&apos;s age *
              </label>
              <input
                id="cust-child-age"
                type="text"
                placeholder="e.g. 9 months or 3 years"
                value={childAge}
                onChange={(e) => {
                  setChildAge(e.target.value);
                  if (errors.childAge)
                    setErrors((prev) => ({ ...prev, childAge: undefined }));
                }}
                aria-invalid={Boolean(errors.childAge)}
                aria-describedby={
                  errors.childAge ? "cust-child-age-err" : undefined
                }
                className="w-full min-h-[44px] rounded-[12px] bg-cream-50 border border-sand-300 px-4 font-body text-[14px] text-cocoa-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900"
              />
              {errors.childAge && (
                <p
                  id="cust-child-age-err"
                  className="mt-1 font-body text-[12px] text-blush-700"
                >
                  {errors.childAge}
                </p>
              )}
            </div>

            {/* Child's name to embroider (conditional) */}
            {showEmbroideryName && (
              <div>
                <label
                  htmlFor="cust-embroidery-name"
                  className="block font-body font-semibold text-[14px] text-cocoa-900 mb-1.5"
                >
                  Child&apos;s name to embroider
                </label>
                <input
                  id="cust-embroidery-name"
                  type="text"
                  value={embroideryName}
                  onChange={(e) => setEmbroideryName(e.target.value)}
                  className="w-full min-h-[44px] rounded-[12px] bg-cream-50 border border-sand-300 px-4 font-body text-[14px] text-cocoa-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900"
                />
              </div>
            )}

            {/* Your idea */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="cust-idea"
                  className="font-body font-semibold text-[14px] text-cocoa-900"
                >
                  Your idea *
                </label>
                <span className="font-body text-[12px] text-cocoa-700">
                  {idea.length}/500
                </span>
              </div>
              <textarea
                id="cust-idea"
                rows={4}
                maxLength={500}
                value={idea}
                onChange={(e) => {
                  setIdea(e.target.value);
                  if (errors.idea)
                    setErrors((prev) => ({ ...prev, idea: undefined }));
                }}
                aria-invalid={Boolean(errors.idea)}
                aria-describedby={errors.idea ? "cust-idea-err" : undefined}
                className="w-full rounded-[12px] bg-cream-50 border border-sand-300 p-3.5 font-body text-[14px] text-cocoa-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-cocoa-900"
              />
              {errors.idea && (
                <p
                  id="cust-idea-err"
                  className="mt-1 font-body text-[12px] text-blush-700"
                >
                  {errors.idea}
                </p>
              )}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="submit"
                className="min-h-[44px] px-7 py-3 rounded-pill bg-cocoa-900 text-cream-50 font-body font-bold text-[12px] uppercase tracking-[0.14em] hover:bg-cocoa-700 transition-colors focus-visible:outline-2 focus-visible:outline-cocoa-900 focus-visible:outline-offset-2"
              >
                SEND ON WHATSAPP
              </button>

              <button
                type="button"
                onClick={handleEmailClick}
                className="min-h-[44px] inline-flex items-center font-body font-semibold text-[14px] text-cocoa-900 underline underline-offset-4 hover:text-blush-700 focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
              >
                Email us instead
              </button>
            </div>
          </form>

          <p className="mt-5 font-body text-[13px] text-cocoa-700">
            {cfg.replyNote}
          </p>
        </div>
      </section>
    </div>
  );
}
