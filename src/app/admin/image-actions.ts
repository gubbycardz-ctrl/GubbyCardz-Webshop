"use server";

import { refresh, updateTag } from "next/cache";
import { productImageError, withImage } from "@/modules/catalog";
import { CATALOG_CACHE_TAG, createFirebaseProductImageStore, getCatalogRepository } from "@/modules/catalog/server";
import { requireAdmin } from "@/modules/auth/server";
import type { FormState } from "./catalog-actions";

export async function uploadProductImage(productId: string, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const file = formData.get("image");
  if (!(file instanceof File)) return { error: "Image: choose a file" };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const problem = productImageError(bytes);
  if (problem) return { error: problem };
  return replaceImage(productId, crypto.randomUUID(), bytes);
}

export async function removeProductImage(productId: string): Promise<FormState> {
  await requireAdmin();
  return replaceImage(productId);
}

// Stores the new photo first and removes the old one last, so a failure never leaves a broken image.
async function replaceImage(productId: string, imageId?: string, bytes?: Uint8Array): Promise<FormState> {
  if (typeof productId !== "string" || !productId || productId.length > 128) return { error: "Product not found." };
  const repository = getCatalogRepository();
  const product = await repository.getProductById(productId);
  if (!product) return { error: "Product not found." };
  const images = createFirebaseProductImageStore();
  try {
    if (imageId && bytes) await images.save(imageId, bytes);
    await repository.saveProduct(withImage(product, imageId));
  } catch (error) {
    console.error(`Product image not saved for ${productId}:`, error instanceof Error ? error.message : error);
    return { error: "The image could not be saved. Is Firebase Storage switched on?" };
  }
  // A leftover file costs next to nothing, so failing to delete it must not fail the change.
  if (product.imageId) await images.delete(product.imageId).catch((error) => console.warn("Old product image not deleted:", error));
  updateTag(CATALOG_CACHE_TAG);
  refresh();
  return { success: imageId ? "Image saved." : "Image removed." };
}
