import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.resolve(process.cwd(), "out");
const SNAPSHOT_DIR = path.resolve(process.cwd(), "snapshots");
const SNAPSHOT_FILE = path.join(SNAPSHOT_DIR, "content.json");
const BASE_FILE = path.join(SNAPSHOT_DIR, "content.base.json");

function walkHtmlFiles(dir, list = []) {
  if (!fs.existsSync(dir)) return list;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtmlFiles(full, list);
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      list.push(full);
    }
  }
  return list;
}

const NAMED_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  rsquo: "\u2019",
  lsquo: "\u2018",
  rdquo: "\u201D",
  ldquo: "\u201C",
  mdash: "\u2014",
  ndash: "\u2013",
  rarr: "\u2192",
  larr: "\u2190",
  darr: "\u2193",
  middot: "\u00B7",
  times: "\u00D7",
  copy: "\u00A9",
};

function decodeEntities(str) {
  return str.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, code) => {
    if (code.startsWith("#x") || code.startsWith("#X")) {
      const cp = Number.parseInt(code.slice(2), 16);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : match;
    }
    if (code.startsWith("#")) {
      const cp = Number.parseInt(code.slice(1), 10);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : match;
    }
    return NAMED_ENTITIES[code] ?? match;
  });
}

function stripNonVisibleBlocks(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, " ");
}

const BLOCK_TAG_RE =
  /<\/?(?:br|hr|p|div|section|article|header|footer|nav|aside|main|h[1-6]|ul|ol|li|dl|dt|dd|table|thead|tbody|tr|td|th|blockquote|figure|figcaption|address|form|fieldset|legend|pre)\b[^>]*>/gi;

function normalizeText(fragment) {
  const withBlockBreaks = fragment
    .replace(BLOCK_TAG_RE, " ")
    .replace(/<[^>]+>/g, "");
  return decodeEntities(withBlockBreaks).replace(/\s+/g, " ").trim();
}

function parseAttributes(attrString) {
  const attrs = {};
  const attrRe = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let m;
  while ((m = attrRe.exec(attrString)) !== null) {
    const name = m[1].toLowerCase();
    const rawVal = m[2] ?? m[3] ?? m[4] ?? "";
    attrs[name] = decodeEntities(rawVal);
  }
  return attrs;
}

function extractPageSnapshot(html) {
  const cleaned = stripNonVisibleBlocks(html);
  const bodyMatch = cleaned.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const body = bodyMatch ? bodyMatch[1] : cleaned;

  const text = normalizeText(body);

  const images = [];
  const imgRe = /<img\b([^>]*)>/gi;
  let imgMatch;
  while ((imgMatch = imgRe.exec(body)) !== null) {
    const attrs = parseAttributes(imgMatch[1]);
    images.push({
      src: attrs.src ?? "",
      alt: attrs.alt ?? "",
    });
  }

  const links = [];
  const linkRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let linkMatch;
  while ((linkMatch = linkRe.exec(body)) !== null) {
    const attrs = parseAttributes(linkMatch[1]);
    links.push({
      href: attrs.href ?? "",
      text: normalizeText(linkMatch[2]),
    });
  }

  const headings = [];
  const headingRe = /<(h[1-3])\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let headingMatch;
  while ((headingMatch = headingRe.exec(body)) !== null) {
    headings.push({
      level: headingMatch[1].toLowerCase(),
      text: normalizeText(headingMatch[2]),
    });
  }

  const placeholders = [];
  const fieldRe = /<(?:input|textarea)\b([^>]*)>/gi;
  let fieldMatch;
  while ((fieldMatch = fieldRe.exec(body)) !== null) {
    const attrs = parseAttributes(fieldMatch[1]);
    if ("placeholder" in attrs) {
      placeholders.push(attrs.placeholder);
    }
  }

  const buttons = [];
  const btnRe = /<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
  let btnMatch;
  while ((btnMatch = btnRe.exec(body)) !== null) {
    const attrs = parseAttributes(btnMatch[1]);
    buttons.push({
      text: normalizeText(btnMatch[2]),
      ariaLabel: attrs["aria-label"] ?? "",
    });
  }

  const ariaLabels = [];
  const ariaRe = /<[a-zA-Z0-9-]+\b([^>]*\baria-label\s*=[^>]*)>/gi;
  let ariaMatch;
  while ((ariaMatch = ariaRe.exec(body)) !== null) {
    const attrs = parseAttributes(ariaMatch[1]);
    if ("aria-label" in attrs) {
      ariaLabels.push(attrs["aria-label"]);
    }
  }

  return {
    text,
    images,
    links,
    headings,
    placeholders,
    buttons,
    ariaLabels,
  };
}

