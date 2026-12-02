const RECENT_KEY = "cm_recent_searches";
const MAX_RECENT = 6;

export function getRecentSearches(): string[] {
  try {
    if (typeof window === "undefined" || !window.localStorage) return [];
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
      .slice(0, MAX_RECENT);
  } catch {
    return [];
  }
}

export function saveRecentSearch(query: string): string[] {
  const trimmed = query.trim();
  if (!trimmed) return getRecentSearches();
  try {
    const existing = getRecentSearches().filter(
      (item) => item.toLowerCase() !== trimmed.toLowerCase()
    );
    const next = [trimmed, ...existing].slice(0, MAX_RECENT);
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    }
    return next;
  } catch {
    return [];
  }
}

export function clearRecentSearches(): void {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.removeItem(RECENT_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}
