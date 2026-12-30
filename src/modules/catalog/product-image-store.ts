import "server-only";
import { getProductImageBucket } from "@/shared/firebase-admin";

/** Where product photos are kept. The shop only knows this, not the storage service behind it. */
export interface ProductImageStore {
  save(imageId: string, bytes: Uint8Array): Promise<void>;
  read(imageId: string): Promise<Uint8Array<ArrayBuffer> | null>;
  delete(imageId: string): Promise<void>;
}

const NOT_FOUND = 404;

// Cloud Storage through the Admin SDK: the security rules keep denying every direct access.
export function createFirebaseProductImageStore(): ProductImageStore {
  const file = (imageId: string) => getProductImageBucket().file(`product-images/${imageId}.jpg`);
  return {
    async save(imageId, bytes) {
      await file(imageId).save(Buffer.from(bytes), { contentType: "image/jpeg", resumable: false });
    },
    async read(imageId) {
      try {
        const [content] = await file(imageId).download();
        return new Uint8Array(content);
      } catch (error) {
        if ((error as { code?: unknown }).code === NOT_FOUND) return null;
        throw error;
      }
    },
    async delete(imageId) {
      await file(imageId).delete({ ignoreNotFound: true });
    },
  };
}
