import { registerHooks } from "node:module";
import path from "node:path";
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const repoRoot = process.cwd();

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const candidate = path.resolve(repoRoot, "src", specifier.slice(2));
      const resolved = fs.existsSync(`${candidate}.ts`)
        ? `${candidate}.ts`
        : fs.existsSync(`${candidate}.tsx`)
          ? `${candidate}.tsx`
          : `${candidate}/index.ts`;
      return nextResolve(pathToFileURL(resolved).href, context);
    }
    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      !path.extname(specifier) &&
      context.parentURL
    ) {
      const parentDir = path.dirname(new URL(context.parentURL).pathname);
      const candidate = path.resolve(parentDir, specifier);
      if (fs.existsSync(`${candidate}.ts`)) {
        return nextResolve(pathToFileURL(`${candidate}.ts`).href, context);
      }
    }
    return nextResolve(specifier, context);
  },
});

const { SEARCH_INDEX } = await import("../src/lib/search/search-index.ts");
const { searchSite } = await import("../src/lib/search/searchSite.ts");

function assertNoDuplicateLabels(res) {
  for (const list of [res.categories, res.ages, res.occasions, res.help]) {
    const labels = list.map((h) => h.entry.label);
    assert.equal(
      new Set(labels).size,
      labels.length,
      `Duplicate labels found: ${labels.join(", ")}`
    );
  }
}

