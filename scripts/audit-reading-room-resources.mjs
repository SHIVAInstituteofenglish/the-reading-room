import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const IGNORE = new Set([".git", "node_modules", ".wrangler", ".dev.vars"]);
const RESOURCE_EXT = new Set([".html", ".pdf", ".doc", ".docx", ".ppt", ".pptx", ".xls", ".xlsx", ".csv", ".mp3", ".wav", ".m4a", ".mp4", ".webm", ".zip", ".js", ".json", ".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".avif"]);
const PUBLIC_HTML = new Set(["index.html", "secure-access.html", "secure-admin.html"]);

function walk(dir, output = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, output);
    else if (entry.isFile()) output.push(full);
  }
  return output;
}

function localPath(raw) {
  const value = raw.trim().replace(/&amp;/g, "&");
  if (!value || /^(?:#|mailto:|tel:|javascript:|data:|https?:|\/\/)/i.test(value)) return null;
  const clean = decodeURIComponent(value.split(/[?#]/, 1)[0]);
  if (!clean || clean.startsWith("../")) return null;
  const root = clean.startsWith("/");
  return { path: root ? clean.slice(1) : clean, root };
}

const allFiles = walk(ROOT);
const fileSet = new Set(allFiles.map(f => path.relative(ROOT, f).replace(/\\/g, "/")));
const htmlFiles = allFiles.filter(f => f.toLowerCase().endsWith(".html"));
const linked = new Map();
const external = new Set();

for (const htmlFile of htmlFiles) {
  const source = fs.readFileSync(htmlFile, "utf8");
  const attrPattern = /(?:href|src|data-src)\s*=\s*["']([^"']+)["']/gi;
  let match;
  while ((match = attrPattern.exec(source))) {
    const raw = match[1].trim();
    if (/^https?:|^\/\//i.test(raw)) {
      if (!/^(?:https?:\/\/)?(?:fonts\.googleapis\.com|fonts\.gstatic\.com)/i.test(raw)) external.add(raw);
      continue;
    }
    const candidate = localPath(raw);
    if (!candidate) continue;
    const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(path.relative(ROOT, htmlFile).replace(/\\/g, "/")), candidate));
    if (fileSet.has(resolved) && RESOURCE_EXT.has(path.extname(resolved).toLowerCase())) {
      if (!linked.has(resolved)) linked.set(resolved, new Set());
      linked.get(resolved).add(path.relative(ROOT, htmlFile).replace(/\\/g, "/"));
    }
  }
}

const candidates = allFiles
  .map(f => path.relative(ROOT, f).replace(/\\/g, "/"))
  .filter(f => RESOURCE_EXT.has(path.extname(f).toLowerCase()) && !PUBLIC_HTML.has(f));

const report = {
  generated_at: new Date().toISOString(),
  note: "Inventory only. No files are uploaded, moved, deleted or made private by this script.",
  html_pages_to_review: htmlFiles.map(f => path.relative(ROOT, f).replace(/\\/g, "/")).filter(f => !PUBLIC_HTML.has(f)),
  resource_file_candidates: candidates,
  locally_linked_resources: [...linked.entries()].map(([file, sources]) => ({ file, linked_from: [...sources].sort() })),
  external_resource_links: [...external].sort()
};
fs.writeFileSync(path.join(ROOT, "secure-resource-inventory.json"), JSON.stringify(report, null, 2));
console.log("Wrote secure-resource-inventory.json");
console.log("HTML pages to review:", report.html_pages_to_review.length);
console.log("Resource file candidates:", report.resource_file_candidates.length);
console.log("Locally linked resources:", report.locally_linked_resources.length);
console.log("External URLs to review:", report.external_resource_links.length);
