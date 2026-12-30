import { z } from "zod";
import { slugSchema } from "./game";
import { PRODUCT_IMAGE_ID } from "./product-image";
import { toSlug } from "./slug";
import { SEALED_CATEGORIES, keysOf } from "./vocabulary";

export const MAX_DESCRIPTION_LENGTH = 2000;

// A product is *what* exists (e.g. "Charizard ex 199/165"). Price, stock,
// condition and language belong to the offers for that product.
const productBase = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  slug: slugSchema,
  // Optional because products created before this field existed have none;
  // those simply do not show up under "new".
  createdAt: z.iso.datetime().optional(),
  // A hidden product (a draft) stays in the catalog and in the admin area, but the shop neither
  // shows nor sells it. Optional and "absent = visible", so all existing products stay public.
  hidden: z.boolean().optional(),
  // The photo in storage (see product-image.ts). Optional: without one the shop shows the logo.
  imageId: z.string().regex(PRODUCT_IMAGE_ID).optional(),
  // Free text for the product page, shown as plain text (never as HTML).
  description: z.string().trim().max(MAX_DESCRIPTION_LENGTH).optional(),
});

const singleCardSchema = productBase.extend({
  kind: z.literal("single"),
  gameId: slugSchema,
  setId: z.string().min(1),
  collectorNumber: z.string().trim().min(1),
  // Free text: rarity names differ per game and change with every era.
  rarity: z.string().trim().min(1),
});

const sealedProductSchema = productBase.extend({
  kind: z.literal("sealed"),
  gameId: slugSchema,
  // Optional because some sealed products (e.g. collection boxes) span several sets.
  setId: z.string().min(1).optional(),
  // Optional only for products created before categories existed; new ones require it (admin form).
  category: z.enum(keysOf(SEALED_CATEGORIES)).optional(),
});

const accessorySchema = productBase.extend({
  kind: z.literal("accessory"),
  // Optional because most accessories (sleeves, binders) fit every game.
  gameId: slugSchema.optional(),
});

export const productSchema = z.discriminatedUnion("kind", [
  singleCardSchema,
  sealedProductSchema,
  accessorySchema,
]);

export type Product = z.infer<typeof productSchema>;
export type ProductKind = Product["kind"];

/** Whether customers may see and buy the product. Every shop read goes through this. */
export function isShopVisible(product: Product) {
  return product.hidden !== true;
}

/**
 * The product with its shop visibility switched. A visible product has no `hidden` field at all
 * (the same state as every product created before the flag existed), so it is dropped, not set to false.
 */
export function withVisibility(product: Product, visible: boolean): Product {
  if (!visible) return { ...product, hidden: true };
  const shown = { ...product };
  delete shown.hidden;
  return shown;
}

/** The product with another photo, or with none. */
export function withImage(product: Product, imageId?: string): Product {
  const changed = { ...product, imageId };
  if (!imageId) delete changed.imageId;
  return changed;
}

/** Singles get their number into the URL, because many cards share a name. */
export function productSlug({ kind, name, collectorNumber }: { kind: ProductKind; name: string; collectorNumber?: string }) {
  return toSlug(kind === "single" ? `${name} ${collectorNumber}` : name);
}
