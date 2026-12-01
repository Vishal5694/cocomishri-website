import fs from "node:fs";
import path from "node:path";

const rootDir =
  process.env.GITHUB_PAGES === "true"
    ? path.resolve(process.cwd(), "out/_next")
    : path.resolve(process.cwd(), ".next/static");

function collectCssFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectCssFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith(".css")) {
      results.push(fullPath);
    }
  }
  return results;
}

const cssFiles = collectCssFiles(rootDir);
const hasTailwind = cssFiles.some((filePath) => {
  const content = fs.readFileSync(filePath, "utf8");
  return content.includes("bg-cream-50") && content.includes("grid-cols");
});

if (!hasTailwind) {
  console.error("CSS CHECK FAILED: Tailwind classes missing");
  process.exit(1);
}
