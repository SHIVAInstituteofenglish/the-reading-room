const SESSION_COOKIE = "rr_session";
const SESSION_DAYS = 7;

export function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra }
  });
}

export function readJson(request) {
  return request.json().catch(() => ({}));
}

function bytesToHex(bytes) {
  return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex) {
  return new Uint8Array((hex.match(/.{1,2}/g) || []).map(x => parseInt(x, 16)));
}

export function randomHex(length = 32) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

export async function sha256(value) {
  return bytesToHex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

export async function passwordHash(password, saltHex) {
  const salt = saltHex ? hexToBytes(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 310000, hash: "SHA-256" }, material, 256);
  return { salt: bytesToHex(salt), hash: bytesToHex(bits) };
}

export async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return bytesToHex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message)));
}

export function constantTimeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function cookieValue(request, name) {
  const cookie = request.headers.get("cookie") || "";
  for (const part of cookie.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}

function cookieHeader(value, maxAge) {
  return `${SESSION_COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export async function createSession(userId, env) {
  const token = randomHex(32);
  const tokenHash = await sha256(token);
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400;
  await env.SECURE_DB.prepare(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)"
  ).bind(tokenHash, userId, expiresAt).run();
  return cookieHeader(token, SESSION_DAYS * 86400);
}

export async function destroySession(request, env) {
  const token = cookieValue(request, SESSION_COOKIE);
  if (token) {
    await env.SECURE_DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(token)).run();
  }
  return cookieHeader("", 0);
}

export async function currentUser(request, env) {
  const token = cookieValue(request, SESSION_COOKIE);
  if (!token) return null;
  const row = await env.SECURE_DB.prepare(
    `SELECT u.id, u.name, u.email, u.mobile, u.is_active
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > unixepoch() LIMIT 1`
  ).bind(await sha256(token)).first();
  if (!row || row.is_active !== 1) return null;
  return row;
}

export async function requireUser(request, env) {
  const user = await currentUser(request, env);
  return user || null;
}

export async function requireAdmin(request, env) {
  const user = await currentUser(request, env);
  if (!user) return null;

  // ADMIN_EMAILS accepts a comma- or semicolon-separated allowlist.
  // ADMIN_EMAIL remains supported for backwards compatibility.
  const configured = env.ADMIN_EMAILS || env.ADMIN_EMAIL || "";
  const allowed = configured
    .split(/[,;\\s]+/)
    .map(email => email.trim().toLowerCase())
    .filter(Boolean);

  if (!allowed.includes(user.email.toLowerCase())) return null;
  return user;
}

export function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).origin === new URL(request.url).origin; }
  catch { return false; }
}

export function cleanText(value, max = 200) {
  return String(value || "").trim().replace(/[<>\u0000-\u001f]/g, "").slice(0, max);
}
