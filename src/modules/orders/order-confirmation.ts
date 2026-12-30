import { SHIPPING_COUNTRIES } from "@/modules/shipping";
import { formatEuro } from "@/shared/money";
import { orderNumber, type Order } from "./order";
import { marginMark, taxSummary } from "./tax-summary";

export type OrderConfirmation = { subject: string; text: string; html: string };

/**
 * The mail a customer gets once the payment is confirmed. It repeats what was ordered (the order is a
 * snapshot, so this is exactly what the customer saw) and points to the withdrawal notice and terms.
 * `siteUrl` has no trailing slash.
 */
export function orderConfirmation(order: Order, siteUrl: string): OrderConfirmation {
  const number = orderNumber(order.id);
  const lines = order.lines.map((line) => ({
    title: `${line.quantity}× ${line.productName}${marginMark(line)}`,
    detail: line.description,
    price: formatEuro(line.unitPriceCents * line.quantity),
  }));
  const country = SHIPPING_COUNTRIES[order.shippingAddress.country].label;
  const address = [order.shippingAddress.name, order.shippingAddress.street, `${order.shippingAddress.postalCode} ${order.shippingAddress.city}`, country];
  const totals = [
    ["Zwischensumme", formatEuro(order.subtotalCents)],
    [`Versand nach ${country} (versichert)`, formatEuro(order.shippingCents)],
    ["Gesamtsumme", formatEuro(order.totalCents)],
  ] as const;
  const links = [
    ["Widerrufsbelehrung", `${siteUrl}/widerruf`],
    ["AGB", `${siteUrl}/agb`],
  ] as const;

  const text = [
    "Danke für deine Bestellung bei GubbyCardz!",
    "",
    `Deine Bestellnummer: ${number}`,
    "Deine Zahlung ist eingegangen. Wir packen deine Bestellung und verschicken sie versichert.",
    "",
    "Deine Bestellung:",
    ...lines.map((line) => `- ${line.title}${line.detail ? ` (${line.detail})` : ""}: ${line.price}`),
    "",
    ...totals.map(([label, value]) => `${label}: ${value}`),
    ...taxSummary(order),
    "",
    "Lieferadresse:",
    ...address,
    "",
    ...links.map(([label, url]) => `${label}: ${url}`),
  ].join("\n");

  const html = `<!doctype html><html lang="de"><body style="font-family:Arial,Helvetica,sans-serif;color:#111;line-height:1.5">
<h1 style="font-size:20px">Danke für deine Bestellung bei GubbyCardz!</h1>
<p>Deine Bestellnummer: <strong>${escapeHtml(number)}</strong><br>Deine Zahlung ist eingegangen. Wir packen deine Bestellung und verschicken sie versichert.</p>
<h2 style="font-size:16px">Deine Bestellung</h2>
<table style="border-collapse:collapse;width:100%">
${lines
  .map(
    (line) =>
      `<tr><td style="padding:4px 0">${escapeHtml(line.title)}${line.detail ? `<br><span style="color:#666;font-size:13px">${escapeHtml(line.detail)}</span>` : ""}</td><td style="padding:4px 0;text-align:right;white-space:nowrap">${escapeHtml(line.price)}</td></tr>`,
  )
  .join("\n")}
${totals.map(([label, value]) => `<tr><td style="padding:4px 0;border-top:1px solid #ddd">${escapeHtml(label)}</td><td style="padding:4px 0;border-top:1px solid #ddd;text-align:right">${escapeHtml(value)}</td></tr>`).join("\n")}
</table>
<p style="color:#666;font-size:13px">${taxSummary(order).map(escapeHtml).join("<br>")}</p>
<h2 style="font-size:16px">Lieferadresse</h2>
<p>${address.map(escapeHtml).join("<br>")}</p>
<p style="font-size:13px">${links.map(([label, url]) => `<a href="${escapeHtml(url)}">${escapeHtml(label)}</a>`).join(" · ")}</p>
</body></html>`;

  return { subject: `Deine Bestellung bei GubbyCardz (Nr. ${number})`, text, html };
}

// Names and addresses come from customers, so nothing goes into the HTML unescaped.
function escapeHtml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}
