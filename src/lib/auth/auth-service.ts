import {
  AUTH_CONFIG,
  isValidEmail,
  isValidIndianMobile,
} from "./auth-config";

export type OtpChannel = "sms" | "whatsapp";

export interface AuthUser {
  id: string;
  phone?: string;
  email?: string;
  name?: string;
  whatsappUpdates: boolean;
  provider?: "phone" | "email" | "google";
}

export interface AuthVerifyResult {
  user: AuthUser;
  isNewUser: boolean;
}

export interface AuthService {
  sendPhoneOtp(phone: string, channel: OtpChannel): Promise<void>;
  sendEmailOtp(email: string): Promise<void>;
  verifyPhoneOtp(
    phone: string,
    code: string,
    options?: { whatsappUpdates?: boolean }
  ): Promise<AuthVerifyResult>;
  verifyEmailOtp(
    email: string,
    code: string,
    options?: { whatsappUpdates?: boolean }
  ): Promise<AuthVerifyResult>;
  signInWithGoogle(options?: {
    whatsappUpdates?: boolean;
  }): Promise<AuthVerifyResult>;
  updateProfile(
    patch: Partial<Pick<AuthUser, "name" | "whatsappUpdates">>
  ): Promise<AuthUser | null>;
  signOut(): Promise<void>;
  getUser(): AuthUser | null;
  onChange(cb: (user: AuthUser | null) => void): () => void;
}

const STORAGE_KEY = "cm_mock_user";
const KNOWN_IDENTITIES_KEY = "cm_mock_known_users";
const MOCK_DELAY_MS = 600;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (!parsed || typeof parsed.id !== "string") return null;
    return {
      id: parsed.id,
      phone: typeof parsed.phone === "string" ? parsed.phone : undefined,
      email: typeof parsed.email === "string" ? parsed.email : undefined,
      name: typeof parsed.name === "string" ? parsed.name : undefined,
      whatsappUpdates: Boolean(parsed.whatsappUpdates),
      provider: parsed.provider,
    };
  } catch {
    return null;
  }
}

function writeStoredUser(user: AuthUser | null): void {
  if (typeof window === "undefined") return;
  try {
    if (user) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function readKnownProfiles(): Record<string, { name?: string; whatsappUpdates: boolean }> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KNOWN_IDENTITIES_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<
      string,
      { name?: string; whatsappUpdates: boolean }
    >;
  } catch {
    return {};
  }
}

