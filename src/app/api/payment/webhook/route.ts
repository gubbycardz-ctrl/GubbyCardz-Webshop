import { revalidateTag } from "next/cache";
import { after } from "next/server";
import { CATALOG_CACHE_TAG } from "@/modules/catalog/server";
import { getMailSender } from "@/modules/mail/server";
import { applyPaymentEvent, orderConfirmation } from "@/modules/orders";
import { getOrderRepository } from "@/modules/orders/server";
import { PaymentWebhookError } from "@/modules/payment";
import { getPaymentProvider } from "@/modules/payment/server";
import { SITE_URL } from "@/shared/site-url";

// Payment events (Stripe → shop). Called by the provider, not by browsers, so the provider's
// signature check takes the place of App Check here. Only a confirmed event marks an order paid.

// Real events are a few KB; anything far bigger is not worth reading.
const MAX_PAYLOAD_BYTES = 512 * 1024;

export async function POST(request: Request) {
  const provider = getPaymentProvider();
  if (!provider) return new Response("Payment is not configured", { status: 503 });
  if (Number(request.headers.get("content-length") ?? 0) > MAX_PAYLOAD_BYTES) return new Response(null, { status: 413 });

  let event;
  try {
    event = provider.parseWebhook(await request.text(), request.headers);
  } catch (error) {
    if (error instanceof PaymentWebhookError) {
      console.warn(`Payment webhook rejected: ${error.message}`);
      return new Response("Invalid signature", { status: 400 });
    }
    throw error;
  }
  if (!event) return new Response(null, { status: 204 });

  // Errors (e.g. database unavailable) end in a 500, and the provider retries the event later.
  const outcome = await applyPaymentEvent(event, getOrderRepository(), new Date());
  // Stock of a cancelled order is back for sale.
  if (outcome === "cancelled") revalidateTag(CATALOG_CACHE_TAG, "max");
  // Only the first confirmation of an order says "paid" (repeats say "unchanged"), so the mail goes out once.
  if (outcome === "paid") after(() => sendConfirmation(event.orderId));
  if (outcome === "paid-after-cancel" || outcome === "amount-mismatch") {
    console.error(`Payment needs manual review (${outcome}): order ${event.orderId}, checkout ${event.sessionId}`);
  }
  return Response.json({ outcome });
}

// After the response, so a slow mail server never delays Stripe. A failed mail must not fail the event
// (Stripe's retry would only say "unchanged" and send nothing), so it is logged for a manual follow-up.
async function sendConfirmation(orderId: string) {
  const sender = getMailSender();
  if (!sender) return;
  try {
    const order = await getOrderRepository().getOrder(orderId);
    if (!order) return;
    await sender.send({ to: order.email, ...orderConfirmation(order, SITE_URL) });
  } catch (error) {
    console.error(`Order confirmation mail failed for order ${orderId}:`, error instanceof Error ? error.message : error);
  }
}
