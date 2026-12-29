import { json, readJson, randomHex, passwordHash, createSession, sameOrigin, cleanText } from "../../_lib/security.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Request origin not allowed." }, 403);
  const body = await readJson(request);
  const name = cleanText(body.name, 100);
  const email = cleanText(body.email, 180).toLowerCase();
  const mobile = cleanText(body.mobile, 20);
  const purpose = cleanText(body.purpose, 500);
  const password = String(body.password || "");

  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      mobile.replace(/\D/g, "").length < 10 || purpose.length < 5 ||
      password.length < 12 || password.length > 128) {
    return json({ error: "Please provide your name, valid email, mobile number, enquiry purpose and a password of at least 12 characters." }, 400);
  }

  const existing = await env.SECURE_DB.prepare("SELECT id FROM users WHERE email = ?").bind(email).first();
  if (existing) return json({ error: "An account with this email already exists. Please sign in." }, 409);

  const id = crypto.randomUUID();
  const pass = await passwordHash(password);
  try {
    await env.SECURE_DB.prepare(
      "INSERT INTO users (id, name, email, mobile, password_salt, password_hash, enquiry_purpose) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).bind(id, name, email, mobile, pass.salt, pass.hash, purpose).run();
    await env.SECURE_DB.prepare("INSERT INTO enquiry_log (id, user_id, purpose) VALUES (?, ?, ?)")
      .bind(crypto.randomUUID(), id, purpose).run();
  } catch (error) {
    return json({ error: "Registration could not be completed. Please try signing in or contact the institute." }, 409);
  }

  const cookie = await createSession(id, env);
  return json({ ok: true, user: { id, name, email }, message: "Registration successful. You can now choose a resource." }, 201, { "set-cookie": cookie });
}
