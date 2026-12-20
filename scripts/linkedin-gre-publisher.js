const fs = require("node:fs");
const path = require("node:path");

const QUEUE_FILE = path.join("facebook-gre-queue", "questions.json");
const SITE_URL = "https://shivainstituteofenglish.github.io/the-reading-room/";
const LINKEDIN_VERSION = process.env.LINKEDIN_API_VERSION || "202612";

function istDate(value) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit"
  }).format(new Date(value));
}

function buildCommentary(q) {
  return [
    "SHIVA INSTITUTE OF ENGLISH | THE READING ROOM",
    "",
    "GRE VOCABULARY CHALLENGE · QUESTION " + q.number,
    "",
    q.question,
    "",
    ...q.options.map((option, index) => String.fromCharCode(65 + index) + ". " + option),
    "",
    "Choose the best answer. Write A, B, C, D or E in the comments.",
    "The answer and explanation will be shared separately after four hours.",
    "",
    "Continue practising: " + SITE_URL,
    "",
    "#GRE #GREPreparation #GREVocabulary #VocabularyChallenge #EnglishLearning"
  ].join("\n");
}

async function publish(q) {
  const token = process.env.LINKEDIN_ACCESS_TOKEN;
  const author = process.env.LINKEDIN_PERSON_URN;
  if (!token || !author) {
    throw new Error("Missing LINKEDIN_ACCESS_TOKEN or LINKEDIN_PERSON_URN GitHub Actions secret.");
  }
  if (!/^urn:li:person:[A-Za-z0-9_-]+$/.test(author)) {
    throw new Error("LINKEDIN_PERSON_URN must be a personal member URN in the form urn:li:person:<id>.");
  }
  const response = await fetch("https://api.linkedin.com/rest/posts", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      "X-Restli-Protocol-Version": "2.0.0",
      "Linkedin-Version": LINKEDIN_VERSION
    },
    body: JSON.stringify({
      author,
      commentary: buildCommentary(q),
      visibility: "PUBLIC",
      distribution: {
        feedDistribution: "MAIN_FEED",
        targetEntities: [],
        thirdPartyDistributionChannels: []
      },
      lifecycleState: "PUBLISHED",
      isReshareDisabledByAuthor: false
    })
  });
  const body = await response.text();
  if (!response.ok) {
    throw new Error("LinkedIn API returned HTTP " + response.status + ": " + body.slice(0, 1200));
  }
  return response.headers.get("x-restli-id") || "created";
}

async function main() {
  const mode = process.argv[2] || "publish";
  if (mode === "self-test") {
    const sample = { number: 1, question: "Choose the closest meaning of 'abstruse'.", options: ["Clear", "Obscure", "Brief", "Ordinary", "Pleasant"] };
    const text = buildCommentary(sample);
    if (!text.includes("E. Pleasant") || !text.includes(SITE_URL)) throw new Error("LinkedIn post formatting test failed.");
    console.log("LinkedIn GRE publisher self-test passed.");
    return;
  }
  if (mode !== "publish") throw new Error("Use publish or self-test.");
  if (!fs.existsSync(QUEUE_FILE)) throw new Error("GRE question queue not found: " + QUEUE_FILE);
  const queue = JSON.parse(fs.readFileSync(QUEUE_FILE, "utf8"));
  const today = istDate(new Date());
  const candidates = queue.items.filter(q =>
    q.status === "published" &&
    q.publishedAt &&
    istDate(q.publishedAt) === today &&
    !q.linkedinQuestionPost
  );
  if (!candidates.length) {
    console.log("No newly published GRE question is awaiting LinkedIn publication for " + today + " (IST).");
    return;
  }
  const q = candidates.sort((a, b) => new Date(a.publishedAt) - new Date(b.publishedAt))[0];
  const postId = await publish(q);
  q.linkedinQuestionPost = postId;
  q.linkedinPublishedAt = new Date().toISOString();
  fs.writeFileSync(QUEUE_FILE, JSON.stringify(queue, null, 2) + "\n");
  console.log("Published GRE question " + q.number + " to the authenticated LinkedIn personal profile. Post ID: " + postId);
}

main().catch(error => {
  console.error(error.message || error);
  process.exit(1);
});
