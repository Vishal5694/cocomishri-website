import type { DepartmentId } from "@/lib/navigation";
import type { SearchEntry } from "./search-index";
import {
  SYNONYM_RULES,
  DEPARTMENT_WORDS,
  HELP_INTENT_WORDS,
} from "./synonyms";

export type MatchType =
  | "exact"
  | "combo"
  | "prefix"
  | "synonym"
  | "keyword"
  | "fuzzy";

export interface SearchHit {
  entry: SearchEntry;
  score: number;
  matchType: MatchType;
}

export interface SearchResults {
  categories: SearchHit[];
  ages: SearchHit[];
  occasions: SearchHit[];
  help: SearchHit[];
  didYouMean?: { label: string; href: string };
  totalCount: number;
}

const AGE_BUCKETS: {
  minM: number;
  maxM: number;
  slugs: Partial<Record<DepartmentId | "default", string>>;
}[] = [
  { minM: 0, maxM: 6, slugs: { default: "/collections/age-0-6m" } },
  { minM: 6, maxM: 12, slugs: { default: "/collections/age-6-12m" } },
  { minM: 12, maxM: 24, slugs: { default: "/collections/age-1-2y" } },
  {
    minM: 24,
    maxM: 48,
    slugs: {
      girls: "/collections/girls-2-4y",
      boys: "/collections/boys-2-4y",
      default: "/collections/girls-2-4y",
    },
  },
  {
    minM: 48,
    maxM: 72,
    slugs: {
      girls: "/collections/girls-4-6y",
      boys: "/collections/boys-4-6y",
      default: "/collections/girls-4-6y",
    },
  },
  {
    minM: 72,
    maxM: 96,
    slugs: {
      girls: "/collections/girls-6-8y",
      boys: "/collections/boys-6-8y",
      default: "/collections/girls-6-8y",
    },
  },
  {
    minM: 96,
    maxM: 144,
    slugs: {
      girls: "/collections/girls-8-12y",
      boys: "/collections/boys-8-12y",
      default: "/collections/girls-8-12y",
    },
  },
];

export function singulariseToken(word: string): string {
  if (word.length <= 3) return word;
  if (word === "boys" || word === "girls" || word === "babies") return word;
  if (word.endsWith("ies") && word.length > 4) {
    return `${word.slice(0, -3)}y`;
  }
  if (word.endsWith("sses") && word.length > 5) {
    return word.slice(0, -2);
  }
  if (word.endsWith("s") && !word.endsWith("ss")) {
    return word.slice(0, -1);
  }
  return word;
}

export function normaliseText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[–—\-_/.,'’!?+·]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenise(raw: string): string[] {
  const norm = normaliseText(raw);
  if (!norm) return [];
  return norm.split(" ").filter(Boolean);
}

export function damerauLevenshtein(a: string, b: string): number {
  const alen = a.length;
  const blen = b.length;
  if (alen === 0) return blen;
  if (blen === 0) return alen;

  const dp: number[][] = Array.from({ length: alen + 1 }, () =>
    new Array<number>(blen + 1).fill(0)
  );

  for (let i = 0; i <= alen; i++) dp[i][0] = i;
  for (let j = 0; j <= blen; j++) dp[0][j] = j;

  for (let i = 1; i <= alen; i++) {
    for (let j = 1; j <= blen; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + cost);
      }
    }
  }
  return dp[alen][blen];
}

function parseAgeTargetHrefs(
  normQuery: string,
  dept?: DepartmentId
): Set<string> {
  const hrefs = new Set<string>();

  const monthMatch = normQuery.match(/\b(\d{1,2})\s*(months?|mos?|m)\b/);
  const yearMatch = normQuery.match(/\b(\d{1,2})\s*(years?|yrs?|yr|y)\b/);

  let months: number | null = null;
  if (monthMatch) {
    months = Number(monthMatch[1]);
  } else if (yearMatch) {
    months = Number(yearMatch[1]) * 12;
  } else if (/\b(newborn|new born|infant)\b/.test(normQuery)) {
    months = 3;
  }

  if (months === null || Number.isNaN(months)) return hrefs;

  for (const bucket of AGE_BUCKETS) {
    if (months >= bucket.minM && months <= bucket.maxM) {
      if (dept && bucket.slugs[dept]) {
        hrefs.add(bucket.slugs[dept]!);
      } else if (bucket.slugs.default) {
        hrefs.add(bucket.slugs.default);
      }
      if (!dept) {
        if (bucket.slugs.girls) hrefs.add(bucket.slugs.girls);
        if (bucket.slugs.boys) hrefs.add(bucket.slugs.boys);
      }
    }
  }

  return hrefs;
}

