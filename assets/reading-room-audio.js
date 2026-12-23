(function () {
  "use strict";
  const base = "/the-reading-room/";
  const relativePath = decodeURI(location.pathname.startsWith(base)
    ? location.pathname.slice(base.length)
    : location.pathname.replace(/^\\/+/, ""));
  const pagePath = (!relativePath || relativePath.endsWith("/"))
    ? relativePath + "index.html"
    : relativePath;

  const formatTime = seconds => {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const value = Math.floor(seconds);
    return Math.floor(value / 60) + ":" + String(value % 60).padStart(2, "0");
  };

  function mountPlayer(item) {
    if (!item || !item.audio || document.querySelector(".rr-audio-player")) return;
    const player = document.createElement("section");
    player.className = "rr-audio-player";
    player.setAttribute("aria-label", "Listen to this page");
    player.innerHTML =
      '<div class="rr-audio-topline"><span class="rr-audio-mark" aria-hidden="true">♫</span>' +
      '<div><h2 class="rr-audio-heading">LISTEN TO THIS PAGE</h2>' +
      '<p class="rr-audio-subtitle">SHIVA INSTITUTE OF ENGLISH · AUDIO READING ROOM</p></div></div>' +
      '<strong class="rr-audio-title"></strong>' +
      '<audio preload="metadata" aria-label="Full page narration"></audio>' +
      '<div class="rr-audio-main-controls">' +
      '<button class="rr-audio-play" type="button" aria-label="Play narration">▶ <span>Play</span></button>' +
      '<div class="rr-audio-timeline"><input class="rr-audio-progress" type="range" min="0" max="1000" value="0" step="1" aria-label="Audio position" disabled>' +
      '<div class="rr-audio-times"><span class="rr-audio-current">0:00</span><span class="rr-audio-duration">—:—</span></div></div></div>' +
      '<div class="rr-audio-controls"><label class="rr-audio-speed">Playback speed ' +
      '<select aria-label="Playback speed"><option value="0.75">0.75×</option>' +
      '<option value="1" selected>1×</option><option value="1.25">1.25×</option>' +
      '<option value="1.5">1.5×</option><option value="2">2×</option></select></label>' +
      '<a class="rr-audio-download" download><span aria-hidden="true">↓</span> Download MP3</a></div>';

    player.querySelector(".rr-audio-title").textContent = item.title || "Page narration";
    const audioUrl = base + item.audio.replace(/^\\/+/, "");
    const audio = player.querySelector("audio");
    const playButton = player.querySelector(".rr-audio-play");
    const playLabel = playButton.querySelector("span");
    const progress = player.querySelector(".rr-audio-progress");
    const currentTime = player.querySelector(".rr-audio-current");
    const duration = player.querySelector(".rr-audio-duration");
    const download = player.querySelector(".rr-audio-download");
    audio.src = audioUrl;
    download.href = audioUrl;

    const updateProgress = () => {
      const total = audio.duration;
      currentTime.textContent = formatTime(audio.currentTime);
      if (Number.isFinite(total) && total > 0) {
        duration.textContent = formatTime(total);
        progress.value = String(Math.round((audio.currentTime / total) * 1000));
        progress.disabled = false;
      } else {
        duration.textContent = "—:—";
        progress.value = "0";
        progress.disabled = true;
      }
    };

    playButton.addEventListener("click", () => {
      if (audio.paused) {
        const attempt = audio.play();
        if (attempt && typeof attempt.catch === "function") {
          attempt.catch(() => {
            showMessage("Playback could not start. Check your connection and try again.");
          });
        }
      } else {
        audio.pause();
      }
    });
    audio.addEventListener("play", () => {
      playButton.setAttribute("aria-label", "Pause narration");
      playButton.classList.add("is-playing");
      playButton.firstChild.textContent = "Ⅱ ";
      playLabel.textContent = "Pause";
    });
    audio.addEventListener("pause", () => {
      playButton.setAttribute("aria-label", "Play narration");
      playButton.classList.remove("is-playing");
      playButton.firstChild.textContent = "▶ ";
      playLabel.textContent = "Play";
    });
    audio.addEventListener("ended", () => {
      audio.currentTime = 0;
      updateProgress();
    });
    ["loadedmetadata", "durationchange", "timeupdate", "seeked"].forEach(eventName => {
      audio.addEventListener(eventName, updateProgress);
    });
    progress.addEventListener("input", () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = (Number(progress.value) / 1000) * audio.duration;
      }
    });
    player.querySelector("select").addEventListener("change", event => {
      audio.playbackRate = Number(event.target.value);
    });

    function showMessage(message) {
      let note = player.querySelector(".rr-audio-unavailable");
      if (!note) {
        note = document.createElement("p");
        note.className = "rr-audio-unavailable";
        note.setAttribute("role", "status");
        player.appendChild(note);
      }
      note.textContent = message;
    }

    audio.addEventListener("error", () => {
      showMessage("This narration is not available yet. Please check again soon.");
      playButton.disabled = true;
      progress.disabled = true;
    });

    const footer = document.querySelector("footer");
    if (footer && footer.parentNode) footer.parentNode.insertBefore(player, footer);
    else (document.querySelector("main") || document.querySelector("article") || document.body).appendChild(player);

    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = base + "assets/reading-room-audio.css?v=3";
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
