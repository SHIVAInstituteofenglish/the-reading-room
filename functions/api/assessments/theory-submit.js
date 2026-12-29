import { json, readJson, requireUser, sameOrigin } from "../../_lib/security.js";

const validId = value => /^[a-z0-9-]{1,80}$/.test(String(value || ""));

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Request origin not allowed." }, 403);
  const user = await requireUser(request, env);
  if (!user) return json({ error: "Sign in to your SHIVA student account before submitting an examination." }, 401);

  const body = await readJson(request);
  const theoristId = String(body.theorist_id || "");
  if (!validId(theoristId)) return json({ error: "Invalid theorist selection." }, 400);
  const responses = body.responses;
  if (!Array.isArray(responses) || responses.length < 1 || responses.length > 100) {
    return json({ error: "The submitted question list is invalid." }, 400);
  }
  const ids = responses.map(x => Number(x?.question_id));
  if (ids.some(x => !Number.isInteger(x) || x < 1 || x > 100) || new Set(ids).size !== ids.length) {
    return json({ error: "Question identifiers are invalid or duplicated." }, 400);
  }
  const validLetters = new Set(["A","B","C","D"]);
  for (const item of responses) {
    if (item.selected !== null && item.selected !== "" && !validLetters.has(String(item.selected))) {
      return json({ error: "An answer selection is invalid." }, 400);
    }
  }

  // The answer key is read from the published bank on the server; the browser never supplies correct answers or marks.
  let bank;
  try {
    const bankUrl = new URL("/data/theorists/" + encodeURIComponent(theoristId) + ".json", request.url);
    const bankResponse = await fetch(bankUrl.toString(), { headers: { "accept": "application/json" } });
    if (!bankResponse.ok) return json({ error: "The selected question bank is not available." }, 404);
    bank = await bankResponse.json();
  } catch {
    return json({ error: "The question bank could not be verified. Please try again." }, 503);
  }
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
  const attemptId = crypto.randomUUID();

  await env.SECURE_DB.prepare(
    `INSERT INTO theory_exam_attempts
    (id,user_id,theorist_id,theorist_name,total_questions,answered_count,correct_count,score,max_score,percentage,duration_seconds,elapsed_seconds,responses_json)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(attemptId,user.id,theoristId,String(bank.name || theoristId).slice(0,120),total,answered,correct,score,maxScore,percentage,duration,elapsed,JSON.stringify(stored)).run();

  return json({ saved: true, attempt_id: attemptId, theorist: bank.name, total_questions: total,
    answered_count: answered, correct_count: correct, score, max_score: maxScore, percentage,
    duration_seconds: duration, elapsed_seconds: elapsed });
}
