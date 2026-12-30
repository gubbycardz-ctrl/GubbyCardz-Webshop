import { describe, expect, it } from "vitest";
import { createFirebaseProductImageStore } from "./product-image-store";


describe("firebase product image store", () => {
  const store = createFirebaseProductImageStore();
  const bytes = new Uint8Array([0xff, 0xd8, 0xff, 1, 2, 3]);

  it("stores, returns and deletes an image", async () => {
    const id = crypto.randomUUID();
    await store.save(id, bytes);
    expect(await store.read(id)).toEqual(bytes);
    await store.delete(id);
    expect(await store.read(id)).toBeNull();
  });

  it("returns nothing for an unknown image and ignores deleting it", async () => {
    const id = crypto.randomUUID();
    expect(await store.read(id)).toBeNull();
    await expect(store.delete(id)).resolves.toBeUndefined();
  });
});
