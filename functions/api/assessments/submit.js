import { json, readJson, requireUser, sameOrigin } from "../../_lib/security.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Request origin not allowed." }, 403);
  const user = await requireUser(request, env);
  if (!user) return json({ error: "Please sign in before saving assessment results." }, 401);
  const body = await readJson(request);
  const assessmentId = body.assessment_id;
  const isFinal = assessmentId === "pronunciation-final-100";
  if (!isFinal && assessmentId !== "pronunciation-practice") {
    return json({ error: "Unknown assessment." }, 400);
  }
  const questions = body.questions;
  if (!Array.isArray(questions) || questions.length < 1 ||
      (isFinal && questions.length !== 100) || (!isFinal && questions.length > 50)) {
    return json({ error: isFinal ? "The final examination must contain exactly 100 questions." : "A practice set must contain between 1 and 50 questions." }, 400);
  }
  const ids = questions.map(x => String(x?.question_id || ""));
  if (ids.some(x => !x || x.length > 180) || new Set(ids).size !== ids.length) {
    return json({ error: "Question identifiers are missing or duplicated." }, 400);
  }
  for (const answer of questions) {
    const selected = answer?.selected_option;
    if (selected !== null && (!Number.isInteger(selected) || selected < 0 || selected > 3)) {
      return json({ error: "An answer selection is invalid." }, 400);
    }
  }
  const placeholders = ids.map(() => "?").join(",");
  const found = await env.SECURE_DB.prepare(
    `SELECT question_id, topic, correct_option, is_final FROM assessment_questions
     WHERE active = 1 AND question_id IN (${placeholders})`
  ).bind(...ids).all();
  const rows = found.results || [];
  if (rows.length !== ids.length || (isFinal && rows.some(x => x.is_final !== 1))) {
    return json({ error: "One or more questions are not part of this published assessment." }, 400);
  }
  const key = new Map(rows.map(x => [x.question_id, x]));
  let score = 0, answered = 0;
  const topics = {};
  for (const item of questions) {
    const q = key.get(String(item.question_id));
    const selected = item.selected_option;
    const isAnswered = selected !== null;
    const correct = isAnswered && selected === q.correct_option;
    if (isAnswered) answered++;
    if (correct) score++;
    const topic = q.topic || "Uncategorised";
    topics[topic] ||= { total: 0, answered: 0, correct: 0 };
    topics[topic].total++;
    if (isAnswered) topics[topic].answered++;
    if (correct) topics[topic].correct++;
  }
  const elapsed = Number.isInteger(body.elapsed_seconds) ? Math.max(0, Math.min(body.elapsed_seconds, 14400)) : 0;
  const attemptId = crypto.randomUUID();
  const percentage = Math.round((score / questions.length) * 10000) / 100;
  const attemptStatement = env.SECURE_DB.prepare(
    `INSERT INTO assessment_attempts
     (id,user_id,assessment_id,total_questions,answered_count,score,percentage,elapsed_seconds,topic_breakdown)
     VALUES (?,?,?,?,?,?,?,?,?)`
  ).bind(attemptId,user.id,assessmentId,questions.length,answered,score,percentage,elapsed,JSON.stringify(topics));
  const answerPlaceholders = questions.map(() => "(?,?,?,?,?,?,?)").join(",");
  const answerBindings = [];
  for (const item of questions) {
    const q = key.get(String(item.question_id));
    const selected = item.selected_option;
    answerBindings.push(
      crypto.randomUUID(), attemptId, q.question_id, q.topic, selected, q.correct_option,
      selected !== null && selected === q.correct_option ? 1 : 0
    );
  }
  const answersStatement = env.SECURE_DB.prepare(
    `INSERT INTO assessment_answers (id,attempt_id,question_id,topic,selected_option,correct_option,is_correct)
     VALUES ${answerPlaceholders}`
  ).bind(...answerBindings);
  await env.SECURE_DB.batch([attemptStatement, answersStatement]);
  return json({ saved: true, attempt_id: attemptId, score, total_questions: questions.length,
    answered_count: answered, percentage, elapsed_seconds: elapsed, topic_breakdown: topics });
}
