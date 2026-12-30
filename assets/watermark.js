(function () {
  "use strict";

  function addShivaWatermark() {
    if (!document.body || document.querySelector(".shiva-watermark")) return;

    var script = document.currentScript;
    var scriptUrl = script && script.src
      ? script.src
      : new URL("assets/watermark.js", document.baseURI).href;
    // Reuse the verified SHIVA logo already present in the repository.
    var logoUrl = new URL("../SHIVA.png", scriptUrl).href;

    var style = document.createElement("style");
    style.id = "shiva-watermark-style";
    style.textContent = [
      ".shiva-watermark{position:fixed;inset:0;z-index:0;pointer-events:none;user-select:none;-webkit-user-select:none;display:grid;place-items:center;overflow:hidden;}",
      ".shiva-watermark__inner{display:flex;flex-direction:column;align-items:center;gap:clamp(10px,2vh,22px);opacity:.12;transform:translateY(-2vh);text-align:center;max-width:94vw;}",
      ".shiva-watermark__logo{display:block;width:clamp(180px,36vw,390px);height:auto;aspect-ratio:1/1;object-fit:contain;filter:saturate(55%) contrast(92%);}",
      ".shiva-watermark__title{font-family:Georgia,'Times New Roman',serif;font-size:clamp(28px,5vw,56px);font-weight:700;letter-spacing:.18em;color:#1e4231;line-height:1.05;margin:0;}",
      ".shiva-watermark__subtitle{font-family:system-ui,-apple-system,sans-serif;font-size:clamp(11px,1.6vw,18px);font-weight:600;letter-spacing:.22em;color:#1e4231;text-transform:uppercase;margin:0;}",
      "body>:not(.shiva-watermark){position:relative;z-index:1;}",
      "@media(max-width:600px){.shiva-watermark__inner{gap:clamp(8px,1.5vh,14px);opacity:.09}.shiva-watermark__logo{width:clamp(150px,42vw,230px)}.shiva-watermark__title{font-size:clamp(24px,7vw,34px)}.shiva-watermark__subtitle{font-size:clamp(9px,2.5vw,12px);letter-spacing:.16em}}",
      "@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}.shiva-watermark{position:fixed}.shiva-watermark__inner{opacity:.14}.shiva-watermark__logo{width:clamp(150px,25vw,230px)}}"
    ].join("\n");
    document.head.appendChild(style);

    var wrap = document.createElement("div");
    wrap.className = "shiva-watermark";
    wrap.setAttribute("aria-hidden", "true");

    var inner = document.createElement("div");
    inner.className = "shiva-watermark__inner";

    var logo = document.createElement("img");
    logo.className = "shiva-watermark__logo";
    logo.src = logoUrl;
    logo.alt = "";
    logo.decoding = "async";

    var title = document.createElement("p");
    title.className = "shiva-watermark__title";
    title.textContent = "SHIVA";

    var subtitle = document.createElement("p");
    subtitle.className = "shiva-watermark__subtitle";
    subtitle.textContent = "INSTITUTE OF ENGLISH";

    inner.appendChild(logo);
    inner.appendChild(title);
    inner.appendChild(subtitle);
    wrap.appendChild(inner);
    document.body.insertBefore(wrap, document.body.firstChild);
  }

  if (document.body) {
    addShivaWatermark();
  } else {
    document.addEventListener("DOMContentLoaded", addShivaWatermark, { once: true });
  }
})();