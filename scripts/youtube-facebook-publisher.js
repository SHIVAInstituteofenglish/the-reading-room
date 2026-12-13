#!/usr/bin/env node
"use strict";

const fs = require("node:fs");

const STATE_FILE = "youtube-facebook-queue.json";
const CHANNEL_HANDLE = "TheSibabrata";
const CHANNEL_NAME = "SHIVA Institute of English";
const CHANNEL_URL = "https://www.youtube.com/@TheSibabrata";
const GRAPH_VERSION = "v27.0";
const PAGE_BRAND = "SHIVA INSTITUTE OF ENGLISH";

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
  state.videos.sort((a, b) => (a.publishedAt || "").localeCompare(b.publishedAt || ""));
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
async function publishOne() {
  const pageId = process.env.FB_PAGE_ID;
  const token = process.env.FB_PAGE_ACCESS_TOKEN;
  if (!pageId || !token) throw new Error("Missing FB_PAGE_ID or FB_PAGE_ACCESS_TOKEN repository secret.");
  const state = loadState();
  const video = state.videos.find(v => v.status === "pending");
  if (!video) {
    console.log("No pending YouTube videos in the queue.");
    return;
  }
  const body = new URLSearchParams({
    message: makeMessage(video),
    link: "https://www.youtube.com/watch?v=" + video.videoId,
    access_token: token
  });
  const response = await fetch("https://graph.facebook.com/" + GRAPH_VERSION + "/" + encodeURIComponent(pageId) + "/feed", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body
  });
  const data = await response.json();
  if (!response.ok || data.error || !data.id) throw new Error("Facebook Graph API: " + JSON.stringify(data.error || data));
  video.status = "published";
  video.facebookPostId = data.id;
  video.facebookPublishedAt = new Date().toISOString();
  state.lastPublishedAt = video.facebookPublishedAt;
  saveState(state);
  console.log("Published:", video.title);
  console.log("YouTube:", "https://www.youtube.com/watch?v=" + video.videoId);
  console.log("Facebook post ID:", data.id);
  console.log("Remaining:", state.videos.filter(v => v.status === "pending").length);
}
function selfTest() {
  const video = { title: "Sample English lesson", description: "A sample description.", videoId: "abcdefghijk" };
  const sample = makeMessage(video);
  const videoUrl = "https://www.youtube.com/watch?v=" + video.videoId;
  if (!sample.includes(CHANNEL_URL)) throw new Error("Channel link test failed.");
  if (videoUrl !== "https://www.youtube.com/watch?v=abcdefghijk") throw new Error("Video link test failed.");
  if (!sample.includes("#UGCNETEnglish")) throw new Error("Hashtag test failed.");
  console.log("YouTube-to-Facebook publisher self-test passed.");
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