function writeKnownProfile(
  identity: string,
  profile: { name?: string; whatsappUpdates: boolean }
): void {
  if (typeof window === "undefined") return;
  try {
    const map = readKnownProfiles();
    map[identity] = profile;
    window.localStorage.setItem(KNOWN_IDENTITIES_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

function createMockAuthService(): AuthService {
  const listeners = new Set<(user: AuthUser | null) => void>();

  const emit = (user: AuthUser | null) => {
    for (const cb of listeners) {
      cb(user);
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY) {
        emit(readStoredUser());
      }
    });
  }

  return {
    async sendPhoneOtp(phone: string, _channel: OtpChannel) {
      const digits = phone.replace(/\D/g, "").slice(-10);
      if (!isValidIndianMobile(digits)) {
        throw new Error("Please enter a valid 10-digit mobile number.");
      }
      await delay(MOCK_DELAY_MS);
    },

    async sendEmailOtp(email: string) {
      if (!isValidEmail(email)) {
        throw new Error("Please enter a valid email address.");
      }
      await delay(MOCK_DELAY_MS);
    },

    async verifyPhoneOtp(phone, code, options) {
      const digits = phone.replace(/\D/g, "").slice(-10);
      if (!isValidIndianMobile(digits)) {
        throw new Error("Please enter a valid 10-digit mobile number.");
      }
      await delay(MOCK_DELAY_MS);
      if (code !== AUTH_CONFIG.testCode) {
        throw new Error("That code doesn't match. Please try again.");
      }
      const fullPhone = `+91${digits}`;
      const known = readKnownProfiles();
      const existing = known[fullPhone];
      const isNewUser = !existing;
      const user: AuthUser = {
        id: `mock-phone-${digits}`,
        phone: fullPhone,
        name: existing?.name,
        whatsappUpdates: options?.whatsappUpdates ?? existing?.whatsappUpdates ?? false,
        provider: "phone",
      };
      writeStoredUser(user);
      writeKnownProfile(fullPhone, {
        name: user.name,
        whatsappUpdates: user.whatsappUpdates,
      });
      emit(user);
      return { user, isNewUser };
    },

    async verifyEmailOtp(email, code, options) {
      const cleanEmail = email.trim().toLowerCase();
      if (!isValidEmail(cleanEmail)) {
        throw new Error("Please enter a valid email address.");
      }
      await delay(MOCK_DELAY_MS);
      if (code !== AUTH_CONFIG.testCode) {
        throw new Error("That code doesn't match. Please try again.");
      }
      const known = readKnownProfiles();
      const existing = known[cleanEmail];
      const isNewUser = !existing;
      const user: AuthUser = {
        id: `mock-email-${cleanEmail}`,
        email: cleanEmail,
        name: existing?.name,
        whatsappUpdates: options?.whatsappUpdates ?? existing?.whatsappUpdates ?? false,
        provider: "email",
      };
      writeStoredUser(user);
      writeKnownProfile(cleanEmail, {
        name: user.name,
        whatsappUpdates: user.whatsappUpdates,
      });
      emit(user);
      return { user, isNewUser };
    },

    async signInWithGoogle(options) {
      await delay(MOCK_DELAY_MS);
      const identity = "google-user";
      const known = readKnownProfiles();
      const existing = known[identity];
      const isNewUser = !existing;
      const user: AuthUser = {
        id: "mock-google-1",
        name: existing?.name ?? "Google user",
        whatsappUpdates: options?.whatsappUpdates ?? existing?.whatsappUpdates ?? false,
        provider: "google",
      };
      writeStoredUser(user);
      writeKnownProfile(identity, {
        name: user.name,
        whatsappUpdates: user.whatsappUpdates,
      });
      emit(user);
      return { user, isNewUser };
    },

    async updateProfile(patch) {
      const current = readStoredUser();
      if (!current) return null;
      const updated: AuthUser = {
        ...current,
        ...(patch.name !== undefined
          ? { name: patch.name.trim() || undefined }
          : {}),
        ...(patch.whatsappUpdates !== undefined
          ? { whatsappUpdates: patch.whatsappUpdates }
          : {}),
      };
      writeStoredUser(updated);
      const identity =
        updated.phone ??
        updated.email ??
        (updated.provider === "google" ? "google-user" : updated.id);
      writeKnownProfile(identity, {
        name: updated.name,
        whatsappUpdates: updated.whatsappUpdates,
      });
      emit(updated);
      return updated;
    },

    async signOut() {
      await delay(200);
      writeStoredUser(null);
      emit(null);
    },

    getUser() {
      return readStoredUser();
    },

    onChange(cb) {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
  };
}

// Minimal client interface for Supabase Auth when NEXT_PUBLIC_AUTH_MODE === "live"
interface SupabaseAuthClientLike {
  auth: {
    signInWithOtp(params: Record<string, unknown>): Promise<{ error: { message: string } | null }>;
    verifyOtp(params: Record<string, unknown>): Promise<{
      data: { user: { id: string; phone?: string; email?: string } | null };
      error: { message: string } | null;
    }>;
    signInWithOAuth(params: { provider: "google" }): Promise<{ error: { message: string } | null }>;
    signOut(): Promise<{ error: { message: string } | null }>;
    onAuthStateChange(
      cb: (event: string, session: { user: { id: string; phone?: string; email?: string } } | null) => void
    ): { data: { subscription: { unsubscribe(): void } } };
  };
}

function createLiveAuthService(): AuthService {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // TODO: Install @supabase/supabase-js and initialize createClient(supabaseUrl, supabaseAnonKey)
  // TODO: profiles table (name, whatsapp_updates) with RLS when live.
  const getClient = (): SupabaseAuthClientLike => {
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error(
        "Live authentication is not configured yet. Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY."
      );
    }
    throw new Error(
      "Live Supabase client is not wired yet. Switch NEXT_PUBLIC_AUTH_MODE to mock or install @supabase/supabase-js."
    );
  };

  return {
    async sendPhoneOtp(phone, channel) {
      const client = getClient();
      const { error } = await client.auth.signInWithOtp({
        phone: `+91${phone.replace(/\D/g, "").slice(-10)}`,
        options: { channel },
      });
      if (error) throw new Error(error.message);
    },
    async sendEmailOtp(email) {
      const client = getClient();
      const { error } = await client.auth.signInWithOtp({ email: email.trim() });
      if (error) throw new Error(error.message);
    },
    async verifyPhoneOtp(phone, code, options) {
      const client = getClient();
      const { data, error } = await client.auth.verifyOtp({
        phone: `+91${phone.replace(/\D/g, "").slice(-10)}`,
        token: code,
        type: "sms",
      });
      if (error || !data.user) {
        throw new Error(error?.message ?? "That code doesn't match. Please try again.");
      }
      return {
        user: {
          id: data.user.id,
          phone: data.user.phone,
          whatsappUpdates: Boolean(options?.whatsappUpdates),
          provider: "phone",
        },
        isNewUser: false,
      };
    },
    async verifyEmailOtp(email, code, options) {
      const client = getClient();
      const { data, error } = await client.auth.verifyOtp({
        email: email.trim(),
        token: code,
        type: "email",
      });
      if (error || !data.user) {
        throw new Error(error?.message ?? "That code doesn't match. Please try again.");
      }
      return {
        user: {
          id: data.user.id,
          email: data.user.email,
          whatsappUpdates: Boolean(options?.whatsappUpdates),
          provider: "email",
        },
        isNewUser: false,
      };
    },
    async signInWithGoogle() {
      const client = getClient();
      const { error } = await client.auth.signInWithOAuth({ provider: "google" });
      if (error) throw new Error(error.message);
      throw new Error("Redirecting to Google...");
    },
    async updateProfile() {
      // TODO: profiles table (name, whatsapp_updates) with RLS when live.
      return null;
    },
    async signOut() {
      const client = getClient();
      await client.auth.signOut();
    },
    getUser() {
      return null;
    },
    onChange() {
      return () => {};
    },
  };
}

export const authService: AuthService =
  AUTH_CONFIG.mode === "live" ? createLiveAuthService() : createMockAuthService();
