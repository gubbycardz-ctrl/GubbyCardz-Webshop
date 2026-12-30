import { describe, expect, it } from "vitest";
import type { Order } from "./order";
import { taxSummary } from "./tax-summary";

const line = { offerId: "o1", productId: "p1", productName: "Tin", description: "", unitPriceCents: 11900, quantity: 1 };
const order = (lines: Order["lines"]): Order => ({
  id: "id",
  status: "paid",
  createdAt: "2027-01-02T10:00:00.000Z",
  email: "kunde@example.com",
  shippingAddress: { name: "A", street: "B 1", postalCode: "30159", city: "Hannover", country: "DE" },
  lines,
  subtotalCents: 11900,
  shippingCents: 0,
  totalCents: 11900,
});

describe("taxSummary", () => {
  it("keeps the small-business note for older orders", () => {
    expect(taxSummary(order([line]))).toEqual(["Gemäß § 19 UStG wird keine Umsatzsteuer berechnet."]);
  });

  it("names the included VAT for regular goods", () => {
    expect(taxSummary(order([{ ...line, taxScheme: "standard" }]))[0]).toMatch(/^Enthaltene MwSt\. \(19 %\): 19,00/);
  });

  it("shows no VAT amount for margin goods", () => {
    const [note, ...rest] = taxSummary(order([{ ...line, taxScheme: "margin" }]));
    expect(note).toContain("§ 25a UStG");
    expect(rest).toEqual([]);
  });
});
