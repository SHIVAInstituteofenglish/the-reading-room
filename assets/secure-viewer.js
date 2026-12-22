(() => {
  const params = new URLSearchParams(location.search);
  const resourceId = params.get("id");
  const orderId = params.get("order_id");
  const frame = document.querySelector("#documentFrame");
  const watermark = document.querySelector("#watermark");
  const warning = document.querySelector("#warning");
  let warningTimer;
  function showWarning() {
    warning.classList.add("show");
    clearTimeout(warningTimer);
    warningTimer = setTimeout(() => warning.classList.remove("show"), 6500);
  }
  document.querySelector("#dismissWarning").addEventListener("click", () => warning.classList.remove("show"));
  document.addEventListener("contextmenu", event => { event.preventDefault(); showWarning(); });
  document.addEventListener("copy", event => { event.preventDefault(); showWarning(); });
  document.addEventListener("cut", event => { event.preventDefault(); showWarning(); });
  document.addEventListener("dragstart", event => event.preventDefault());
  document.addEventListener("keydown", event => {
    const key = String(event.key || "").toLowerCase();
    const modified = event.ctrlKey || event.metaKey;
    if (key === "printscreen" || (modified && ["p","s","c","x","u"].includes(key)) || (event.shiftKey && modified && ["3","4","5"].includes(key))) {
      event.preventDefault();
      showWarning();
    }
  });
  async function start() {
    if (!resourceId || !orderId) { location.replace("/secure-access.html"); return; }
    const response = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.authenticated) { location.replace("/secure-access.html"); return; }
    const label = "AUTHORISED TO " + data.user.name + " · " + data.user.email + " · SHIVA INSTITUTE OF ENGLISH";
    for (let i = 0; i < 15; i++) {
      const span = document.createElement("span"); span.textContent = label; watermark.append(span);
    }
    frame.src = "/api/access/" + encodeURIComponent(resourceId) + "?order_id=" + encodeURIComponent(orderId);
  }
  start().catch(() => { location.replace("/secure-access.html"); });
})();
