import barthesBank from "../../../data/theorists/roland-barthes.json";
import { json, readJson, requireUser, sameOrigin } from "../../_lib/security.js";

const validId = value => /^[a-z0-9-]{1,80}$/.test(String(value || ""));

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Request origin not allowed." }, 403);
  const user = await requireUser(request, env);
  if (!user) return json({ error: "Sign in to your SHIVA student account before submitting an examination." }, 401);

  const body = await readJson(request);
  const attemptId = String(body.attempt_id || "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(attemptId)) {
    return json({ error: "Invalid attempt identifier. Please restart the examination." }, 400);
  }
  const theoristId = String(body.theorist_id || "");
  if (!validId(theoristId)) return json({ error: "Invalid theorist selection." }, 400);
  const responses = body.responses;
  if (!Array.isArray(responses) || ![25, 50, 100].includes(responses.length)) {
    return json({ error: "The submitted question list is invalid." }, 400);
  }
  const ids = responses.map(x => Number(x?.question_id));
  if (ids.some((x, i) => !Number.isInteger(x) || x !== i + 1) || new Set(ids).size !== ids.length) {
    return json({ error: "Question identifiers are invalid or duplicated." }, 400);
  }
  const validLetters = new Set(["A","B","C","D"]);
  for (const item of responses) {
    if (item.selected !== null && item.selected !== "" && !validLetters.has(String(item.selected))) {
      return json({ error: "An answer selection is invalid." }, 400);
    }
  }

  // Keep the answer key in the server bundle; never accept correct answers or marks from the browser.
  const serverBanks = { "roland-barthes": barthesBank };
  const bank = serverBanks[theoristId];
  if (!bank) return json({ error: "This theorist's answer key is not yet enabled for server-scored examinations." }, 409);
  if (bank.id !== theoristId || bank.status !== "ready" || !Array.isArray(bank.questions) || !bank.questions.length) {
    return json({ error: "This theorist's question bank is not yet published for examination." }, 409);
  }
  const bankQuestions = new Map(bank.questions.map(q => [Number(q.id), q]));
  if (responses.some(r => !bankQuestions.has(Number(r.question_id)))) {
    return json({ error: "The submitted questions do not match the published question bank." }, 400);
  }

  let answered = 0, correct = 0;
  const stored = responses.map(item => {
    const q = bankQuestions.get(Number(item.question_id));
    const selected = item.selected ? String(item.selected) : null;
    const isCorrect = Boolean(selected && selected === q.answer);
    if (selected) answered++;
    if (isCorrect) correct++;
    return { question_id: Number(q.id), selected, is_correct: isCorrect };
  });
  const duration = Math.max(60, Math.min(7200, Number.isInteger(body.duration_seconds) ? body.duration_seconds : 7200));
  const elapsed = Math.max(0, Math.min(duration, Number.isInteger(body.elapsed_seconds) ? body.elapsed_seconds : 0));
  const total = responses.length, score = correct * 2, maxScore = total * 2;
  const percentage = Math.round(correct / total * 10000) / 100;
  // A stable client-generated UUID makes a retry idempotent if the first response was lost.
  // INSERT OR IGNORE plus read-back ensures the same attempt is never counted twice.
  await env.SECURE_DB.prepare(
    `INSERT OR IGNORE INTO theory_exam_attempts
    (id,user_id,theorist_id,theorist_name,total_questions,answered_count,correct_count,score,max_score,percentage,duration_seconds,elapsed_seconds,responses_json)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(attemptId,user.id,theoristId,String(bank.name || theoristId).slice(0,120),total,answered,correct,score,maxScore,percentage,duration,elapsed,JSON.stringify(stored)).run();

  const saved = await env.SECURE_DB.prepare(
    `SELECT id,theorist_name,total_questions,answered_count,correct_count,score,max_score,percentage,duration_seconds,elapsed_seconds
     FROM theory_exam_attempts WHERE id=? AND user_id=? LIMIT 1`
  ).bind(attemptId,user.id).first();
  if (!saved) return json({ error: "This attempt identifier is already in use. Please contact the institute." }, 409);

  return json({ saved: true, attempt_id: saved.id, theorist: saved.theorist_name, total_questions: saved.total_questions,
    answered_count: saved.answered_count, correct_count: saved.correct_count, score: saved.score,
    max_score: saved.max_score, percentage: saved.percentage, duration_seconds: saved.duration_seconds,
    elapsed_seconds: saved.elapsed_seconds });
}
