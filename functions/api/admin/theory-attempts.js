import { json, requireAdmin } from "../../_lib/security.js";

export async function onRequestGet({ request, env }) {
  const admin = await requireAdmin(request, env);
  if (!admin) return json({ error: "Administrator access required." }, 403);
  const url = new URL(request.url);
  const email = (url.searchParams.get("email") || "").trim().toLowerCase();
  const theorist = (url.searchParams.get("theorist") || "").trim().toLowerCase();
  const requestedLimit = Number.parseInt(url.searchParams.get("limit") || "300", 10);
  const limit = Number.isFinite(requestedLimit) ? Math.max(1, Math.min(500, requestedLimit)) : 300;
  let sql = `SELECT a.id,a.theorist_id,a.theorist_name,a.total_questions,a.answered_count,a.correct_count,
    a.score,a.max_score,a.percentage,a.duration_seconds,a.elapsed_seconds,a.submitted_at,
    u.name,u.email,u.mobile
    FROM theory_exam_attempts a JOIN users u ON u.id=a.user_id WHERE 1=1`;
  const binds = [];
  if (email) { sql += " AND lower(u.email)=?"; binds.push(email); }
  if (theorist) { sql += " AND lower(a.theorist_id)=?"; binds.push(theorist); }
  sql += " ORDER BY a.submitted_at DESC LIMIT " + limit;
  const result = await env.SECURE_DB.prepare(sql).bind(...binds).all();
  return json({ attempts: result.results || [] });
}
