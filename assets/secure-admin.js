(() => {
  const form = document.querySelector("#uploadForm");
  const status = document.querySelector("#status");
  const list = document.querySelector("#resources");
  const enquiries = document.querySelector("#enquiries");
  const payments = document.querySelector("#payments");
  async function api(path, options = {}) {
    const response = await fetch(path, { credentials: "same-origin", ...options });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Request failed.");
    return data;
  }
  function addRows(target, rows, formatter, emptyText) {
    target.replaceChildren();
    if (!rows.length) { target.textContent = emptyText; return; }
    for (const item of rows) {
      const row = document.createElement("div"); row.className = "resource";
      row.textContent = formatter(item); target.append(row);
    }
  }
  async function refresh() {
    try {
      const [resourceData, enquiryData, paymentData] = await Promise.all([
        api("/api/admin/resources"), api("/api/admin/enquiries"), api("/api/admin/payments")
      ]);
      addRows(list, resourceData.resources || [], r => r.title + " · " + r.category + " · ₹" + (r.price_paise / 100).toFixed(2) + (r.is_active ? "" : " · inactive"), "No resources uploaded yet.");
      addRows(enquiries, enquiryData.enquiries || [], e => e.created_at + " · " + e.name + " · " + e.email + " · " + e.mobile + " · " + e.purpose, "No enquiries received yet.");
      addRows(payments, paymentData.payments || [], p => p.created_at + " · " + p.name + " (" + p.email + ") · " + p.resource_title + " · " + p.action_type + " · ₹" + (p.amount_paise / 100).toFixed(2) + " · " + p.status + (p.access_used_at ? " · accessed" : " · not yet accessed") + (p.payment_id ? " · " + p.payment_id : ""), "No payment records yet.");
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
