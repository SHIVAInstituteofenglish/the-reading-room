const fs = require("node:fs");
const { execFileSync } = require("node:child_process");
const crypto = require("node:crypto");
const [mode, base, head] = process.argv.slice(2);
const OUT = "facebook-new-questions.json";

function extractData(source) {
  const match = source.match(/\b(?:const|let|var)\s+DATA\s*=\s*/);
  if (!match) return [];
  let i = match.index + match[0].length;
  while (/\s/.test(source[i] || "")) i++;
  if (source[i] !== "[") return [];
  const start = i;
  let depth = 0, quote = null, escaped = false, lineComment = false, blockComment = false;
  for (; i < source.length; i++) {
    const c = source[i], n = source[i + 1];
    if (lineComment) { if (c === "\n") lineComment = false; continue; }
    if (blockComment) { if (c === "*" && n === "/") { blockComment = false; i++; } continue; }
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (c === "\\") { escaped = true; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === "/" && n === "/") { lineComment = true; i++; continue; }
    if (c === "/" && n === "*") { blockComment = true; i++; continue; }
    if (c === '"' || c === "'" || c === "\`") { quote = c; continue; }
    if (c === "[") depth++;
    if (c === "]" && --depth === 0) {
      try { const parsed = JSON.parse(source.slice(start, i + 1)); return Array.isArray(parsed) ? parsed : []; }
      catch { return []; }
    }
  }
  return [];
}
function readAt(ref, path) {
  try { return execFileSync("git", ["show", ref + ":" + path], { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 }); }
  catch { return ""; }
}
function fingerprint(q) {
  return crypto.createHash("sha256").update(JSON.stringify({ q: q.q, o: q.o })).digest("hex");
}
if (mode === "extract") {
  const changed = execFileSync("git", ["diff", "--name-only", "--diff-filter=AM", base, head], { encoding: "utf8" })
    .split("\n").filter(p => p.endsWith(".html") && p && !p.startsWith(".github/"));
  const found = [];
  for (const path of changed) {
    const current = extractData(readAt(head, path));
    const previous = extractData(readAt(base, path));
    const old = new Set(previous.map(fingerprint));
    current.forEach((q, index) => {
      if (!q || typeof q.q !== "string" || !Array.isArray(q.o) || q.o.length < 2) return;
      if (old.has(fingerprint(q))) return;
      const answerIndex = Number(q.a);
      if (!Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex >= q.o.length) return;
      found.push({ id: fingerprint(q), file: path, number: index + 1, question: q.q,
        options: q.o, answerIndex, explanation: typeof q.e === "string" ? q.e : "",
        topic: typeof q.topic === "string" ? q.topic : "" });
    });
  }
  fs.writeFileSync(OUT, JSON.stringify(found, null, 2));
  console.log("New supported questions found:", found.length);
  console.log("Changed HTML files scanned:", changed.length);
  process.exit(0);
}
async function postToPage(message) {
  const pageId = process.env.FB_PAGE_ID, token = process.env.FB_PAGE_ACCESS_TOKEN;
  if (!pageId || !token) throw new Error("Missing Facebook Page publishing secrets.");
  const body = new URLSearchParams({ message, access_token: token });
  const response = await fetch("https://graph.facebook.com/v27.0/" + encodeURIComponent(pageId) + "/feed", {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body
  });
  const result = await response.json();
  if (!response.ok || result.error) throw new Error(JSON.stringify(result.error || result));
  console.log("Published Page post:", result.id);
}
(async () => {
  const questions = JSON.parse(fs.readFileSync(OUT, "utf8"));
  if (!questions.length) { console.log("No new supported questions; nothing to publish."); return; }
  for (const q of questions) {
    const link = "https://shivainstituteofenglish.github.io/the-reading-room/" + q.file;
    if (mode === "publish-questions") {
      const options = q.options.map((v, i) => String.fromCharCode(65 + i) + ". " + v).join("\n");
      await postToPage("SHIVA INSTITUTE OF ENGLISH · THE READING ROOM\n\nUGC NET ENGLISH CHALLENGE\n\n" +
        q.question + "\n\n" + options + "\n\nComment your answer below. The correct answer with an explanation will be published in 4 hours.\n\nPractise more: " + link +
        "\n\n#UGCNETEnglish #EnglishLiterature #SHIVAInstitute");
    } else if (mode === "publish-answers") {
      const letter = String.fromCharCode(65 + q.answerIndex);
      await postToPage("SHIVA INSTITUTE OF ENGLISH · THE READING ROOM\n\nANSWER & EXPLANATION\n\n" +
        q.question + "\n\nCorrect answer: " + letter + ". " + q.options[q.answerIndex] +
        (q.explanation ? "\n\nExplanation: " + q.explanation : "") +
        "\n\nRead and practise: " + link + "\n\n#UGCNETEnglish #EnglishLiterature #SHIVAInstitute");
    }
  }
})().catch(error => { console.error(error); process.exit(1); });
