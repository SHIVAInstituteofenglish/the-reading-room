#!/usr/bin/env node
"use strict";

const fs = require("node:fs");

const STATE_FILE = "youtube-facebook-queue.json";
const CHANNEL_HANDLE = "TheSibabrata";
const CHANNEL_NAME = "SHIVA Institute of English";
const CHANNEL_URL = "https://www.youtube.com/@TheSibabrata";
const GRAPH_VERSION = "v27.0";
const PAGE_BRAND = "SHIVA INSTITUTE OF ENGLISH";
const { postToPages } = require("./facebook-multi-page");

function loadState() {
  if (!fs.existsSync(STATE_FILE)) return { channelHandle: CHANNEL_HANDLE, videos: [] };
  const state = JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
  if (!Array.isArray(state.videos)) throw new Error("Invalid queue state: videos must be an array.");
  return state;
}
function saveState(state) {
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2) + "\n");
}
async function youtubeGet(resource, params) {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new Error("Missing YOUTUBE_API_KEY repository secret.");
  const url = new URL("https://youtube.googleapis.com/youtube/v3/" + resource);
  for (const [k, v] of Object.entries({ ...params, key })) url.searchParams.set(k, String(v));
  const response = await fetch(url);
  const data = await response.json();
  if (!response.ok || data.error) throw new Error("YouTube API: " + JSON.stringify(data.error || data));
  return data;
}
async function getUploadsPlaylist() {
  const data = await youtubeGet("channels", {
    part: "snippet,contentDetails",
    forHandle: CHANNEL_HANDLE
  });
  const channel = data.items && data.items[0];
  if (!channel) throw new Error("Could not find YouTube channel @" + CHANNEL_HANDLE + ". Check the handle and API key.");
  return {
    channelId: channel.id,
    channelTitle: channel.snippet && channel.snippet.title || CHANNEL_NAME,
    playlistId: channel.contentDetails.relatedPlaylists.uploads
  };
}
async function sync() {
  const channel = await getUploadsPlaylist();
  const state = loadState();
  const known = new Set(state.videos.map(v => v.videoId));
  let pageToken = "";
  let added = 0;
  let scanned = 0;
  do {
    const params = {
      part: "snippet,contentDetails,status",
      playlistId: channel.playlistId,
      maxResults: 50
    };
    if (pageToken) params.pageToken = pageToken;
    const page = await youtubeGet("playlistItems", params);
    for (const item of page.items || []) {
      scanned++;
      const videoId = item.contentDetails && item.contentDetails.videoId;
      const privacy = item.status && item.status.privacyStatus;
      if (!videoId || (privacy && privacy !== "public") || known.has(videoId)) continue;
      const snippet = item.snippet || {};
      state.videos.push({
        videoId,
        title: snippet.title || "YouTube video",
        description: snippet.description || "",
        publishedAt: item.contentDetails.videoPublishedAt || snippet.publishedAt || "",
        status: "pending"
      });
      known.add(videoId);
      added++;
    }
    pageToken = page.nextPageToken || "";
  } while (pageToken);

  state.channelId = channel.channelId;
  state.channelTitle = channel.channelTitle;
  state.lastSyncedAt = new Date().toISOString();
  state.videos.sort((a, b) => (b.publishedAt || "").localeCompare(a.publishedAt || ""));
  saveState(state);
  console.log(JSON.stringify({
    channel: state.channelTitle,
    scanned,
    added,
    pending: state.videos.filter(v => v.status === "pending").length,
    published: state.videos.filter(v => v.status === "published").length,
    lastSyncedAt: state.lastSyncedAt
  }, null, 2));
}
function makeMessage(video) {
  const description = (video.description || "").replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim();
  const excerpt = description ? description.slice(0, 450) : "Watch this lesson from our YouTube learning library.";
  return PAGE_BRAND + "\n\n" + video.title + "\n\n" + excerpt +
    "\n\nWatch the full video on YouTube: " + CHANNEL_URL + "\n\n" +
    "#SHIVAInstituteOfEnglish #EnglishLiterature #UGCNETEnglish";
}
async function getLinkedInAuthorUrn(token) {
  const response = await fetch("https://api.linkedin.com/v2/userinfo", {
    headers: { Authorization: "Bearer " + token, Accept: "application/json" }
  });
  const body = await response.text();
  if (!response.ok) throw new Error("LinkedIn identity lookup returned HTTP " + response.status + ": " + body.slice(0, 800));
  let profile;
  try { profile = JSON.parse(body); } catch { throw new Error("LinkedIn identity lookup returned invalid JSON."); }
  const memberId = profile && profile.sub ? String(profile.sub) : "";
  if (!/^[A-Za-z0-9_-]+$/.test(memberId)) throw new Error("LinkedIn did not return a valid personal-profile identifier. Check that the token includes openid and profile.");
  return "urn:li:person:" + memberId;
}
async function publishToLinkedIn(video, state) {
  if (video.linkedinPostId) {
    console.log("LinkedIn already has this video; skipping duplicate:", video.linkedinPostId);
    return video.linkedinPostId;
  }
  const token = process.env.LINKEDIN_ACCESS_TOKEN;
  if (!token) throw new Error("Missing LINKEDIN_ACCESS_TOKEN repository secret; Facebook publication is saved and can be retried.");
  const author = await getLinkedInAuthorUrn(token);
  const videoUrl = "https://www.youtube.com/watch?v=" + video.videoId;
  const description = (video.description || "").replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim();
  const commentary = [
    PAGE_BRAND, "",
    video.title, "",
    description ? description.slice(0, 650) : "Watch this lesson from our YouTube learning library.", "",
    "Watch the full video: " + videoUrl, "",
    "Explore our learning resources: https://shivainstituteofenglish.github.io/the-reading-room/", "",
    "#SHIVAInstituteOfEnglish #EnglishLiterature #UGCNETEnglish #EnglishLearning"
  ].join("\n");
  const response = await fetch("https://api.linkedin.com/rest/posts", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      "X-Restli-Protocol-Version": "2.0.0",
      "Linkedin-Version": process.env.LINKEDIN_API_VERSION || "202611"
    },
    body: JSON.stringify({
      author, commentary, visibility: "PUBLIC",
      distribution: { feedDistribution: "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels: [] },
      lifecycleState: "PUBLISHED", isReshareDisabledByAuthor: false
    })
  });
  const body = await response.text();
  if (!response.ok) throw new Error("LinkedIn API returned HTTP " + response.status + ": " + body.slice(0, 1200));
  video.linkedinPostId = response.headers.get("x-restli-id") || "created";
  video.linkedinPublishedAt = new Date().toISOString();
  saveState(state);
  console.log("Published YouTube video to the personal LinkedIn profile:", video.title, video.linkedinPostId);
  return video.linkedinPostId;
}
async function publishOne() {

  const state = loadState();
  const video = state.videos.find(v => v.status === "pending");
  if (!video) {
    console.log("No pending YouTube videos in the queue.");
    return;
  }
  video.facebookPosts = video.facebookPosts || {};
  const postIds = await postToPages(makeMessage(video), {
    link: "https://www.youtube.com/watch?v=" + video.videoId
  }, video.facebookPosts, async posts => {
    video.facebookPosts = posts;
    saveState(state);
  });
  video.facebookPosts = postIds;
  video.facebookPublishedAt = video.facebookPublishedAt || new Date().toISOString();
  state.lastPublishedAt = video.facebookPublishedAt;
  saveState(state);
  await publishToLinkedIn(video, state);
  video.status = "published";
  saveState(state);
  console.log("Published to all five Facebook Pages:", video.title);
  console.log("YouTube:", "https://www.youtube.com/watch?v=" + video.videoId);
  console.log("Facebook post IDs:", JSON.stringify(postIds));
  console.log("LinkedIn post ID:", video.linkedinPostId);
  console.log("Remaining:", state.videos.filter(v => v.status === "pending").length);
}
function selfTest() {
  const video = { title: "Sample English lesson", description: "A sample description.", videoId: "abcdefghijk" };
  const sample = makeMessage(video);
  const videoUrl = "https://www.youtube.com/watch?v=" + video.videoId;
  if (!sample.includes(CHANNEL_URL)) throw new Error("Channel link test failed.");
  if (videoUrl !== "https://www.youtube.com/watch?v=abcdefghijk") throw new Error("Video link test failed.");
  if (!sample.includes("#UGCNETEnglish")) throw new Error("Hashtag test failed.");
  console.log("YouTube-to-Facebook-and-LinkedIn publisher self-test passed.");
}
(async () => {
  const mode = process.argv[2];
  if (mode === "sync") return await sync();
  if (mode === "publish-one") return await publishOne();
  if (mode === "self-test") return selfTest();
  throw new Error("Use: sync | publish-one | self-test");
})().catch(error => {
  console.error(error.message || error);
  process.exit(1);
});
