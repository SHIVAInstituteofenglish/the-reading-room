import { json, requireUser } from "../../_lib/security.js";

export async function onRequestGet({ request, env }) {
  const user = await requireUser(request, env);
  if (!user) return json({ error: "Please sign in to view your progress." }, 401);
  const result = await env.SECURE_DB.prepare(
    `SELECT id, assessment_id, total_questions, answered_count, score, percentage,
       elapsed_seconds, topic_breakdown, submitted_at
     FROM assessment_attempts WHERE user_id = ?
     ORDER BY submitted_at DESC LIMIT 100`
  ).bind(user.id).all();
  const attempts = (result.results || []).map(row => ({
    ...row,
    topic_breakdown: (() => { try { return JSON.parse(row.topic_breakdown || "{}"); } catch { return {}; } })()
  }));
  return json({ student: { id: user.id, name: user.name, email: user.email }, attempts });
}
