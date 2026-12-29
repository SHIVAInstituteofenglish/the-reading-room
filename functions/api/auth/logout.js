import { json, destroySession, sameOrigin } from "../../_lib/security.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Request origin not allowed." }, 403);
  const cookie = await destroySession(request, env);
  return json({ ok: true }, 200, { "set-cookie": cookie });
}
