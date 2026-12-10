import { json, readJson, currentUser, sameOrigin, hmacHex, constantTimeEqual } from "../../_lib/security.js";

export async function onRequestPost({ request, env }) {
  if (!sameOrigin(request)) return json({ error: "Request origin not allowed." }, 403);
  const user = await currentUser(request, env);
  if (!user) return json({ error: "Please sign in again." }, 401);
  if (!env.RAZORPAY_KEY_SECRET) return json({ error: "Payment verification is not configured." }, 503);

  const body = await readJson(request);
  const orderId = String(body.razorpay_order_id || "");
  const paymentId = String(body.razorpay_payment_id || "");
  const signature = String(body.razorpay_signature || "");
  if (!orderId || !paymentId || !signature) return json({ error: "Payment details are incomplete." }, 400);

  const paymentRow = await env.SECURE_DB.prepare(
    "SELECT * FROM payments WHERE order_id = ? AND user_id = ?"
  ).bind(orderId, user.id).first();
  if (!paymentRow) return json({ error: "This payment order does not belong to your account." }, 403);

  const expected = await hmacHex(env.RAZORPAY_KEY_SECRET, orderId + "|" + paymentId);
  if (!constantTimeEqual(expected, signature)) return json({ error: "Payment signature could not be verified." }, 400);

  const auth = btoa(env.RAZORPAY_KEY_ID + ":" + env.RAZORPAY_KEY_SECRET);
  const gatewayResponse = await fetch("https://api.razorpay.com/v1/payments/" + encodeURIComponent(paymentId), {
    headers: { "authorization": "Basic " + auth }
  });
  const gatewayPayment = await gatewayResponse.json().catch(() => ({}));
  if (!gatewayResponse.ok || gatewayPayment.status !== "captured" ||
      gatewayPayment.order_id !== orderId || gatewayPayment.amount !== 500 ||
      gatewayPayment.currency !== "INR") {
    return json({ error: "The gateway has not confirmed a captured ₹5 payment. Access remains locked until confirmation." }, 402);
  }

  await env.SECURE_DB.prepare(
    "UPDATE payments SET status = 'captured', payment_id = ?, updated_at = datetime('now') WHERE order_id = ?"
  ).bind(paymentId, orderId).run();
  await env.SECURE_DB.prepare(
    "INSERT OR IGNORE INTO entitlements (id, user_id, resource_id, payment_order_id) VALUES (?, ?, ?, ?)"
  ).bind(crypto.randomUUID(), user.id, paymentRow.resource_id, orderId).run();

  await env.SECURE_DB.prepare(
    "INSERT INTO audit_log (id, user_id, action, resource_id, detail) VALUES (?, ?, 'purchase_confirmed', ?, ?)"
  ).bind(crypto.randomUUID(), user.id, paymentRow.resource_id, paymentId).run();

  return json({ ok: true, message: "Payment verified. Your resource is now unlocked.", resource_id: paymentRow.resource_id });
}
