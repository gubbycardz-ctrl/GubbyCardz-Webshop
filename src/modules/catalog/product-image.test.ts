import { describe, expect, it } from "vitest";
import { MAX_PRODUCT_IMAGE_BYTES, PRODUCT_IMAGE_ID, productImageError, productImageUrl } from "./product-image";

const jpeg = (length: number) => {
  const bytes = new Uint8Array(length);
  bytes.set([0xff, 0xd8, 0xff]);
  return bytes;
};

describe("productImageError", () => {
  it("accepts a small JPEG", () => {
    expect(productImageError(jpeg(100))).toBeNull();
  });

  it("rejects anything else, whatever the file is called", () => {
    expect(productImageError(new TextEncoder().encode("<svg onload=alert(1)>"))).toMatch("JPEG");
    expect(productImageError(new Uint8Array())).toMatch("JPEG");
  });

  it("rejects files above the limit", () => {
    expect(productImageError(jpeg(MAX_PRODUCT_IMAGE_BYTES + 1))).toMatch("too large");
  });
});

describe("product image address", () => {
  it("is built from a generated id only", () => {
    const id = crypto.randomUUID();
    expect(PRODUCT_IMAGE_ID.test(id)).toBe(true);
    expect(PRODUCT_IMAGE_ID.test("../secret")).toBe(false);
    expect(productImageUrl(id)).toBe(`/bilder/${id}`);
  });
});
