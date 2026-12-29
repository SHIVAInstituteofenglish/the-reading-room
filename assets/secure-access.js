(() => {
  const $ = (selector) => document.querySelector(selector);
  const registerTab = $("#registerTab"), loginTab = $("#loginTab");
  const registerForm = $("#registerForm"), loginForm = $("#loginForm");
  const status = $("#status"), catalogue = $("#catalogue"), authPanel = $("#authPanel");
  const grid = $("#resourceGrid"), catalogueStatus = $("#catalogueStatus");

  function message(text, type = "") {
    status.textContent = text; status.className = "status " + type;
  }
  async function api(path, options = {}) {
    const response = await fetch(path, {
      credentials: "same-origin",
      ...options,
      headers: { ...(options.body instanceof FormData ? {} : { "content-type": "application/json" }), ...(options.headers || {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "The request could not be completed.");
    return data;
  }
  function showTab(tab) {
    const registering = tab === "register";
    registerForm.hidden = !registering; loginForm.hidden = registering;
    registerTab.setAttribute("aria-selected", String(registering));
    loginTab.setAttribute("aria-selected", String(!registering));
    message("");
  }
  registerTab.addEventListener("click", () => showTab("register"));
  loginTab.addEventListener("click", () => showTab("login"));

  async function loadResources() {
    const data = await api("/api/resources");
    grid.replaceChildren();
    if (!data.resources?.length) {
      grid.innerHTML = "<p>No resources have been published to the secure library yet.</p>";
      return;
    }
    for (const item of data.resources) {
      const card = document.createElement("article"); card.className = "resource";
      const category = document.createElement("div"); category.className = "category"; category.textContent = item.category;
      const title = document.createElement("h3"); title.textContent = item.title;
      const description = document.createElement("p"); description.textContent = item.description || "Protected learning resource.";
      const price = document.createElement("div"); price.className = "price"; price.textContent = "₹5.00 for each open or download";
      const actions = document.createElement("div"); actions.className = "resource-actions";
      const open = document.createElement("button"); open.className = "btn primary"; open.type = "button"; open.textContent = "Pay ₹5 · Open";
      open.addEventListener("click", () => purchase(item, "open"));
      const download = document.createElement("button"); download.className = "btn"; download.type = "button"; download.textContent = "Pay ₹5 · Download";
      download.addEventListener("click", () => purchase(item, "download"));
      actions.append(open, download);
      card.append(category, title, description, price, actions); grid.append(card);
    }
  }
  function openResource(id, orderId, action) {
    const access = "/api/access/" + encodeURIComponent(id) + "?order_id=" + encodeURIComponent(orderId);
    window.location.href = action === "download" ? access : "/secure-viewer.html?id=" + encodeURIComponent(id) + "&order_id=" + encodeURIComponent(orderId);
  }
  async function purchase(item, action) {
    catalogueStatus.textContent = "Creating your secure ₹5 payment order…";
    try {
      const order = await api("/api/payments/order", { method: "POST", body: JSON.stringify({ resource_id: item.id, action }) });
      if (!window.Razorpay) {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = resolve; script.onerror = () => reject(new Error("Payment checkout could not load."));
          document.head.append(script);
        });
      }
      const checkout = new Razorpay({
        key: order.key_id, amount: order.amount, currency: order.currency,
        name: order.name, description: order.description, order_id: order.order_id,
        prefill: order.prefill, theme: { color: "#57283b" },
        handler: async (response) => {
          try {
            await api("/api/payments/verify", { method: "POST", body: JSON.stringify(response) });
            catalogueStatus.textContent = "Payment verified. Your one-time access is opening…";
            openResource(item.id, order.order_id, action);
          } catch (error) {
            catalogueStatus.textContent = error.message + " If your bank was charged, do not pay again immediately; contact the institute with order ID " + order.order_id + ".";
          }
        },
        modal: { ondismiss: () => { catalogueStatus.textContent = "Checkout closed. No access has been granted."; } }
      });
      checkout.open();
      catalogueStatus.textContent = "Complete the ₹5 payment in the secure checkout window.";
    } catch (error) { catalogueStatus.textContent = error.message; }
  }

  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault(); message("Creating your student account…");
    const form = new FormData(registerForm);
    try {
      await api("/api/auth/register", { method: "POST", body: JSON.stringify(Object.fromEntries(form.entries())) });
      await enterLibrary();
    } catch (error) { message(error.message, "error"); }
  });
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault(); message("Signing you in…");
    try {
      await api("/api/auth/login", { method: "POST", body: JSON.stringify(Object.fromEntries(new FormData(loginForm).entries())) });
      await enterLibrary();
    } catch (error) { message(error.message, "error"); }
  });
  async function enterLibrary() {
    const data = await api("/api/auth/me");
    if (!data.authenticated) throw new Error("Please sign in to continue.");
    $("#welcome").textContent = "Welcome, " + data.user.name;
    authPanel.hidden = true; catalogue.hidden = false; $("#account").style.display = "flex";
    await loadResources();
  }
  $("#logout").addEventListener("click", async () => {
    await api("/api/auth/logout", { method: "POST", body: "{}" });
    location.reload();
  });

  api("/api/auth/me").then(data => { if (data.authenticated) enterLibrary().catch(e => message(e.message, "error")); }).catch(() => {});
})();
