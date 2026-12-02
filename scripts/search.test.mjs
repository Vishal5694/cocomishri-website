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
        : `${candidate}.tsx`;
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

describe("searchSite", () => {
  it("matches romper to one-pieces", () => {
    const res = searchSite("romper", SEARCH_INDEX);
    assert.ok(res.categories.length > 0);
    assert.ok(
      res.categories.some((h) => h.entry.href.includes("one-pieces"))
    );
  });

  it("matches prefix romp to one-pieces", () => {
    const res = searchSite("romp", SEARCH_INDEX);
    assert.ok(res.categories.length > 0);
    assert.ok(
      res.categories.some((h) => h.entry.href.includes("one-pieces"))
    );
  });

  it("maps frock to dresses", () => {
    const res = searchSite("frock", SEARCH_INDEX);
    assert.ok(res.categories.some((h) => h.entry.href.includes("dresses")));
  });

  it("maps kurta to ethnic wear", () => {
    const res = searchSite("kurta", SEARCH_INDEX);
    assert.ok(res.categories.some((h) => h.entry.href.includes("ethnic-wear")));
  });

  it("maps namkaran to Naming ceremony with didYouMean", () => {
    const res = searchSite("namkaran", SEARCH_INDEX);
    assert.ok(
      res.occasions.some((h) => h.entry.href === "/collections/naming-ceremony")
    );
    assert.equal(res.didYouMean?.label, "Naming ceremony");
  });

  it("handles typo nite suit -> Nightwear", () => {
    const res = searchSite("nite suit", SEARCH_INDEX);
    assert.ok(res.categories.some((h) => h.entry.href.includes("nightwear")));
  });

  it('matches "girls dress 2 years" to Girls dresses and 2-4 years', () => {
    const res = searchSite("girls dress 2 years", SEARCH_INDEX);
    assert.ok(
      res.categories.some((h) => h.entry.href === "/collections/girls-dresses")
    );
    assert.ok(res.ages.some((h) => h.entry.href === "/collections/girls-2-4y"));
  });

  it('matches "6 months" to 0-6 months / 6-12 months', () => {
    const res = searchSite("6 months", SEARCH_INDEX);
    assert.ok(
      res.ages.some(
        (h) =>
          h.entry.href === "/collections/age-0-6m" ||
          h.entry.href === "/collections/age-6-12m"
      )
    );
  });

  it("maps refund to Returns", () => {
    const res = searchSite("refund", SEARCH_INDEX);
    assert.ok(res.help.some((h) => h.entry.href === "/returns"));
  });

  it("maps cod to Shipping", () => {
    const res = searchSite("cod", SEARCH_INDEX);
    assert.ok(res.help.some((h) => h.entry.href === "/shipping"));
  });

  it("returns empty for gibberish", () => {
    const res = searchSite("xqzwvkp", SEARCH_INDEX);
    assert.equal(res.totalCount, 0);
    assert.equal(res.categories.length, 0);
    assert.equal(res.ages.length, 0);
    assert.equal(res.occasions.length, 0);
    assert.equal(res.help.length, 0);
  });
});
