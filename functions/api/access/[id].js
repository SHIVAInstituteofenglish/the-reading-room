import { json, currentUser } from "../../_lib/security.js";

function safeFileName(value) {
  return String(value || "resource").replace(/[\r\n"\\/]/g, "_").slice(0, 120);
}

export async function onRequestGet({ request, env, params }) {
  const user = await currentUser(request, env);
  if (!user) return json({ error: "Please sign in to access this resource." }, 401);

  const resource = await env.SECURE_DB.prepare(
    "SELECT id, title, object_key, file_name, content_type FROM resources WHERE id = ? AND is_active = 1"
  ).bind(params.id).first();
  if (!resource) return json({ error: "Resource not found." }, 404);

  const url = new URL(request.url);
  const orderId = url.searchParams.get("order_id") || "";
  if (!orderId) return json({ error: "A paid access authorisation is required.", payment_required: true }, 402);

  const payment = await env.SECURE_DB.prepare(
    "SELECT order_id, action_type FROM payments WHERE order_id = ? AND user_id = ? AND resource_id = ? AND status = 'captured' AND access_used_at IS NULL"
  ).bind(orderId, user.id, resource.id).first();
  if (!payment) return json({ error: "This access authorisation is missing, expired or already used. Pay ₹5 for another access action.", payment_required: true }, 402);

  const object = await env.PRIVATE_RESOURCES.get(resource.object_key);
  if (!object) return json({ error: "The protected file is temporarily unavailable. Your payment has not been consumed; please contact the institute." }, 404);

  // Atomically consume this paid access action; refreshing/reusing the URL cannot grant another view.
  const claimed = await env.SECURE_DB.prepare(
    "UPDATE payments SET access_used_at = datetime('now'), updated_at = datetime('now') WHERE order_id = ? AND user_id = ? AND resource_id = ? AND status = 'captured' AND access_used_at IS NULL"
  ).bind(orderId, user.id, resource.id).run();
  if (claimed.meta?.changes !== 1) return json({ error: "This paid access action has already been used. Pay ₹5 for another open or download." }, 402);

  const download = payment.action_type === "download";
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("content-type", resource.content_type || "application/octet-stream");
  headers.set("content-disposition", (download ? "attachment" : "inline") + '; filename="' + safeFileName(resource.file_name) + '"');
  headers.set("cache-control", "private, no-store, no-cache, must-revalidate");
  headers.set("pragma", "no-cache");
  headers.set("x-content-type-options", "nosniff");
  headers.set("x-robots-tag", "noindex, nofollow, noarchive");
  headers.set("referrer-policy", "same-origin");
  const type = String(resource.content_type || "").toLowerCase();
  if (type.includes("text/html") || type.includes("xhtml") || type.includes("image/svg+xml")) {
    headers.set("content-security-policy", "sandbox; default-src 'none'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; media-src 'self' blob:; form-action 'none'; base-uri 'none'; frame-ancestors 'self'");
  } else {
    headers.set("content-security-policy", "frame-ancestors 'self'");
  }
  if (object.httpEtag) headers.set("etag", object.httpEtag);

  await env.SECURE_DB.prepare(
    "INSERT INTO audit_log (id, user_id, action, resource_id, detail) VALUES (?, ?, ?, ?, ?)"
  ).bind(crypto.randomUUID(), user.id, download ? "paid_download" : "paid_open", resource.id, orderId).run();

  return new Response(object.body, { headers });
}