export function searchSite(
  rawQuery: string,
  index: readonly SearchEntry[]
): SearchResults {
  const normQuery = normaliseText(rawQuery);
  if (!normQuery) {
    return { categories: [], ages: [], occasions: [], help: [], totalCount: 0 };
  }

  const rawTokens = tokenise(rawQuery);
  const tokens = rawTokens.map(singulariseToken);

  // Detect department & help intent
  let detectedDept: DepartmentId | undefined;
  let hasHelpIntent = false;
  for (const tok of rawTokens) {
    if (!detectedDept && DEPARTMENT_WORDS[tok]) {
      detectedDept = DEPARTMENT_WORDS[tok];
    }
    if (HELP_INTENT_WORDS.has(tok) || HELP_INTENT_WORDS.has(singulariseToken(tok))) {
      hasHelpIntent = true;
    }
  }

  // Expand synonyms from phrase or tokens
  const synonymTargets: string[] = [];
  let synonymHint: string | undefined;
  for (const rule of SYNONYM_RULES) {
    const triggered = rule.triggers.some((trig) => {
      const normTrig = normaliseText(trig);
      if (normTrig.includes(" ")) {
        return normQuery.includes(normTrig);
      }
      return (
        rawTokens.includes(normTrig) ||
        tokens.includes(singulariseToken(normTrig)) ||
        tokens.some((t) => t.length >= 3 && normTrig.startsWith(t)) ||
        (normTrig.length >= 4 &&
          rawTokens.some((t) => {
            const maxDist = t.length >= 7 ? 2 : t.length >= 4 ? 1 : 0;
            return maxDist > 0 && damerauLevenshtein(t, normTrig) <= maxDist;
          }))
      );
    });
    if (triggered) {
      synonymTargets.push(...rule.targets.map(normaliseText));
      if (!synonymHint && rule.displayHint) {
        synonymHint = rule.displayHint;
      }
    }
  }

  const parsedAgeHrefs = parseAgeTargetHrefs(normQuery, detectedDept);

  // Non-department content tokens for combo matching
  const contentTokens = tokens.filter((t) => !DEPARTMENT_WORDS[t]);

  const hits: SearchHit[] = [];

  for (const entry of index) {
    const normLabel = normaliseText(entry.label);
    const labelWords = normLabel.split(" ").filter(Boolean);
    const labelSingulars = labelWords.map(singulariseToken);
    const normKeywords = entry.keywords.map(normaliseText);
    const allWords = Array.from(
      new Set([
        ...labelWords,
        ...labelSingulars,
        ...normKeywords.flatMap((k) => {
          const parts = k.split(" ");
          return [...parts, ...parts.map(singulariseToken)];
        }),
      ])
    );

    let score = 0;
    let matchType: MatchType | null = null;

    // 1. Exact label match
    if (normLabel === normQuery) {
      score = 100;
      matchType = "exact";
    }
    // 2. Parsed age match
    else if (parsedAgeHrefs.has(entry.href)) {
      score = detectedDept && entry.department === detectedDept ? 88 : 76;
      matchType = detectedDept ? "combo" : "keyword";
    }
    // 3. Department + category combo (e.g. "girls dress", "baby romper")
    else if (
      detectedDept &&
      entry.department === detectedDept &&
      contentTokens.length > 0 &&
      contentTokens.some((tok) =>
        allWords.some((w) => w.startsWith(tok)) ||
        synonymTargets.some((st) => normLabel.includes(st) || normKeywords.some((k) => k.includes(st)))
      )
    ) {
      score = 85;
      matchType = "combo";
    }
    // 4. Prefix match on label or keyword words
    else if (
      tokens.some(
        (tok) =>
          tok.length >= 2 &&
          allWords.some((w) => w.startsWith(tok))
      )
    ) {
      const fullPrefix =
        normLabel.startsWith(normQuery) ||
        normKeywords.some((k) => k.startsWith(normQuery));
      score = fullPrefix ? 74 : 68;
      matchType = "prefix";
    }
    // 5. Synonym match
    else if (
      synonymTargets.some(
        (st) =>
          normLabel.includes(st) ||
          normKeywords.some((k) => k.includes(st))
      )
    ) {
      const exactSyn = synonymTargets.some(
        (st) => normLabel === st || normKeywords.some((k) => k === st)
      );
      score = exactSyn ? 72 : 60;
      if (detectedDept && entry.department === detectedDept) {
        score += 18;
      }
      matchType = "synonym";
    }
    // 6. Fuzzy Damerau-Levenshtein match
    else {
      let bestFuzzy = false;
      for (const tok of rawTokens) {
        if (tok.length < 4) continue;
        const maxDist = tok.length >= 7 ? 2 : 1;
        if (
          allWords.some(
            (w) =>
              w.length >= 4 &&
              Math.abs(w.length - tok.length) <= maxDist &&
              damerauLevenshtein(tok, w) <= maxDist
          )
        ) {
          bestFuzzy = true;
          break;
        }
      }
      if (bestFuzzy) {
        score = 35;
        if (detectedDept && entry.department === detectedDept) {
          score += 10;
        }
        matchType = "fuzzy";
      }
    }

    if (matchType === null) continue;

    // Boost if department matches
    if (detectedDept && entry.department === detectedDept && matchType !== "combo") {
      score += 8;
    }

    // Demote help pages unless help intent is present
    if (entry.group === "help" && !hasHelpIntent) {
      score -= 25;
    }

    hits.push({ entry, score, matchType });
  }

  hits.sort((a, b) => b.score - a.score);

  const categories = hits
    .filter((h) => h.entry.group === "category")
    .slice(0, 5);
  const ages = hits.filter((h) => h.entry.group === "age").slice(0, 3);
  const occasions = hits
    .filter((h) => h.entry.group === "occasion")
    .slice(0, 3);
  const help = hits.filter((h) => h.entry.group === "help").slice(0, 3);

  const totalCount =
    categories.length + ages.length + occasions.length + help.length;

  const topHit = hits[0];
  let didYouMean: { label: string; href: string } | undefined;
  if (
    topHit &&
    (topHit.matchType === "synonym" || topHit.matchType === "fuzzy") &&
    normaliseText(topHit.entry.label) !== normQuery
  ) {
    didYouMean = {
      label: topHit.entry.label,
      href: topHit.entry.href,
    };
  }

  return {
    categories,
    ages,
    occasions,
    help,
    ...(didYouMean ? { didYouMean } : {}),
    totalCount,
  };
}
