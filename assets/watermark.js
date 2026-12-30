(function () {
  "use strict";

  function addShivaWatermark() {
    if (!document.body || document.getElementById("shiva-site-watermark")) return;

    var script = document.currentScript;
    var scriptUrl = script && script.src
      ? script.src
      : new URL("assets/watermark.js", document.baseURI).href;
    var logoUrl = new URL("../SHIVA.png", scriptUrl).href;

    var style = document.createElement("style");
    style.id = "shiva-site-watermark-style";
    style.textContent = [
      "body{isolation:isolate!important;}",
      "#shiva-site-watermark{position:fixed;inset:0;z-index:-1;pointer-events:none;user-select:none;-webkit-user-select:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;overflow:hidden;opacity:.075;color:#1e4231;text-align:center;filter:grayscale(100%) contrast(85%);}",
      "#shiva-site-watermark img{display:block;width:clamp(150px,25vw,260px);height:clamp(150px,25vw,260px);max-width:62vw;object-fit:contain;object-position:center;clip-path:circle(50%);}",
      "#shiva-site-watermark .shiva-watermark-name{font:700 clamp(19px,2.5vw,27px)/1.15 Georgia,'Times New Roman',serif;letter-spacing:.12em;text-transform:uppercase;}",
      "#shiva-site-watermark .shiva-watermark-subtitle{font:600 clamp(10px,1.25vw,14px)/1.5 Arial,sans-serif;letter-spacing:.22em;text-transform:uppercase;}",
      "@media(max-width:600px){#shiva-site-watermark{gap:7px;opacity:.065}#shiva-site-watermark img{width:clamp(140px,42vw,205px);height:clamp(140px,42vw,205px)}#shiva-site-watermark .shiva-watermark-name{font-size:18px}#shiva-site-watermark .shiva-watermark-subtitle{font-size:9px;letter-spacing:.16em}}",
      "@media print{#shiva-site-watermark{position:fixed;opacity:.085;filter:grayscale(100%) contrast(85%);-webkit-print-color-adjust:exact;print-color-adjust:exact}#shiva-site-watermark img{max-width:190px;max-height:190px}}",
      "@media(prefers-reduced-motion:reduce){#shiva-site-watermark{scroll-behavior:auto}}"
    ].join("\n");
    document.head.appendChild(style);

    var layer = document.createElement("div");
    layer.id = "shiva-site-watermark";
    layer.setAttribute("aria-hidden", "true");

    var logo = document.createElement("img");
    logo.src = logoUrl;
    logo.alt = "";
    logo.decoding = "async";

    var name = document.createElement("div");
    name.className = "shiva-watermark-name";
    name.textContent = "SHIVA";

    var subtitle = document.createElement("div");
    subtitle.className = "shiva-watermark-subtitle";
    subtitle.textContent = "Institute of English";

    layer.appendChild(logo);
    layer.appendChild(name);
    layer.appendChild(subtitle);
    document.body.insertBefore(layer, document.body.firstChild);
    document.body.classList.add("shiva-watermark-enabled");
  }

  if (document.body) {
    addShivaWatermark();
  } else {
    document.addEventListener("DOMContentLoaded", addShivaWatermark, { once: true });
  }
})();