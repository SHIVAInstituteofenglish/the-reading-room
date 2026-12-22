import { json, readJson, passwordHash, constantTimeEqual, createSession, sameOrigin, cleanText } from "../../_lib/security.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Request origin not allowed." }, 403);
  const body = await readJson(request);
  const email = cleanText(body.email, 180).toLowerCase();
  const password = String(body.password || "");
  const user = await env.SECURE_DB.prepare(
    "SELECT id, name, email, password_salt, password_hash, is_active FROM users WHERE email = ? LIMIT 1"
  ).bind(email).first();
  if (!user || user.is_active !== 1) return json({ error: "Email or password is incorrect." }, 401);

  const candidate = await passwordHash(password, user.password_salt);
  if (!constantTimeEqual(candidate.hash, user.password_hash)) return json({ error: "Email or password is incorrect." }, 401);

  const cookie = await createSession(user.id, env);
  return json({ ok: true, user: { id: user.id, name: user.name, email: user.email } }, 200, { "set-cookie": cookie });
}
