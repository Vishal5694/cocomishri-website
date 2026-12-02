"use client";

import * as React from "react";
import { authService, type AuthUser } from "./auth-service";
import { SignInModal } from "@/components/auth/SignInModal";

interface AuthContextValue {
  user: AuthUser | null;
  isLoaded: boolean;
  isModalOpen: boolean;
  openSignIn: (triggerEl?: HTMLElement | null) => void;
  closeSignIn: () => void;
  signOut: () => Promise<void>;
  updateProfile: (
    patch: Partial<Pick<AuthUser, "name" | "whatsappUpdates">>
  ) => Promise<AuthUser | null>;
  showToast: (message: string) => void;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [isLoaded, setIsLoaded] = React.useState(false);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const triggerRef = React.useRef<HTMLElement | null>(null);
  const toastTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    setUser(authService.getUser());
    setIsLoaded(true);
    const unsub = authService.onChange((nextUser) => {
      setUser(nextUser);
    });
    return () => {
      unsub();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = React.useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  const openSignIn = React.useCallback((triggerEl?: HTMLElement | null) => {
    triggerRef.current =
      triggerEl ??
      (typeof document !== "undefined"
        ? (document.activeElement as HTMLElement | null)
        : null);
    setIsModalOpen(true);
  }, []);

  const closeSignIn = React.useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const signOut = React.useCallback(async () => {
    await authService.signOut();
    showToast("You've signed out");
  }, [showToast]);

  const updateProfile = React.useCallback(
    async (patch: Partial<Pick<AuthUser, "name" | "whatsappUpdates">>) => {
      return authService.updateProfile(patch);
    },
    []
  );

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      isLoaded,
      isModalOpen,
      openSignIn,
      closeSignIn,
      signOut,
      updateProfile,
      showToast,
    }),
    [user, isLoaded, isModalOpen, openSignIn, closeSignIn, signOut, updateProfile, showToast]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      <SignInModal
        isOpen={isModalOpen}
        onClose={closeSignIn}
        triggerRef={triggerRef}
      />
      {toastMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] bg-cocoa-900 text-cream-50 text-sm font-medium px-5 py-2.5 rounded-pill shadow-lg pointer-events-none"
        >
          {toastMessage}
        </div>
      ) : null}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}

export function useSignIn() {
  const { openSignIn, closeSignIn, isModalOpen } = useAuth();
  return { openSignIn, closeSignIn, isModalOpen };
}
