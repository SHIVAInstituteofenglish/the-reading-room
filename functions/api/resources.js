import { json, currentUser } from "../_lib/security.js";

export async function onRequestGet({ request, env }) {
  const user = await currentUser(request, env);
  if (!user) return json({ error: "Please register or sign in to view the resource catalogue." }, 401);
  const result = await env.SECURE_DB.prepare(
    `SELECT r.id, r.title, r.description, r.category, r.price_paise,
       CASE WHEN e.id IS NULL THEN 0 ELSE 1 END AS purchased
     FROM resources r
     LEFT JOIN entitlements e ON e.resource_id = r.id AND e.user_id = ?
     WHERE r.is_active = 1 ORDER BY r.category, r.title`
  ).bind(user.id).all();
  return json({ resources: result.results || [] });
}
