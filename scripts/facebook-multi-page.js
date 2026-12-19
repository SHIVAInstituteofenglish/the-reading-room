const GRAPH_VERSION = "v27.0";
const PAGES = [
  ["THESIBABRATA", "TheSibabrata"],
  ["TEAM_TIME", "Team TIME"],
  ["TIME_ALUMNI", "TIME Bhubaneswar Alumni Association"],
  ["MY_INSPIRATION", "My Inspiration"],
  ["SIBABRATA_NAYAK", "Sibabrata Nayak"]
];
function getPageTargets() {
  const targets = PAGES.map(([key, name]) => ({
    key, name,
    id: process.env["FB_PAGE_ID_" + key],
    token: process.env["FB_TOKEN_" + key]
  }));
  const missing = targets.filter(p => !p.id || !p.token);
  if (missing.length) throw new Error("Missing Facebook Page ID/token secrets for: " + missing.map(p => p.name).join(", "));
  if (new Set(targets.map(p => p.id)).size !== targets.length) throw new Error("Facebook Page ID secrets must identify five distinct Pages.");
  return targets;
}
async function postToPages(message, options = {}, previous = {}, onSuccess = () => {}) {
  const targets = getPageTargets();
  const posted = { ...previous };
  for (const page of targets) {
    if (posted[page.key]) {
      console.log("Already published to " + page.name + ": " + posted[page.key]);
      continue;
    }
    const params = new URLSearchParams({ message, access_token: page.token });
    if (options.link) params.set("link", options.link);
    const response = await fetch("https://graph.facebook.com/" + GRAPH_VERSION + "/" + encodeURIComponent(page.id) + "/feed", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: params
    });
    const data = await response.json();
    if (!response.ok || data.error || !data.id) {
      throw new Error("Facebook publication failed for " + page.name + ": " + JSON.stringify(data.error || data));
    }
    posted[page.key] = data.id;
    await onSuccess({ ...posted }, page);
    console.log("Published to " + page.name + ": " + data.id);
  }
  return posted;
}
module.exports = { getPageTargets, postToPages };
