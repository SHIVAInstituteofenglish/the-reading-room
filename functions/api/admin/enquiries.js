import { json, requireAdmin } from "../../_lib/security.js";

export async function onRequestGet({ request, env }) {
  const admin = await requireAdmin(request, env);
  if (!admin) return json({ error: "Administrator access required." }, 403);
  const result = await env.SECURE_DB.prepare(
    `SELECT e.id, u.name, u.email, u.mobile, e.purpose, e.created_at
     FROM enquiry_log e JOIN users u ON u.id = e.user_id
     ORDER BY e.created_at DESC LIMIT 200`
  ).all();
  return json({ enquiries: result.results || [] });
}
