"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Check, X } from "lucide-react";
import { asset } from "@/lib/asset";
import { homeImages } from "@/lib/home-images";
import {
  AUTH_CONFIG,
  BENEFIT_SLIDES,
  formatMaskedPhone,
  isValidEmail,
  isValidIndianMobile,
} from "@/lib/auth/auth-config";
import { authService, type OtpChannel } from "@/lib/auth/auth-service";
import { useAuth } from "@/lib/auth/auth-context";
import { OtpInput } from "./OtpInput";
import { cn } from "@/lib/utils";

type AuthStep = "phone" | "email" | "code" | "welcome";
type VerificationMethod = "phone" | "email";

function GoogleGlyph() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        fill="#4285F4"
        d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
      />
    </svg>
  );
}

interface SignInFlowProps {
  titleId: string;
  onFinished?: () => void;
  onNavigate?: () => void;
  isModal?: boolean;
}

export function SignInFlow({
  titleId,
  onFinished,
  onNavigate,
  isModal = true,
}: SignInFlowProps) {
  const { updateProfile, showToast } = useAuth();
  const [step, setStep] = React.useState<AuthStep>("phone");
  const [method, setMethod] = React.useState<VerificationMethod>("phone");
  const [channel, setChannel] = React.useState<OtpChannel>("sms");

  const [phoneDigits, setPhoneDigits] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [whatsappUpdates, setWhatsappUpdates] = React.useState(false);

  const [otp, setOtp] = React.useState("");
  const [nameInput, setNameInput] = React.useState("");

  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const [resendSecondsLeft, setResendSecondsLeft] = React.useState(0);
  const [resendCount, setResendCount] = React.useState(0);
  const [wrongTries, setWrongTries] = React.useState(0);
  const [otpFocusTrigger, setOtpFocusTrigger] = React.useState(0);

  const phoneInputRef = React.useRef<HTMLInputElement>(null);
  const emailInputRef = React.useRef<HTMLInputElement>(null);

  const isLocked = wrongTries >= AUTH_CONFIG.maxWrongTries;

  // Focus appropriate field when step changes
  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      if (step === "phone" && isModal) {
        phoneInputRef.current?.focus();
      } else if (step === "email") {
        emailInputRef.current?.focus();
      }
    }, 40);
    return () => window.clearTimeout(timer);
  }, [step, isModal]);

  // Resend countdown timer
  React.useEffect(() => {
    if (step !== "code" || resendSecondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setResendSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, resendSecondsLeft]);

  const startPhoneOtp = async (chosenChannel: OtpChannel) => {
    setError(null);
    if (!isValidIndianMobile(phoneDigits)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    setIsSubmitting(true);
    try {
      await authService.sendPhoneOtp(phoneDigits, chosenChannel);
      setMethod("phone");
      setChannel(chosenChannel);
      setOtp("");
      setWrongTries(0);
      setResendCount(0);
      setResendSecondsLeft(AUTH_CONFIG.resendSeconds);
      setStep("code");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not send code. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEmailOtp = async () => {
    setError(null);
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setIsSubmitting(true);
    try {
      await authService.sendEmailOtp(email);
      setMethod("email");
      setOtp("");
      setWrongTries(0);
      setResendCount(0);
      setResendSecondsLeft(AUTH_CONFIG.resendSeconds);
      setStep("code");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not send code. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerify = async (codeToVerify: string) => {
    if (isLocked || isSubmitting) return;
    if (codeToVerify.length !== AUTH_CONFIG.otpLength) return;

    setError(null);
    setIsSubmitting(true);
    try {
      const result =
        method === "phone"
          ? await authService.verifyPhoneOtp(phoneDigits, codeToVerify, {
              whatsappUpdates,
            })
          : await authService.verifyEmailOtp(email, codeToVerify, {
              whatsappUpdates,
            });

      if (result.isNewUser) {
        setStep("welcome");
      } else {
        showToast("You're signed in");
        onFinished?.();
      }
    } catch (err) {
      const nextTries = wrongTries + 1;
      setWrongTries(nextTries);
      setOtp("");
      setOtpFocusTrigger((prev) => prev + 1);
      if (nextTries >= AUTH_CONFIG.maxWrongTries) {
        setError(
          `Too many tries. Please wait ${AUTH_CONFIG.lockMinutes} minutes.`
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "That code doesn't match. Please try again."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (resendSecondsLeft > 0 || resendCount >= AUTH_CONFIG.maxResends || isSubmitting) {
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      if (method === "phone") {
        await authService.sendPhoneOtp(phoneDigits, channel);
      } else {
        await authService.sendEmailOtp(email);
      }
      setResendCount((prev) => prev + 1);
      setResendSecondsLeft(AUTH_CONFIG.resendSeconds);
      setOtp("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not resend code. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      const result = await authService.signInWithGoogle({ whatsappUpdates });
      if (result.isNewUser) {
        setStep("welcome");
      } else {
        showToast("You're signed in");
        onFinished?.();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not sign in with Google."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWelcomeFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (nameInput.trim()) {
        await updateProfile({ name: nameInput.trim(), whatsappUpdates });
      }
      showToast("You're signed in");
      onFinished?.();
    } finally {
      setIsSubmitting(false);
    }
  };

  const formattedTimer = `0:${String(resendSecondsLeft).padStart(2, "0")}`;
  const destinationLabel =
    method === "phone" ? formatMaskedPhone(phoneDigits) : email.trim();
  const channelLabel =
    method === "email"
      ? "via email"
      : channel === "whatsapp"
        ? "via WhatsApp"
        : "via SMS";

  const whatsappCheckbox = (
    <label className="flex items-start gap-2.5 cursor-pointer select-none">
      <span className="relative flex items-center justify-center mt-0.5">
        <input
          type="checkbox"
          checked={whatsappUpdates}
          onChange={(e) => setWhatsappUpdates(e.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={cn(
            "w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors",
            whatsappUpdates
              ? "bg-cocoa-900 border-cocoa-900 text-cream-50"
              : "bg-white border-sand-300"
          )}
        >
          {whatsappUpdates ? <Check size={12} strokeWidth={2.5} /> : null}
        </span>
      </span>
      <span className="text-[13px] text-cocoa-700 leading-snug">
        Send me order updates on WhatsApp
      </span>
    </label>
  );

  const legalFooter = (
    <p className="text-[12px] text-cocoa-700 leading-relaxed">
      By continuing, you agree to our{" "}
      <Link
        href="/terms"
        onClick={onNavigate}
        className="text-blush-700 underline underline-offset-2 hover:text-cocoa-900"
      >
        Terms
      </Link>{" "}
      and{" "}
      <Link
        href="/privacy"
        onClick={onNavigate}
        className="text-blush-700 underline underline-offset-2 hover:text-cocoa-900"
      >
        Privacy policy
      </Link>
      .
    </p>
  );

  if (step === "phone") {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void startPhoneOtp("sms");
        }}
        noValidate
        className="flex flex-col h-full justify-between gap-5"
      >
        <div className="space-y-4">
          <div className="space-y-1.5 pr-8 md:pr-6">
            <h2
              id={titleId}
              className="font-heading text-[24px] md:text-[28px] font-medium text-cocoa-900 leading-tight"
            >
              Hello, welcome in
            </h2>
            <p className="text-sm text-cocoa-700">
              Sign in or create an account with your mobile number.
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={`${titleId}-phone`}
              className="block text-[11px] font-semibold tracking-[0.08em] uppercase text-cocoa-700"
            >
              MOBILE NUMBER
            </label>
            <div className="h-12 rounded-pill border border-sand-300 bg-white px-4 flex items-center focus-within:border-blush-700 focus-within:ring-2 focus-within:ring-blush-500/30">
              <span className="text-sm font-semibold text-cocoa-900 pr-3 border-r border-sand-300 select-none">
                +91
              </span>
              <input
                ref={phoneInputRef}
                id={`${titleId}-phone`}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                placeholder="98765 43210"
                value={phoneDigits}
                onChange={(e) => {
                  const cleaned = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setPhoneDigits(cleaned);
                  if (error) setError(null);
                }}
                className="w-full pl-3 bg-transparent text-[15px] text-cocoa-900 placeholder:text-cocoa-500 outline-none"
              />
            </div>
          </div>

          <div aria-live="polite" className="min-h-[20px]">
            {error ? (
              <p className="text-[13px] text-blush-700 font-medium">{error}</p>
            ) : null}
          </div>

          <div
            className={cn(
              "space-y-2.5",
              isModal &&
                "sticky bottom-0 bg-cream-50 pt-2 pb-1 md:static md:bg-transparent md:p-0"
            )}
          >
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 rounded-pill bg-cocoa-900 text-cream-50 font-body font-semibold text-[13px] tracking-[0.08em] uppercase hover:bg-cocoa-700 transition-colors disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              {isSubmitting ? "Sending..." : "GET OTP"}
            </button>

            {AUTH_CONFIG.methods.whatsappOtp ? (
              <div className="text-center">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void startPhoneOtp("whatsapp")}
                  className="text-[13px] font-medium text-blush-700 hover:text-cocoa-900 underline underline-offset-2 py-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
                >
                  Get the code on WhatsApp instead
                </button>
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-3 py-0.5">
            <span className="h-px flex-1 bg-sand-300" />
            <span className="text-xs text-cocoa-700">or</span>
            <span className="h-px flex-1 bg-sand-300" />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {AUTH_CONFIG.methods.google ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleGoogleSignIn()}
                className="h-11 rounded-pill border border-sand-300 bg-white text-cocoa-900 text-[13px] font-medium flex items-center justify-center gap-2 hover:bg-sand-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
              >
                <GoogleGlyph />
                <span>Google</span>
              </button>
            ) : null}

            {AUTH_CONFIG.methods.emailOtp ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setError(null);
                  setStep("email");
                }}
                className="h-11 rounded-pill border border-sand-300 bg-white text-cocoa-900 text-[13px] font-medium flex items-center justify-center hover:bg-sand-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
              >
                Use email instead
              </button>
            ) : null}
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          {whatsappCheckbox}
          {legalFooter}
        </div>
      </form>
    );
  }

  if (step === "email") {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void startEmailOtp();
        }}
        noValidate
        className="flex flex-col h-full justify-between gap-5"
      >
        <div className="space-y-4">
          <div className="space-y-1.5 pr-8 md:pr-6">
            <h2
              id={titleId}
              className="font-heading text-[24px] md:text-[28px] font-medium text-cocoa-900 leading-tight"
            >
              Sign in with email
            </h2>
            <p className="text-sm text-cocoa-700">
              We&apos;ll send a 6-digit verification code to your inbox.
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={`${titleId}-email`}
              className="block text-[11px] font-semibold tracking-[0.08em] uppercase text-cocoa-700"
            >
              EMAIL ADDRESS
            </label>
            <input
              ref={emailInputRef}
              id={`${titleId}-email`}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              className="w-full h-12 rounded-pill border border-sand-300 bg-white px-4 text-[15px] text-cocoa-900 placeholder:text-cocoa-500 outline-none focus:border-blush-700 focus:ring-2 focus:ring-blush-500/30"
            />
          </div>

          <div aria-live="polite" className="min-h-[20px]">
            {error ? (
              <p className="text-[13px] text-blush-700 font-medium">{error}</p>
            ) : null}
          </div>

          <div
            className={cn(
              "space-y-2.5",
              isModal &&
                "sticky bottom-0 bg-cream-50 pt-2 pb-1 md:static md:bg-transparent md:p-0"
            )}
          >
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 rounded-pill bg-cocoa-900 text-cream-50 font-body font-semibold text-[13px] tracking-[0.08em] uppercase hover:bg-cocoa-700 transition-colors disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
            >
              {isSubmitting ? "Sending..." : "SEND CODE"}
            </button>

            <div className="text-center">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setError(null);
                  setStep("phone");
                }}
                className="text-[13px] font-medium text-blush-700 hover:text-cocoa-900 underline underline-offset-2 py-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
              >
                Use mobile number instead
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          {whatsappCheckbox}
          {legalFooter}
        </div>
      </form>
    );
  }

  if (step === "code") {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleVerify(otp);
        }}
        noValidate
        className="flex flex-col"
      >
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setOtp("");
              setStep(method === "email" ? "email" : "phone");
            }}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-cocoa-700 hover:text-cocoa-900 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
          >
            <ArrowLeft size={15} />
            <span>
              {method === "email" ? "Change email" : "Change number"}
            </span>
          </button>

          <div className="space-y-1.5 pr-8 md:pr-6">
            <h2
              id={titleId}
              className="font-heading text-[24px] md:text-[28px] font-medium text-cocoa-900 leading-tight"
            >
              Enter the code
            </h2>
            <p className="text-sm text-cocoa-700">
              We sent a 6-digit code to{" "}
              <span className="font-semibold text-cocoa-900">
                {destinationLabel}
              </span>{" "}
              {channelLabel}.
            </p>
          </div>

          <div className="space-y-2 pt-1">
            <OtpInput
              length={AUTH_CONFIG.otpLength}
              value={otp}
              onChange={(val) => {
                setOtp(val);
                if (error && !isLocked) setError(null);
              }}
              onComplete={(val) => {
                void handleVerify(val);
              }}
              disabled={isLocked || isSubmitting}
              hasError={Boolean(error)}
              focusTrigger={otpFocusTrigger}
            />

            {AUTH_CONFIG.mode === "mock" ? (
              <p className="text-xs text-cocoa-700">
                Test mode — use{" "}
                <span className="font-semibold text-cocoa-900">
                  {AUTH_CONFIG.testCode}
                </span>
              </p>
            ) : null}
          </div>

          <div aria-live="polite" className="min-h-[20px]">
            {error ? (
              <p className="text-[13px] text-blush-700 font-medium">{error}</p>
            ) : null}
          </div>

          <div className="text-[13px] text-cocoa-700">
            {resendCount >= AUTH_CONFIG.maxResends ? (
              <p>
                Please try again later or use another way to sign in.
              </p>
            ) : resendSecondsLeft > 0 ? (
              <p>
                Didn&apos;t get it? Resend in{" "}
                <span className="font-semibold text-cocoa-900 tabular-nums">
                  {formattedTimer}
                </span>
              </p>
            ) : (
              <button
                type="button"
                onClick={() => void handleResend()}
                disabled={isSubmitting}
                className="font-medium text-blush-700 hover:text-cocoa-900 underline underline-offset-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
              >
                Resend code
              </button>
            )}
          </div>
        </div>

        <div
          className={cn(
            "mt-6",
            isModal &&
              "sticky bottom-0 bg-cream-50 pt-2 pb-1 md:static md:bg-transparent md:p-0"
          )}
        >
          <button
            type="submit"
            disabled={
              otp.length !== AUTH_CONFIG.otpLength || isLocked || isSubmitting
            }
            className="w-full h-12 rounded-pill bg-cocoa-900 text-cream-50 font-body font-semibold text-[13px] tracking-[0.08em] uppercase hover:bg-cocoa-700 transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
          >
            {isSubmitting ? "Verifying..." : "VERIFY & CONTINUE"}
          </button>
        </div>
      </form>
    );
  }

  // Step 3: Welcome (first sign-in only)
  return (
    <form
      onSubmit={(e) => void handleWelcomeFinish(e)}
      className="flex flex-col"
    >
      <div className="space-y-4">
        <div className="space-y-1.5 pr-8 md:pr-6">
          <h2
            id={titleId}
            className="font-heading text-[24px] md:text-[28px] font-medium text-cocoa-900 leading-tight"
          >
            Welcome to our little world!
          </h2>
          <p className="text-sm text-cocoa-700">
            Your account is ready. Add your name if you&apos;d like.
          </p>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor={`${titleId}-name`}
            className="block text-[11px] font-semibold tracking-[0.08em] uppercase text-cocoa-700"
          >
            WHAT SHOULD WE CALL YOU? (OPTIONAL)
          </label>
          <input
            id={`${titleId}-name`}
            type="text"
            autoComplete="name"
            placeholder="e.g. Ananya"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className="w-full h-12 rounded-pill border border-sand-300 bg-white px-4 text-[15px] text-cocoa-900 placeholder:text-cocoa-500 outline-none focus:border-blush-700 focus:ring-2 focus:ring-blush-500/30"
          />
        </div>
      </div>

      <div
        className={cn(
          "mt-6",
          isModal &&
            "sticky bottom-0 bg-cream-50 pt-2 pb-1 md:static md:bg-transparent md:p-0"
        )}
      >
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-12 rounded-pill bg-cocoa-900 text-cream-50 font-body font-semibold text-[13px] tracking-[0.08em] uppercase hover:bg-cocoa-700 transition-colors disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
        >
          CONTINUE SHOPPING
        </button>
      </div>
    </form>
  );
}

interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

export function SignInModal({ isOpen, onClose, triggerRef }: SignInModalProps) {
  const modalRef = React.useRef<HTMLDivElement>(null);
  const closeBtnRef = React.useRef<HTMLButtonElement>(null);
  const [slideIdx, setSlideIdx] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);

  // Rotate left-panel benefit slides every 4s (pause on hover)
  React.useEffect(() => {
    if (!isOpen || isPaused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % BENEFIT_SLIDES.length);
    }, AUTH_CONFIG.benefitRotateMs);
    return () => window.clearInterval(timer);
  }, [isOpen, isPaused]);

  // Body scroll lock, focus trap, Escape key, focus return
  React.useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      const firstInput = modalRef.current?.querySelector<HTMLElement>(
        "input:not([type='checkbox']), button"
      );
      if (firstInput) {
        firstInput.focus();
      } else {
        closeBtnRef.current?.focus();
      }
    }, 40);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && modalRef.current) {
        const focusable = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter(
          (el) =>
            el.offsetParent !== null ||
            (el instanceof HTMLInputElement && el.type === "checkbox")
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    const savedTrigger = triggerRef?.current;

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      savedTrigger?.focus();
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen) return null;

  const heroSweet = homeImages["hero-sweet"];
  const photoSrc = asset(heroSweet.src ?? "/images/home/hero/hero-sweet.webp");
  const currentSlide = BENEFIT_SLIDES[slideIdx];
  const titleId = "signin-modal-heading";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-cocoa-900/55 md:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full h-full md:w-[880px] md:max-w-[calc(100vw-32px)] md:h-[580px] bg-cream-50 md:rounded-[28px] md:shadow-[0_30px_80px_rgba(0,0,0,0.3)] flex flex-col md:flex-row overflow-hidden"
      >
        {/* Close button */}
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close sign-in"
          className="absolute top-3.5 right-3.5 md:top-5 md:right-5 z-20 w-[38px] h-[38px] rounded-full border border-sand-300 bg-cream-50/95 text-cocoa-900 flex items-center justify-center hover:bg-sand-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-blush-700 focus-visible:outline-offset-2"
        >
          <X size={18} strokeWidth={1.75} />
        </button>

        {/* Left photo panel (top 180px banner on mobile) */}
        <div
          className="relative w-full h-[180px] md:w-1/2 md:h-full shrink-0 overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoSrc}
            alt={heroSweet.alt}
            className="w-full h-full object-cover object-[50%_35%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to bottom, rgba(69,33,4,0.15) 0%, rgba(69,33,4,0.85) 100%)",
            }}
          />

          <div className="absolute inset-x-0 bottom-0 p-5 md:p-8 flex flex-col gap-2.5 md:gap-3.5">
            <p className="font-heading font-medium text-[22px] md:text-[30px] leading-[1.15] text-cream-50">
              Sweet like Mishri.
              <br />
              Soft like a hug.
            </p>

            <div className="min-h-[36px] md:min-h-[42px]">
              <p className="text-[13px] md:text-[13.5px] text-caramel-100 leading-snug">
                <span className="font-semibold">{currentSlide.title}</span> —{" "}
                {currentSlide.description}
              </p>
            </div>

            <div className="flex items-center gap-2" role="group" aria-label="Member benefits">
              {BENEFIT_SLIDES.map((slide, i) => (
                <button
                  key={slide.title}
                  type="button"
                  onClick={() => setSlideIdx(i)}
                  aria-label={`Show benefit ${i + 1}: ${slide.title}`}
                  aria-pressed={i === slideIdx}
                  className={cn(
                    "h-2 rounded-full transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-cream-50 focus-visible:outline-offset-2",
                    i === slideIdx
                      ? "w-6 bg-cream-50"
                      : "w-2 bg-cream-50/45 hover:bg-cream-50/75"
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right form panel */}
        <div className="flex-1 md:w-1/2 overflow-y-auto p-6 pb-8 md:px-[44px] md:py-[46px]">
          <SignInFlow
            titleId={titleId}
            onFinished={onClose}
            onNavigate={onClose}
            isModal
          />
        </div>
      </div>
    </div>
  );
}
