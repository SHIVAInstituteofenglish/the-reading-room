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

  const entitlement = await env.SECURE_DB.prepare(
    "SELECT id FROM entitlements WHERE user_id = ? AND resource_id = ?"
  ).bind(user.id, resource.id).first();
  if (!entitlement) return json({ error: "Payment required. Purchase this resource to unlock it.", payment_required: true }, 402);

  const object = await env.PRIVATE_RESOURCES.get(resource.object_key);
  if (!object) return json({ error: "The protected file is temporarily unavailable." }, 404);

  const url = new URL(request.url);
  const download = url.searchParams.get("download") === "1";
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("content-type", resource.content_type || "application/octet-stream");
  headers.set("content-disposition", (download ? "attachment" : "inline") + '; filename="' + safeFileName(resource.file_name) + '"');
  headers.set("cache-control", "private, no-store, no-cache, must-revalidate");
  headers.set("pragma", "no-cache");
  headers.set("x-content-type-options", "nosniff");
  headers.set("x-robots-tag", "noindex, nofollow, noarchive");
  headers.set("referrer-policy", "same-origin");
  headers.set("content-security-policy", "default-src 'none'; frame-ancestors 'self'; sandbox");
  if (object.httpEtag) headers.set("etag", object.httpEtag);

  await env.SECURE_DB.prepare(
    "INSERT INTO audit_log (id, user_id, action, resource_id, detail) VALUES (?, ?, ?, ?, ?)"
  ).bind(crypto.randomUUID(), user.id, download ? "download" : "view", resource.id, resource.file_name).run();

  return new Response(object.body, { headers });
}
