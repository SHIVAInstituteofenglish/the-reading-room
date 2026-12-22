import { json, currentUser, requireAdmin, cleanText, sameOrigin } from "../../_lib/security.js";

export async function onRequestGet({ request, env }) {
  const admin = await requireAdmin(request, env);
  if (!admin) return json({ error: "Administrator access required." }, 403);
  const result = await env.SECURE_DB.prepare(
    "SELECT id, title, description, category, source_path, file_name, content_type, price_paise, is_active, created_at FROM resources ORDER BY created_at DESC"
  ).all();
  return json({ resources: result.results || [] });
}

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Request origin not allowed." }, 403);
  const admin = await requireAdmin(request, env);
  if (!admin) return json({ error: "Administrator access required." }, 403);
  const form = await request.formData();
  const title = cleanText(form.get("title"), 180);
  const description = cleanText(form.get("description"), 1000);
  const category = cleanText(form.get("category"), 80) || "Study Material";
  const rawSourcePath = cleanText(form.get("source_path"), 300);
  const sourcePath = rawSourcePath ? (rawSourcePath.startsWith("/") ? rawSourcePath : "/" + rawSourcePath) : null;
  if (sourcePath && (sourcePath.includes("..") || sourcePath.includes("?") || sourcePath.includes("#"))) return json({ error: "Original website path must be a clean local path." }, 400);
  const file = form.get("file");

  if (!title || !file || typeof file.arrayBuffer !== "function" || file.size < 1 || file.size > 20 * 1024 * 1024) {
    return json({ error: "Provide a title and a file no larger than 20 MB." }, 400);
  }

  const id = crypto.randomUUID();
  const originalName = cleanText(file.name || "resource", 120).replace(/[^a-zA-Z0-9._-]/g, "_");
  const objectKey = "resources/" + id + "/" + originalName;
  const contentType = file.type || "application/octet-stream";
  await env.PRIVATE_RESOURCES.put(objectKey, file.stream(), {
    httpMetadata: { contentType },
    customMetadata: { resourceId: id, uploadedBy: admin.id }
  });

  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) + "-" + id.slice(0, 8);
  await env.SECURE_DB.prepare(
    "INSERT INTO resources (id, slug, title, description, category, object_key, source_path, file_name, content_type, price_paise) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 500)"
  ).bind(id, slug, title, description, category, objectKey, sourcePath, originalName, contentType).run();

  return json({ ok: true, resource: { id, title, category, price_paise: 500, source_path: sourcePath } }, 201);
}
