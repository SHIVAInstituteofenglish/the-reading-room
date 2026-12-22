import { json, requireAdmin } from "../../_lib/security.js";

export async function onRequestGet({ request, env }) {
  const admin = await requireAdmin(request, env);
  if (!admin) return json({ error: "Administrator access required." }, 403);
  const result = await env.SECURE_DB.prepare(
    `SELECT p.order_id, p.payment_id, p.amount_paise, p.currency, p.status, p.action_type,
       p.access_used_at, p.created_at, u.name, u.email, r.title AS resource_title
     FROM payments p
     JOIN users u ON u.id = p.user_id
     JOIN resources r ON r.id = p.resource_id
     ORDER BY p.created_at DESC LIMIT 200`
  ).all();
  return json({ payments: result.results || [] });
}
