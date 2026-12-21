(function () {
  "use strict";
  const base = "/the-reading-room/";
  const relativePath = decodeURI(location.pathname.startsWith(base)
    ? location.pathname.slice(base.length)
    : location.pathname.replace(/^\/+/, ""));
  const pagePath = (!relativePath || relativePath.endsWith("/"))
    ? relativePath + "index.html"
    : relativePath;

  function mountPlayer(item) {
    if (!item || !item.audio || document.querySelector(".rr-audio-player")) return;
    const player = document.createElement("section");
    player.className = "rr-audio-player";
    player.setAttribute("aria-label", "Listen to this page");
    player.innerHTML =
      '<h2 class="rr-audio-heading"><span aria-hidden="true">♫</span> LISTEN TO THIS PAGE</h2>' +
      '<p class="rr-audio-subtitle">SHIVA INSTITUTE OF ENGLISH · AUDIO READING ROOM</p>' +
      '<strong class="rr-audio-title"></strong>' +
      '<audio controls preload="none" aria-label="Full page narration"></audio>' +
      '<div class="rr-audio-controls"><label class="rr-audio-speed">Playback speed ' +
      '<select aria-label="Playback speed"><option value="0.75">0.75×</option>' +
      '<option value="1" selected>1×</option><option value="1.25">1.25×</option>' +
      '<option value="1.5">1.5×</option><option value="2">2×</option></select></label>' +
      '<a class="rr-audio-download" download>Download MP3</a></div>';

    player.querySelector(".rr-audio-title").textContent = item.title || "Page narration";
    const audioUrl = base + item.audio.replace(/^\/+/, "");
    const audio = player.querySelector("audio");
    audio.src = audioUrl;
    player.querySelector(".rr-audio-download").href = audioUrl;
    player.querySelector("select").addEventListener("change", event => {
      audio.playbackRate = Number(event.target.value);
    });
    audio.addEventListener("error", () => {
      if (player.querySelector(".rr-audio-unavailable")) return;
      const note = document.createElement("p");
      note.className = "rr-audio-unavailable";
      note.textContent = "This page's narration is being prepared. Please check again soon.";
      player.appendChild(note);
    });

    const footer = document.querySelector("footer");
    if (footer && footer.parentNode) footer.parentNode.insertBefore(player, footer);
    else (document.querySelector("main") || document.querySelector("article") || document.body).appendChild(player);

    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = base + "assets/reading-room-audio.css";
    document.head.appendChild(css);
  }

  fetch(base + "audio/audio-pages.json", { cache: "no-cache" })
    .then(response => {
      if (!response.ok) throw new Error("Audio catalogue unavailable");
      return response.json();
    })
    .then(catalogue => {
      const item = (catalogue.pages || []).find(entry => entry.page === pagePath);
      mountPlayer(item);
    })
    .catch(error => console.warn("Reading Room audio player:", error));
})();