describe("searchSite", () => {
  it('matches romper to "Baby girls · One-pieces" and "Baby boys · One-pieces"', () => {
    const res = searchSite("romper", SEARCH_INDEX);
    const labels = res.categories.map((h) => h.entry.label);
    assert.ok(labels.includes("Baby girls · One-pieces"));
    assert.ok(labels.includes("Baby boys · One-pieces"));
    assertNoDuplicateLabels(res);
  });

  it("matches prefix romp to one-pieces", () => {
    const res = searchSite("romp", SEARCH_INDEX);
    assert.ok(
      res.categories.some((h) => h.entry.href.includes("one-pieces"))
    );
    assertNoDuplicateLabels(res);
  });

  it("maps frock to dresses", () => {
    const res = searchSite("frock", SEARCH_INDEX);
    assert.ok(res.categories.some((h) => h.entry.href.includes("dresses")));
    assertNoDuplicateLabels(res);
  });

  it("maps kurta to ethnic wear", () => {
    const res = searchSite("kurta", SEARCH_INDEX);
    assert.ok(res.categories.some((h) => h.entry.href.includes("ethnic-wear")));
    assertNoDuplicateLabels(res);
  });

  it("maps namkaran to Naming ceremony (occasion) first", () => {
    const res = searchSite("namkaran", SEARCH_INDEX);
    assert.equal(res.occasions[0]?.entry.label, "Naming ceremony");
    assert.equal(res.didYouMean?.label, "Naming ceremony");
    assertNoDuplicateLabels(res);
  });

  it("handles typo nite suit -> Nightwear", () => {
    const res = searchSite("nite suit", SEARCH_INDEX);
    assert.ok(res.categories.some((h) => h.entry.href.includes("nightwear")));
    assertNoDuplicateLabels(res);
  });

  it('matches "girls dress 2 years" to Girls · Dresses and Girls · 2–4 years', () => {
    const res = searchSite("girls dress 2 years", SEARCH_INDEX);
    assert.equal(res.categories[0]?.entry.label, "Girls · Dresses");
    assert.equal(res.ages[0]?.entry.href, "/collections/girls-2-4y");
    assertNoDuplicateLabels(res);
  });

  it("returns no age chips and shows age-range note for 13 years", () => {
    const res = searchSite("13 years", SEARCH_INDEX);
    assert.equal(res.ages.length, 0);
    assert.equal(res.ageNote, "We make clothes for ages 0–12 years");
  });

  it("maps 12 years boy to Boys · 8–12 years then Boys · 6–8 years only", () => {
    const res = searchSite("12 years boy", SEARCH_INDEX);
    assert.deepEqual(
      res.ages.map((h) => h.entry.href),
      ["/collections/boys-8-12y", "/collections/boys-6-8y"]
    );
    assertNoDuplicateLabels(res);
  });

  it("maps 18 months to 1–2 years then 6–12 months", () => {
    const res = searchSite("18 months", SEARCH_INDEX);
    assert.deepEqual(
      res.ages.map((h) => h.entry.href),
      ["/collections/age-1-2y", "/collections/age-6-12m"]
    );
    assertNoDuplicateLabels(res);
  });

  it("maps gift for baby shower to Baby shower gifts first and no age chips", () => {
    const res = searchSite("gift for baby shower", SEARCH_INDEX);
    assert.equal(res.categories[0]?.entry.label, "Baby shower gifts");
    assert.equal(res.ages.length, 0);
    assertNoDuplicateLabels(res);
  });

  it("maps co-ord set to Sets only (no help or occasions)", () => {
    const res = searchSite("co-ord set", SEARCH_INDEX);
    assert.ok(res.categories.length > 0);
    assert.ok(res.categories.every((h) => h.entry.href.includes("-sets")));
    assert.equal(res.help.length, 0);
    assert.equal(res.occasions.length, 0);
    assertNoDuplicateLabels(res);
  });

  it("maps t-shirt to Tops", () => {
    const res = searchSite("t-shirt", SEARCH_INDEX);
    assert.ok(res.categories.some((h) => h.entry.href.includes("-tops")));
    assertNoDuplicateLabels(res);
  });

  it("maps shorts to Bottoms", () => {
    const res = searchSite("shorts", SEARCH_INDEX);
    assert.ok(res.categories.some((h) => h.entry.href.includes("-bottoms")));
    assertNoDuplicateLabels(res);
  });

  it("maps lehenga to Girls · Ethnic wear first", () => {
    const res = searchSite("lehenga", SEARCH_INDEX);
    assert.equal(res.categories[0]?.entry.label, "Girls · Ethnic wear");
    assertNoDuplicateLabels(res);
  });

  it("maps muslin to Fabric & care", () => {
    const res = searchSite("muslin", SEARCH_INDEX);
    assert.ok(res.help.some((h) => h.entry.href === "/fabric-care"));
    assertNoDuplicateLabels(res);
  });

  it("maps refund to Returns and cod to Shipping", () => {
    const refundRes = searchSite("refund", SEARCH_INDEX);
    assert.ok(refundRes.help.some((h) => h.entry.href === "/returns"));
    const codRes = searchSite("cod", SEARCH_INDEX);
    assert.ok(codRes.help.some((h) => h.entry.href === "/shipping"));
  });

  it("returns empty for gibberish", () => {
    const res = searchSite("xqzwvkp", SEARCH_INDEX);
    assert.equal(res.totalCount, 0);
  });

  it("does not show didYouMean for normal words or plain synonyms", () => {
    assert.equal(searchSite("romper", SEARCH_INDEX).didYouMean, undefined);
    assert.equal(searchSite("size", SEARCH_INDEX).didYouMean, undefined);
  });

  it("shows didYouMean for typos and local words", () => {
    const niteRes = searchSite("nite suit", SEARCH_INDEX);
    assert.ok(niteRes.didYouMean);

    const namkaranRes = searchSite("namkaran", SEARCH_INDEX);
    assert.equal(namkaranRes.didYouMean?.label, "Naming ceremony");
  });

  it("prefers Baby boys for rompers baby boy", () => {
    const res = searchSite("rompers baby boy", SEARCH_INDEX);
    assert.equal(res.categories[0]?.entry.label, "Baby boys · One-pieces");
  });

  it("prefers Baby girls and 0–6 months for baby girl 0-6 months", () => {
    const res = searchSite("baby girl 0-6 months", SEARCH_INDEX);
    assert.ok(res.categories[0]?.entry.label.startsWith("Baby girls"));
    assert.ok(res.ages[0]?.entry.label.includes("0–6 months"));
  });

  it("uses '·' rather than '–' between words in all non-age labels", () => {
    const ageRangeRe = /\b(0–6|6–12)\s+months\b|\b(1–2|2–4|4–6|6–8|8–12)\s+years\b/;
    for (const entry of SEARCH_INDEX) {
      if (entry.label.includes("–")) {
        assert.ok(
          ageRangeRe.test(entry.label),
          `Unexpected en-dash in label: ${entry.label}`
        );
      }
    }
  });
});
