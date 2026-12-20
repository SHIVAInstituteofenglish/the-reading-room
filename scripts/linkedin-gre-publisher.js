const fs = require("node:fs");
const path = require("node:path");

const QUEUE_FILE = path.join("facebook-gre-queue", "questions.json");
const ANSWERS_DIR = path.join("facebook-gre-queue", "answers");
const SITE_URL = "https://shivainstituteofenglish.github.io/the-reading-room/";
const LINKEDIN_VERSION = process.env.LINKEDIN_API_VERSION || "202612";

function istDate(value) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit"
  }).format(new Date(value));
}

function buildQuestion(q) {
  return [
    "SHIVA INSTITUTE OF ENGLISH | THE READING ROOM", "",
    "GRE VOCABULARY CHALLENGE · QUESTION " + q.number, "",
    q.question, "",
    ...q.options.map((option, index) => String.fromCharCode(65 + index) + ". " + option),
    "", "Choose the best answer. Write A, B, C, D or E in the comments.",
    "The correct answer and explanation will be shared separately after four hours.",
    "", "Continue practising: " + SITE_URL, "",
    "#GRE #GREPreparation #GREVocabulary #VocabularyChallenge #EnglishLearning"
  ].join("\n");
}

function buildAnswer(q) {
  return [
    "SHIVA INSTITUTE OF ENGLISH | THE READING ROOM", "",
    "GRE VOCABULARY CHALLENGE · ANSWER & EXPLANATION", "",
    q.question, "",
    "Correct answer: " + String.fromCharCode(65 + q.answerIndex) + ". " + q.options[q.answerIndex],
    "", q.explanation || "Review the context clues and the meanings of all five options.",
    "", "Continue practising: " + SITE_URL, "",
    "#GRE #GREPreparation #GREVocabulary #VocabularyChallenge #EnglishLearning"
  ].join("\n");
}

async function getAuthorUrn(token) {
  const response = await fetch("https://api.linkedin.com/v2/userinfo", {
    headers: { Authorization: "Bearer " + token, Accept: "application/json" }
  });
  const body = await response.text();
  if (!response.ok) throw new Error("LinkedIn identity lookup returned HTTP " + response.status + ": " + body.slice(0, 800));
  let profile;
  try { profile = JSON.parse(body); } catch { throw new Error("LinkedIn identity lookup returned invalid JSON."); }
  const memberId = profile && profile.sub ? String(profile.sub) : "";
  if (!/^[A-Za-z0-9_-]+$/.test(memberId)) throw new Error("LinkedIn did not return a valid member identifier in the userinfo 'sub' field. Check that the token includes openid and profile.");
  return "urn:li:person:" + memberId;
}

async function publish(commentary) {
  const token = process.env.LINKEDIN_ACCESS_TOKEN;
  if (!token) throw new Error("Missing LINKEDIN_ACCESS_TOKEN GitHub Actions secret.");
  const author = await getAuthorUrn(token);
  const response = await fetch("https://api.linkedin.com/rest/posts", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      "X-Restli-Protocol-Version": "2.0.0",
      "Linkedin-Version": LINKEDIN_VERSION
    },
    body: JSON.stringify({
      author, commentary, visibility: "PUBLIC",
      distribution: { feedDistribution: "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels: [] },
      lifecycleState: "PUBLISHED", isReshareDisabledByAuthor: false
    })
  });
  const body = await response.text();
  if (!response.ok) throw new Error("LinkedIn API returned HTTP " + response.status + ": " + body.slice(0, 1200));
  return response.headers.get("x-restli-id") || "created";
}

async function main() {
  const mode = process.argv[2] || "publish";
  if (mode === "self-test") {
    const sample = { number: 1, question: "Choose the closest meaning of 'abstruse'.", options: ["Clear", "Obscure", "Brief", "Ordinary", "Pleasant"], answerIndex: 1, explanation: "Abstruse means difficult to understand." };
    if (!buildQuestion(sample).includes("E. Pleasant") || !buildAnswer(sample).includes("B. Obscure")) throw new Error("LinkedIn post formatting test failed.");
    console.log("LinkedIn GRE publisher self-test passed."); return;
  }
  if (mode === "publish") {
    const queue = JSON.parse(fs.readFileSync(QUEUE_FILE, "utf8"));
    const today = istDate(new Date());
    const q = queue.items.filter(item => item.status === "published" && item.publishedAt && istDate(item.publishedAt) === today && !item.linkedinQuestionPost)
      .sort((a, b) => new Date(a.publishedAt) - new Date(b.publishedAt))[0];
    if (!q) { console.log("No newly published GRE question is awaiting LinkedIn publication for " + today + " (IST)."); return; }
    const postId = await publish(buildQuestion(q));
    q.linkedinQuestionPost = postId;
    q.linkedinPublishedAt = new Date().toISOString();
    fs.writeFileSync(QUEUE_FILE, JSON.stringify(queue, null, 2) + "\n");
    console.log("Published GRE question " + q.number + " to the personal LinkedIn profile. Post ID: " + postId); return;
  }
  if (mode === "publish-due") {
    if (!fs.existsSync(ANSWERS_DIR)) { console.log("No GRE answer queue exists yet."); return; }
    let count = 0;
    for (const name of fs.readdirSync(ANSWERS_DIR).filter(n => n.endsWith(".json")).sort()) {
      const file = path.join(ANSWERS_DIR, name);
      const q = JSON.parse(fs.readFileSync(file, "utf8"));
      if (q.linkedinAnswerPost || !Number.isFinite(Date.parse(q.dueAt)) || Date.parse(q.dueAt) > Date.now()) continue;
      const postId = await publish(buildAnswer(q));
      q.linkedinAnswerPost = postId;
      q.linkedinAnswerPublishedAt = new Date().toISOString();
      fs.writeFileSync(file, JSON.stringify(q, null, 2) + "\n");
      console.log("Published delayed answer for GRE question " + q.number + ". Post ID: " + postId);
      count++;
    }
    console.log("Published " + count + " due LinkedIn GRE answer(s)."); return;
  }
  throw new Error("Use publish, publish-due or self-test.");
}

main().catch(error => { console.error(error.message || error); process.exit(1); });