function buildSnapshot() {
  if (!fs.existsSync(OUT_DIR)) {
    console.error("Build output directory 'out/' not found. Run npm run build:pages first.");
    process.exit(1);
  }
  const files = walkHtmlFiles(OUT_DIR);
  const pages = {};
  for (const file of files) {
    const rel = path.relative(OUT_DIR, file).replaceAll("\\", "/");
    const html = fs.readFileSync(file, "utf8");
    pages[rel] = extractPageSnapshot(html);
  }
  return pages;
}

function formatSnippet(str, max = 140) {
  if (str.length <= max) return str;
  return `${str.slice(0, max)}...`;
}

function diffArrays(label, baseArr, currArr, page, diffs) {
  const maxLen = Math.max(baseArr.length, currArr.length);
  if (baseArr.length !== currArr.length) {
    diffs.push(`${page} [${label}]: count changed ${baseArr.length} -> ${currArr.length}`);
  }
  for (let i = 0; i < maxLen; i++) {
    const a = baseArr[i];
    const b = currArr[i];
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      diffs.push(
        `${page} [${label}#${i}]: ${JSON.stringify(a)} !== ${JSON.stringify(b)}`
      );
      if (diffs.length >= 40) return;
    }
  }
}

function diffText(baseText, currText, page, diffs) {
  if (baseText === currText) return;
  let i = 0;
  const minLen = Math.min(baseText.length, currText.length);
  while (i < minLen && baseText[i] === currText[i]) i++;
  const start = Math.max(0, i - 40);
  diffs.push(
    `${page} [text] differs at char ${i}:\n  base: "${formatSnippet(baseText.slice(start))}"\n  curr: "${formatSnippet(currText.slice(start))}"`
  );
}

function runCheck(curr) {
  if (!fs.existsSync(BASE_FILE)) {
    console.error("snapshots/content.base.json not found. Save a baseline first.");
    process.exit(1);
  }
  const base = JSON.parse(fs.readFileSync(BASE_FILE, "utf8"));
  const allKeys = Array.from(
    new Set([...Object.keys(base), ...Object.keys(curr)])
  ).sort();

  const diffs = [];
  for (const key of allKeys) {
    if (!(key in base)) {
      diffs.push(`+ Added page: ${key}`);
      continue;
    }
    if (!(key in curr)) {
      diffs.push(`- Removed page: ${key}`);
      continue;
    }
    const b = base[key];
    const c = curr[key];
    diffText(b.text, c.text, key, diffs);
    diffArrays("headings", b.headings ?? [], c.headings ?? [], key, diffs);
    diffArrays("images", b.images ?? [], c.images ?? [], key, diffs);
    diffArrays("links", b.links ?? [], c.links ?? [], key, diffs);
    diffArrays("placeholders", b.placeholders ?? [], c.placeholders ?? [], key, diffs);
    diffArrays("buttons", b.buttons ?? [], c.buttons ?? [], key, diffs);
    diffArrays("ariaLabels", b.ariaLabels ?? [], c.ariaLabels ?? [], key, diffs);
    if (diffs.length >= 40) break;
  }

  if (diffs.length > 0) {
    console.error(`Snapshot check FAILED (${diffs.length}${diffs.length >= 40 ? "+" : ""} differences):`);
    for (const d of diffs) {
      console.error(`  ${d}`);
    }
    process.exit(1);
  }
  console.log(`Snapshot check passed: 0 differences across ${allKeys.length} pages.`);
}

const isCheck = process.argv.includes("--check");
const snapshot = buildSnapshot();
fs.mkdirSync(SNAPSHOT_DIR, { recursive: true });
fs.writeFileSync(SNAPSHOT_FILE, JSON.stringify(snapshot, null, 2) + "\n");

if (isCheck) {
  runCheck(snapshot);
} else {
  console.log(`Wrote ${Object.keys(snapshot).length} pages to snapshots/content.json`);
}
