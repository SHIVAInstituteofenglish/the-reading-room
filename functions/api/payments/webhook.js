import { json, hmacHex, constantTimeEqual } from "../../_lib/security.js";

export async function onRequestPost({ request, env }) {
  if (!env.RAZORPAY_WEBHOOK_SECRET) return json({ error: "Webhook is not configured." }, 503);
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";
  const expected = await hmacHex(env.RAZORPAY_WEBHOOK_SECRET, rawBody);
  if (!constantTimeEqual(expected, signature)) return json({ error: "Invalid webhook signature." }, 401);

  let event;
  try { event = JSON.parse(rawBody); } catch { return json({ error: "Invalid event payload." }, 400); }
  if (event.event !== "payment.captured") return json({ received: true });

  const entity = event.payload?.payment?.entity;
  if (!entity?.order_id || entity.amount !== 500 || entity.currency !== "INR" || entity.status !== "captured") {
    return json({ received: true, ignored: true });
  }

  const paymentRow = await env.SECURE_DB.prepare(
    "SELECT * FROM payments WHERE order_id = ?"
  ).bind(entity.order_id).first();
  if (!paymentRow || paymentRow.amount_paise !== 500) return json({ received: true, ignored: true });

  await env.SECURE_DB.prepare(
    "UPDATE payments SET status = 'captured', payment_id = ?, updated_at = datetime('now') WHERE order_id = ?"
  ).bind(entity.id, entity.order_id).run();
  await env.SECURE_DB.prepare(
    "INSERT OR IGNORE INTO entitlements (id, user_id, resource_id, payment_order_id) VALUES (?, ?, ?, ?)"
  ).bind(crypto.randomUUID(), paymentRow.user_id, paymentRow.resource_id, entity.order_id).run();

  await env.SECURE_DB.prepare(
    "INSERT INTO audit_log (id, user_id, action, resource_id, detail) VALUES (?, ?, 'webhook_purchase_confirmed', ?, ?)"
  ).bind(crypto.randomUUID(), paymentRow.user_id, paymentRow.resource_id, entity.id).run();

  return json({ received: true });
}
