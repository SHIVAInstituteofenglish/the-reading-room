import { json, currentUser } from "../../_lib/security.js";

export async function onRequestGet({ request, env }) {
  const user = await currentUser(request, env);
  if (!user) return json({ authenticated: false }, 200);
  return json({ authenticated: true, user: { id: user.id, name: user.name, email: user.email, mobile: user.mobile } });
}
