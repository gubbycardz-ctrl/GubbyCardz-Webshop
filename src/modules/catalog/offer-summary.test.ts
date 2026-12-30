import { describe, expect, it } from "vitest";
import type { Offer } from "./offer";
import { summarizeOffers } from "./offer-summary";

const offer = (priceCents: number, stock: number): Offer => ({
  id: `o${priceCents}`,
  productId: "p1",
  type: "sealed",
  language: "de",
  priceCents,
  stock,
});

describe("summarizeOffers", () => {
  it("takes the lowest price and adds up the stock", () => {
    expect(summarizeOffers([offer(2990, 2), offer(1990, 3)])).toEqual({ fromPriceCents: 1990, stock: 5 });
  });

  it("has no price without offers", () => {
    expect(summarizeOffers([])).toEqual({ fromPriceCents: null, stock: 0 });
  });
});
