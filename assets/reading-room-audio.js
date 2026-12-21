(function () {
  "use strict";
  const base = "/the-reading-room/";
  const pages = {
    "/the-reading-room/index.html": {title:"The Reading Room",src:base+"audio/index.mp3"},
    "/the-reading-room/": {title:"The Reading Room",src:base+"audio/index.mp3"},
    "/the-reading-room/literary-history/index.html": {title:"Literary History",src:base+"audio/literary-history/index.mp3"},
    "/the-reading-room/literary-criticism/master-revision-centre.html": {title:"Literary Criticism Master Revision Centre",src:base+"audio/literary-criticism-master-revision-centre.mp3"},
    "/the-reading-room/prose-reading-room/jane-austen/index.html": {title:"Jane Austen Reading Room",src:base+"audio/prose-reading-room-jane-austen-index.mp3"},
    "/the-reading-room/cat-varc.html": {title:"CAT VARC Resources",src:base+"audio/cat-varc.mp3"}
  };
  let path = location.pathname;
  if (path === base || path === base.slice(0,-1)) path = base + "index.html";
  const item = pages[path];
  if (!item || document.querySelector(".rr-audio-player")) return;
  const player = document.createElement("section");
  player.className = "rr-audio-player";
  player.setAttribute("aria-label","Listen to this page");
  player.innerHTML =
    '<h2 class="rr-audio-heading"><span aria-hidden="true">♫</span> LISTEN TO THIS PAGE</h2>' +
    '<p class="rr-audio-subtitle">SHIVA INSTITUTE OF ENGLISH · AUDIO READING ROOM</p>' +
    '<strong class="rr-audio-title"></strong>' +
    '<audio controls preload="none" aria-label="Full page narration"></audio>' +
    '<div class="rr-audio-controls"><label class="rr-audio-speed">Playback speed ' +
    '<select aria-label="Playback speed"><option value="0.75">0.75×</option><option value="1" selected>1×</option>' +
    '<option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select></label>' +
    '<a class="rr-audio-download" download>Download MP3</a></div>';
  player.querySelector(".rr-audio-title").textContent = item.title;
  const audio = player.querySelector("audio");
  audio.src = item.src;
  player.querySelector(".rr-audio-download").href = item.src;
  player.querySelector("select").addEventListener("change",e=>audio.playbackRate=Number(e.target.value));
  audio.addEventListener("error",()=>{
    if (!player.querySelector(".rr-audio-unavailable")) {
      const note=document.createElement("p");
      note.className="rr-audio-unavailable";
      note.textContent="The audio file is being prepared. Please check again shortly.";
      player.appendChild(note);
    }
  });
  const footer=document.querySelector("footer");
  if (footer && footer.parentNode) footer.parentNode.insertBefore(player,footer);
  else (document.querySelector("main")||document.body).appendChild(player);
  const css=document.createElement("link");
  css.rel="stylesheet"; css.href=base+"assets/reading-room-audio.css";
  document.head.appendChild(css);
})();
