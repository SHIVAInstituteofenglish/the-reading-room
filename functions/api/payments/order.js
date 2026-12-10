import { json, readJson, currentUser, sameOrigin } from "../../_lib/security.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Request origin not allowed." }, 403);
  const user = await currentUser(request, env);
  if (!user) return json({ error: "Please sign in before purchasing a resource." }, 401);
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) return json({ error: "Online payments are not configured yet." }, 503);

  const body = await readJson(request);
  const resourceId = String(body.resource_id || "");
  const resource = await env.SECURE_DB.prepare(
    "SELECT id, title, price_paise FROM resources WHERE id = ? AND is_active = 1"
  ).bind(resourceId).first();
  if (!resource) return json({ error: "This resource is unavailable." }, 404);

  const owned = await env.SECURE_DB.prepare(
    "SELECT id FROM entitlements WHERE user_id = ? AND resource_id = ?"
  ).bind(user.id, resource.id).first();
  if (owned) return json({ error: "You have already purchased this resource.", already_purchased: true }, 409);

  const receipt = ("rr" + crypto.randomUUID().replace(/-/g, "")).slice(0, 40);
  const auth = btoa(env.RAZORPAY_KEY_ID + ":" + env.RAZORPAY_KEY_SECRET);
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { "authorization": "Basic " + auth, "content-type": "application/json" },
    body: JSON.stringify({
      amount: 500, currency: "INR", receipt,
      notes: { user_id: user.id, resource_id: resource.id, resource_title: resource.title }
    })
  });
  const order = await response.json().catch(() => ({}));
  if (!response.ok || !order.id || order.amount !== 500 || order.currency !== "INR") {
    return json({ error: "The payment gateway could not create an order. Please try again." }, 502);
  }

  await env.SECURE_DB.prepare(
    "INSERT INTO payments (order_id, user_id, resource_id, amount_paise, currency, status) VALUES (?, ?, ?, 500, 'INR', 'created')"
  ).bind(order.id, user.id, resource.id).run();

  return json({
    key_id: env.RAZORPAY_KEY_ID,
    order_id: order.id,
    amount: 500,
    currency: "INR",
    name: "SHIVA Institute of English",
    description: resource.title,
    prefill: { name: user.name, email: user.email, contact: user.mobile }
  });
}
