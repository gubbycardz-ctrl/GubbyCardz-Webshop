import { describe, expect, it } from "vitest";
import { isNewProduct, newSince } from "./new-badge";
import type { Product } from "./product";

const since = newSince(new Date("2027-01-20T12:00:00.000Z"));
const tin: Product = { id: "p1", kind: "sealed", name: "Tin", slug: "tin", gameId: "pokemon" };

describe("new badge", () => {
  it("lasts 14 days", () => {
    expect(since).toBe("2027-01-06T12:00:00.000Z");
    expect(isNewProduct({ ...tin, createdAt: "2027-01-07T00:00:00.000Z" }, since)).toBe(true);
    expect(isNewProduct({ ...tin, createdAt: "2027-01-05T00:00:00.000Z" }, since)).toBe(false);
  });

  it("is never shown for products without a creation date", () => {
    expect(isNewProduct(tin, since)).toBe(false);
  });
});
