(() => {
  const form = document.querySelector("#uploadForm");
  const status = document.querySelector("#status");
  const list = document.querySelector("#resources");
  async function api(path, options = {}) {
    const response = await fetch(path, { credentials: "same-origin", ...options });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Request failed.");
    return data;
  }
  async function refresh() {
    try {
      const data = await api("/api/admin/resources");
      list.replaceChildren();
      for (const resource of data.resources || []) {
        const row = document.createElement("div"); row.className = "resource";
        row.textContent = resource.title + " · " + resource.category + " · ₹" + (resource.price_paise / 100).toFixed(2) + (resource.is_active ? "" : " · inactive");
        list.append(row);
      }
    } catch (error) { status.textContent = error.message; }
  }
  form.addEventListener("submit", async (event) => {
    event.preventDefault(); status.textContent = "Uploading to private storage…";
    try {
      const data = await api("/api/admin/resources", { method: "POST", body: new FormData(form) });
      status.textContent = "Uploaded: " + data.resource.title + ". It is now in the protected catalogue.";
      form.reset(); await refresh();
    } catch (error) { status.textContent = error.message; }
  });
  refresh();
})();
