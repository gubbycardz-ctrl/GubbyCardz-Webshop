import type { Product } from "./product";

const NEW_FOR_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Products created after this moment carry the "NEU" badge. */
export function newSince(now: Date): string {
  return new Date(now.getTime() - NEW_FOR_DAYS * DAY_MS).toISOString();
}

export function isNewProduct(product: Product, since: string) {
  return product.createdAt !== undefined && product.createdAt > since;
}
