import { json, requireAdmin } from "../../_lib/security.js";

export async function onRequestGet({ request, env }) {
  const adminUser = await requireAdmin(request, env);
  if (!adminUser) return json({ error: "Administrator access required." }, 403);
  const url = new URL(request.url);
  const email = (url.searchParams.get("email") || "").trim().toLowerCase();
  const limit = Math.max(1, Math.min(500, Number(url.searchParams.get("limit") || 300)));
  const query = email
    ? `SELECT a.id,a.assessment_id,a.total_questions,a.answered_count,a.score,a.percentage,a.elapsed_seconds,a.topic_breakdown,a.submitted_at,u.name,u.email,u.mobile
       FROM assessment_attempts a JOIN users u ON u.id=a.user_id WHERE lower(u.email)=? ORDER BY a.submitted_at DESC LIMIT ${limit}`
    : `SELECT a.id,a.assessment_id,a.total_questions,a.answered_count,a.score,a.percentage,a.elapsed_seconds,a.topic_breakdown,a.submitted_at,u.name,u.email,u.mobile
       FROM assessment_attempts a JOIN users u ON u.id=a.user_id ORDER BY a.submitted_at DESC LIMIT ${limit}`;
  const result = email ? await env.SECURE_DB.prepare(query).bind(email).all() : await env.SECURE_DB.prepare(query).all();
  const attempts = (result.results || []).map(row => ({
    ...row,
    topic_breakdown: (() => { try { return JSON.parse(row.topic_breakdown || "{}"); } catch { return {}; } })()
  }));
  const topicTotals = {};
  for (const attempt of attempts) for (const [topic, stats] of Object.entries(attempt.topic_breakdown)) {
    topicTotals[topic] ||= { attempts: 0, questions: 0, correct: 0, answered: 0 };
    topicTotals[topic].attempts++;
    topicTotals[topic].questions += stats.total || 0;
    topicTotals[topic].correct += stats.correct || 0;
    topicTotals[topic].answered += stats.answered || 0;
  }
  const weakTopics = Object.entries(topicTotals).map(([topic, stats]) => ({
    topic, ...stats, accuracy: stats.answered ? Math.round(stats.correct / stats.answered * 100) : 0
  })).sort((a,b) => a.accuracy-b.accuracy);
  return json({ attempts, weak_topics: weakTopics });
}
