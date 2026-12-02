import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";

function stripComments(src) {
  return src
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

const lockPath = path.resolve(process.cwd(), "locked-files.json");
if (!fs.existsSync(lockPath)) {
  console.error("LOCKED: locked-files.json is missing. Run npm run lock:approve.");
  process.exit(1);
}

const locked = JSON.parse(fs.readFileSync(lockPath, "utf8"));
let failed = false;

for (const [file, expectedHash] of Object.entries(locked)) {
  const fullPath = path.resolve(process.cwd(), file);
  if (!fs.existsSync(fullPath)) {
    console.error(
      `LOCKED: ${file} changed. This section is locked. Ask the owner, then run npm run lock:approve.`
    );
    failed = true;
    continue;
  }
  const actualHash = crypto
    .createHash("sha256")
    .update(fs.readFileSync(fullPath))
    .digest("hex");
  if (actualHash !== expectedHash) {
    console.error(
      `LOCKED: ${file} changed. This section is locked. Ask the owner, then run npm run lock:approve.`
    );
    failed = true;
  }
}

const pagePath = path.resolve(process.cwd(), "src/app/page.tsx");
if (!fs.existsSync(pagePath)) {
  console.error(
    "LOCKED: home section order changed. Ask the owner, then run npm run lock:approve."
  );
  failed = true;
} else {
  const pageSrc = stripComments(fs.readFileSync(pagePath, "utf8"));
  const expectedOrder = [
    "<HeroSliderV2",
    "<WorldOfCocomishri",
    "<DepartmentSection",
    "<PhotoPair",
    "<StoryVideo",
    "<Clothesline",
    "<Occasions",
    "<GoodNews",
    "<GiftUnwrap",
    "<Community",
  ];
  let prevIdx = -1;
  for (const tag of expectedOrder) {
    const idx = pageSrc.indexOf(tag);
    if (idx === -1 || idx < prevIdx) {
      console.error(
        "LOCKED: home section order changed. Ask the owner, then run npm run lock:approve."
      );
      failed = true;
      break;
    }
    prevIdx = idx;
  }
}

const chromePath = path.resolve(process.cwd(), "src/components/layout/SiteChrome.tsx");
if (!fs.existsSync(chromePath)) {
  console.error(
    "LOCKED: SiteChrome layout changed. Ask the owner, then run npm run lock:approve."
  );
  failed = true;
} else {
  const chromeSrc = stripComments(fs.readFileSync(chromePath, "utf8"));
  const preFooterIdx = chromeSrc.indexOf("<PreFooter");
  const footerIdx = chromeSrc.indexOf("<FooterV2");
  const whatsappIdx = chromeSrc.indexOf("<WhatsAppFloat");
  if (
    preFooterIdx === -1 ||
    footerIdx === -1 ||
    preFooterIdx > footerIdx ||
    whatsappIdx === -1
  ) {
    console.error(
      "LOCKED: SiteChrome pre-footer, footer, or WhatsAppFloat changed. Ask the owner, then run npm run lock:approve."
    );
    failed = true;
  }
}

if (failed) {
  process.exit(1);
}
