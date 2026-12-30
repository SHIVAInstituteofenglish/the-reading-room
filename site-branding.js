(function () {
  if (document.getElementById("site-branding-bar")) return;
  var scriptUrl = document.currentScript && document.currentScript.src
    ? document.currentScript.src
    : new URL("site-branding.js", document.baseURI).href;
  var logoUrl = new URL("SHIVA.png", scriptUrl).href;
  var style = document.createElement("style");
  style.textContent = [
    "#site-branding-bar{width:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:flex-start;padding:10px max(4%,calc((100% - 1200px)/2));gap:13px;background:#14263d;border-bottom:3px solid #b28a50;position:relative;z-index:1000;}",
    "#site-branding-bar a{display:flex;align-items:center;gap:13px;color:#fff;text-decoration:none;min-width:0;}",
    "#site-branding-bar img{width:72px;height:72px;object-fit:contain;object-position:center;flex:0 0 72px;background:transparent;padding:0;border:0;border-radius:0;box-shadow:none;}",
    "#site-branding-bar .site-brand-title{display:block;font:700 16px/1.3 Arial,sans-serif;letter-spacing:.035em;text-transform:none;color:#fff;}",
    "#site-branding-bar .site-brand-subtitle{display:block;margin-top:3px;font:600 11px/1.3 Arial,sans-serif;letter-spacing:.10em;text-transform:none;color:#d7c6a8;}",
    "header .brand,header .brand-area{display:none!important;}",
    "@media(max-width:520px){#site-branding-bar{padding:8px 4%;gap:10px}#site-branding-bar img{width:60px;height:60px;flex-basis:60px}#site-branding-bar .site-brand-title{font-size:14px}#site-branding-bar .site-brand-subtitle{font-size:10px}}"
  ].join("");
  document.head.appendChild(style);
  var bar = document.createElement("div");
  bar.id = "site-branding-bar";
  bar.innerHTML = '<a href="' + new URL("index.html", scriptUrl).href + '" aria-label="SHIVA Institute of English – The Reading Room home"><img src="' + logoUrl + '" alt="SHIVA Institute of English logo"><span><span class="site-brand-title">SHIVA Institute of English</span><span class="site-brand-subtitle">The Reading Room</span></span></a>';
  document.body.insertBefore(bar, document.body.firstChild);
})();