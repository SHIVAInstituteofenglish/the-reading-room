import { json, currentUser } from "../_lib/security.js";

export async function onRequestGet({ request, env }) {
  const user = await currentUser(request, env);
  if (!user) return json({ error: "Please register or sign in to view the resource catalogue." }, 401);
  const result = await env.SECURE_DB.prepare(
    "SELECT id, title, description, category, price_paise FROM resources WHERE is_active = 1 ORDER BY category, title"
  ).all();
  return json({ resources: result.results || [] });
}
