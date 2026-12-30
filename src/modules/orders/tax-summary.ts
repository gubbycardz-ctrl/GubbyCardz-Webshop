import { MARGIN_NOTE, SMALL_BUSINESS_NOTE, VAT_RATE_PERCENT, includedVatCents } from "@/modules/pricing";
import { formatEuro } from "@/shared/money";
import type { Order } from "./order";

/** The VAT sentences under an order's totals, taken from the order's own snapshot. */
export function taxSummary(order: Order): string[] {
  // Orders placed as a small business carry no scheme (or say so).
  if (order.lines.every((line) => !line.taxScheme || line.taxScheme === "smallBusiness")) return [SMALL_BUSINESS_NOTE];
  const vat = includedVatCents(order);
  const hasMargin = order.lines.some((line) => line.taxScheme === "margin");
  return [
    ...(vat > 0 ? [`Enthaltene MwSt. (${VAT_RATE_PERCENT} %): ${formatEuro(vat)}`] : []),
    ...(hasMargin ? [`Mit * markierte Artikel: ${MARGIN_NOTE}`] : []),
  ];
}

export function marginMark(line: Order["lines"][number]) {
  return line.taxScheme === "margin" ? " *" : "";
}
