import type { TaxScheme } from "./tax-schemes";

// The one switch for the shop's VAT status. `true` brings back the small-business
// behaviour (§ 19 UStG: no VAT) everywhere a customer sees a price.
export const SMALL_BUSINESS: boolean = false;
export const VAT_RATE_PERCENT = 19;

/**
 * How a sale is taxed. Only offers marked as margin goods use § 25a; everything else – including
 * offers still marked "small business" or not marked at all – is taxed regularly, which is always allowed.
 */
export function saleTaxScheme(offerScheme: TaxScheme | undefined, smallBusiness = SMALL_BUSINESS): TaxScheme {
  if (smallBusiness) return "smallBusiness";
  return offerScheme === "margin" ? "margin" : "standard";
}

type TaxedSale = {
  lines: readonly { unitPriceCents: number; quantity: number; taxScheme?: TaxScheme }[];
  shippingCents: number;
};

/**
 * The VAT shown to the customer: contained in the regularly taxed goods and their share of the
 * shipping (split by value of goods). Margin goods (§ 25a) must not show any VAT, and lines without
 * a scheme come from orders placed as a small business.
 */
export function includedVatCents({ lines, shippingCents }: TaxedSale): number {
  let goods = 0;
  let taxedGoods = 0;
  for (const line of lines) {
    const amount = line.unitPriceCents * line.quantity;
    goods += amount;
    if (line.taxScheme === "standard") taxedGoods += amount;
  }
  if (taxedGoods === 0) return 0;
  const taxedGross = taxedGoods + (shippingCents * taxedGoods) / goods;
  return Math.round((taxedGross * VAT_RATE_PERCENT) / (100 + VAT_RATE_PERCENT));
}
