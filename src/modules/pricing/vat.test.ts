import { describe, expect, it } from "vitest";
import { includedVatCents, saleTaxScheme } from "./vat";

describe("saleTaxScheme", () => {
  it("taxes regularly unless the offer is marked as margin goods", () => {
    expect(saleTaxScheme("margin", false)).toBe("margin");
    expect(saleTaxScheme("standard", false)).toBe("standard");
    expect(saleTaxScheme("smallBusiness", false)).toBe("standard");
    expect(saleTaxScheme(undefined, false)).toBe("standard");
  });

  it("charges no VAT as a small business", () => {
    expect(saleTaxScheme("margin", true)).toBe("smallBusiness");
  });
});

describe("includedVatCents", () => {
  const standard = { unitPriceCents: 11900, quantity: 1, taxScheme: "standard" as const };
  const margin = { unitPriceCents: 11900, quantity: 1, taxScheme: "margin" as const };

  it("takes the VAT out of goods and shipping", () => {
    expect(includedVatCents({ lines: [standard], shippingCents: 1190 })).toBe(2090);
  });

  it("splits the shipping by value and shows nothing for margin goods", () => {
    expect(includedVatCents({ lines: [standard, margin], shippingCents: 1190 })).toBe(1995);
    expect(includedVatCents({ lines: [margin], shippingCents: 1190 })).toBe(0);
  });

  it("shows nothing for orders placed as a small business", () => {
    expect(includedVatCents({ lines: [{ unitPriceCents: 500, quantity: 2 }], shippingCents: 769 })).toBe(0);
  });
});
