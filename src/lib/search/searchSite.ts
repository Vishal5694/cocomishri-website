import type { DepartmentId } from "@/lib/navigation";
import type { SearchEntry } from "./search-index";
import {
  SYNONYM_RULES,
  DEPARTMENT_WORDS,
  HELP_INTENT_WORDS,
  LOCAL_WORDS,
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
  ageNote?: string;
  totalCount: number;
}

interface AgeBucket {
  minM: number;
  maxM: number;
  slugs: Partial<Record<DepartmentId | "default", string>>;
}

const AGE_BUCKETS: AgeBucket[] = [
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
    .replace(/\bco[-\s]?ord(?:s)?\b/g, "coord")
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

interface ParsedAgeResult {
  hasAgeIntent: boolean;
  months: number | null;
  primaryHrefs: Set<string>;
  secondaryHrefs: Set<string>;
  ageNote?: string;
}

function resolveBucketHrefs(
  bucket: AgeBucket,
  dept?: DepartmentId
): string[] {
  if (dept === "girls" || dept === "boys") {
    if (bucket.slugs[dept]) return [bucket.slugs[dept]!];
    if (bucket.slugs.default) return [bucket.slugs.default];
  }
  const out: string[] = [];
  if (bucket.slugs.girls) out.push(bucket.slugs.girls);
  if (bucket.slugs.boys) out.push(bucket.slugs.boys);
  if (out.length === 0 && bucket.slugs.default) out.push(bucket.slugs.default);
  return out;
}

function parseAge(
  rawQuery: string,
  normQuery: string,
  dept?: DepartmentId
): ParsedAgeResult {
  const lowerRaw = rawQuery.toLowerCase();
  const rangeMatch = lowerRaw.match(
    /\b(\d+(?:\.\d+)?)\s*(?:[-–—]|to)\s*(\d+(?:\.\d+)?)\s*(months?|mos?|mo|m|years?|yrs?|yr|y)\b/
  );
  const monthMatch = normQuery.match(
    /\b(\d+(?:\.\d+)?)\s*(months?|mos?|mo|m)\b/
  );
  const yearMatch = normQuery.match(
    /\b(\d+(?:\.\d+)?)\s*(years?|yrs?|yr|y)\b/
  );

  let months: number | null = null;
  let exactRange: [number, number] | null = null;
  if (rangeMatch) {
    const mult = rangeMatch[3].startsWith("y") ? 12 : 1;
    const s = Number(rangeMatch[1]) * mult;
    const e = Number(rangeMatch[2]) * mult;
    exactRange = [s, e];
    months = (s + e) / 2;
  } else if (monthMatch) {
    months = Number(monthMatch[1]);
  } else if (yearMatch) {
    months = Number(yearMatch[1]) * 12;
  } else if (/\b(newborn|new born|infant)\b/.test(normQuery)) {
    months = 3;
  } else if (/\btoddler\b/.test(normQuery)) {
    months = 18;
  }

  if (months === null || Number.isNaN(months)) {
    return {
      hasAgeIntent: false,
      months: null,
      primaryHrefs: new Set(),
      secondaryHrefs: new Set(),
    };
  }

  if (months > 144) {
    return {
      hasAgeIntent: true,
      months,
      primaryHrefs: new Set(),
      secondaryHrefs: new Set(),
      ageNote: "We make clothes for ages 0–12 years",
    };
  }

  // Primary bucket: exact range match first, otherwise upper bucket on boundary
  let primaryIdx = -1;
  if (exactRange) {
    primaryIdx = AGE_BUCKETS.findIndex(
      (b) => b.minM === exactRange![0] && b.maxM === exactRange![1]
    );
  }
  if (primaryIdx === -1) {
    for (let i = AGE_BUCKETS.length - 1; i >= 0; i--) {
      const b = AGE_BUCKETS[i];
      if (months >= b.minM && months <= b.maxM) {
        primaryIdx = i;
        break;
      }
    }
  }
  if (primaryIdx === -1) primaryIdx = 0;

  const primaryBucket = AGE_BUCKETS[primaryIdx];
  const primaryHrefs = new Set(resolveBucketHrefs(primaryBucket, dept));
  const secondaryHrefs = new Set<string>();

  // Closest adjacent bucket (never a far range)
  let adjIdx: number | null = null;
  const hasPrev = primaryIdx > 0;
  const hasNext = primaryIdx < AGE_BUCKETS.length - 1;
  if (hasPrev && hasNext) {
    const distPrev = Math.abs(months - primaryBucket.minM);
    const distNext = Math.abs(primaryBucket.maxM - months);
    adjIdx = distPrev <= distNext ? primaryIdx - 1 : primaryIdx + 1;
  } else if (hasPrev) {
    adjIdx = primaryIdx - 1;
  } else if (hasNext) {
    adjIdx = primaryIdx + 1;
  }

  if (adjIdx !== null) {
    for (const href of resolveBucketHrefs(AGE_BUCKETS[adjIdx], dept)) {
      if (!primaryHrefs.has(href)) secondaryHrefs.add(href);
    }
  }

  return {
    hasAgeIntent: true,
    months,
    primaryHrefs,
    secondaryHrefs,
  };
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

  // Detect department, baby sub-department & help intent
  let detectedDept: DepartmentId | undefined;
  let hasHelpIntent = false;
  for (const tok of rawTokens) {
    if (!detectedDept && DEPARTMENT_WORDS[tok]) {
      detectedDept = DEPARTMENT_WORDS[tok];
    }
    if (
      HELP_INTENT_WORDS.has(tok) ||
      HELP_INTENT_WORDS.has(singulariseToken(tok))
    ) {
      hasHelpIntent = true;
    }
  }

  let subDept: "baby-boys" | "baby-girls" | undefined;
  if (
    /\bbaby boys?\b|\bboy baby\b/.test(normQuery) ||
    (tokens.includes("baby") && tokens.includes("boy"))
  ) {
    subDept = "baby-boys";
    detectedDept = "baby-toddler";
  } else if (
    /\bbaby girls?\b|\bgirl baby\b/.test(normQuery) ||
    (tokens.includes("baby") && tokens.includes("girl"))
  ) {
    subDept = "baby-girls";
    detectedDept = "baby-toddler";
  }

  // Parse age first; if age > 24 months, do not force baby-toddler from "baby" words
  const provisionalAge = parseAge(rawQuery, normQuery, detectedDept);
  if (
    provisionalAge.months !== null &&
    provisionalAge.months > 24 &&
    detectedDept === "baby-toddler"
  ) {
    detectedDept = undefined;
    subDept = undefined;
  }
  const ageInfo =
    provisionalAge.months !== null && provisionalAge.months > 24
      ? parseAge(rawQuery, normQuery, detectedDept)
      : provisionalAge;

  // Expand synonyms from phrase or tokens
  const synonymTargets: string[] = [];
  const exactPhraseTargets: string[] = [];
  for (const rule of SYNONYM_RULES) {
    const triggered = rule.triggers.some((trig) => {
      const normTrig = normaliseText(trig);
      if (normTrig.includes(" ")) {
        return normQuery.includes(normTrig);
      }
      return (
        rawTokens.includes(normTrig) ||
        tokens.includes(singulariseToken(normTrig)) ||
        (normTrig.length >= 3 &&
          tokens.some((t) => t.length >= 3 && normTrig.startsWith(t))) ||
        (normTrig.length >= 4 &&
          rawTokens.some((t) => {
            if (t.length < 4) return false;
            const maxDist = t.length >= 7 ? 2 : 1;
            return damerauLevenshtein(t, normTrig) <= maxDist;
          }))
      );
    });
    if (triggered) {
      for (const target of rule.targets) {
        const normTarget = normaliseText(target);
        synonymTargets.push(normTarget);
        if (normTarget.includes(" ")) {
          exactPhraseTargets.push(normTarget);
        }
      }
      if (!detectedDept && rule.departmentHint) {
        detectedDept = rule.departmentHint;
      }
    }
  }

  const contentTokens = tokens.filter((t) => !DEPARTMENT_WORDS[t]);
  const hits: SearchHit[] = [];

  for (const entry of index) {
    // Only show age entries when the query contains an age or age word
    if (entry.group === "age" && !ageInfo.hasAgeIntent) {
      continue;
    }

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
    // 2. Parsed age match (primary or closest adjacent only)
    else if (entry.group === "age") {
      if (ageInfo.primaryHrefs.has(entry.href)) {
        score = detectedDept && entry.department === detectedDept ? 95 : 88;
        matchType = detectedDept ? "combo" : "keyword";
      } else if (ageInfo.secondaryHrefs.has(entry.href)) {
        score = detectedDept && entry.department === detectedDept ? 72 : 66;
        matchType = "keyword";
      }
    }
    // 3. Exact synonym phrase match (e.g. "baby shower" -> "Baby shower gifts", "namkaran" -> "Naming ceremony")
    else if (
      exactPhraseTargets.some(
        (pt) => normLabel === pt || normKeywords.some((k) => k === pt)
      )
    ) {
      const labelMatch = exactPhraseTargets.some((pt) => normLabel === pt);
      score = labelMatch ? 96 : 86;
      matchType = "synonym";
    }
    // 4. Department + category combo
    else if (
      detectedDept &&
      entry.department === detectedDept &&
      contentTokens.length > 0 &&
      contentTokens.some(
        (tok) =>
          allWords.some((w) => w.startsWith(tok)) ||
          synonymTargets.some(
            (st) =>
              normLabel.includes(st) ||
              normKeywords.some((k) => k.includes(st))
          )
      )
    ) {
      score = 86;
      matchType = "combo";
    }
    // 5. Prefix / whole-word match (tokens <= 3 chars must match exact or prefix of a whole word)
    else if (
      tokens.some((tok) => {
        if (tok.length < 2) return false;
        return allWords.some((w) => w.startsWith(tok));
      })
    ) {
      // Avoid short tokens like "co" matching unrelated words if contentTokens is empty? No, "co" -> coord/comfort
      const fullPrefix =
        normLabel.startsWith(normQuery) ||
        normKeywords.some((k) => k.startsWith(normQuery));
      score = fullPrefix ? 74 : 66;
      matchType = "prefix";
    }
    // 6. Synonym match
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
      matchType = "synonym";
    }
    // 7. Fuzzy Damerau-Levenshtein match (ONLY for tokens >= 4 chars)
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
        matchType = "fuzzy";
      }
    }

    if (matchType === null) continue;

    // Department ranking boost / penalty
    if (detectedDept) {
      if (entry.department === detectedDept) {
        score += 18;
      } else if (
        entry.department &&
        entry.department !== "occasions" &&
        entry.group !== "help"
      ) {
        score -= 15;
      }
    }

    // Baby boy / baby girl preference within Baby + Toddler
    if (subDept) {
      const isBabyBoys =
        normLabel.includes("baby boy") ||
        entry.href.includes("baby-boys") ||
        normKeywords.some((k) => k.includes("baby boy"));
      const isBabyGirls =
        normLabel.includes("baby girl") ||
        entry.href.includes("baby-girls") ||
        normKeywords.some((k) => k.includes("baby girl"));
      if (subDept === "baby-boys") {
        if (isBabyBoys) score += 24;
        else if (isBabyGirls) score -= 18;
      } else if (subDept === "baby-girls") {
        if (isBabyGirls) score += 24;
        else if (isBabyBoys) score -= 18;
      }
    }

    // Demote help pages unless help intent is present
    if (entry.group === "help" && !hasHelpIntent) {
      score -= 45;
    }

    hits.push({ entry, score, matchType });
  }

  hits.sort((a, b) => b.score - a.score);

  const topScore = hits[0]?.score ?? 0;
  const minScore = topScore * 0.4;
  const filteredHits = hits.filter((h) => h.score >= minScore && h.score > 0);

  const dedupeTake = (group: SearchEntry["group"], max: number): SearchHit[] => {
    const out: SearchHit[] = [];
    const seenLabels = new Set<string>();
    for (const hit of filteredHits) {
      if (hit.entry.group !== group) continue;
      const key = hit.entry.label.toLowerCase();
      if (seenLabels.has(key)) continue;
      seenLabels.add(key);
      out.push(hit);
      if (out.length >= max) break;
    }
    return out;
  };

  const categories = dedupeTake("category", 5);
  const ages = dedupeTake("age", 3);
  const occasions = dedupeTake("occasion", 3);
  const help = dedupeTake("help", 3);

  const totalCount =
    categories.length + ages.length + occasions.length + help.length;

  const hasLocalWord = Array.from(LOCAL_WORDS).some((lw) =>
    lw.includes(" ")
      ? normQuery.includes(lw)
      : rawTokens.includes(lw) || tokens.includes(lw)
  );

  const topHit = filteredHits[0];
  let didYouMean: { label: string; href: string } | undefined;
  if (
    topHit &&
    (topHit.matchType === "fuzzy" || hasLocalWord) &&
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
    ...(ageInfo.ageNote ? { ageNote: ageInfo.ageNote } : {}),
    totalCount,
  };
}
