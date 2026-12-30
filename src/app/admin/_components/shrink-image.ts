import { MAX_PRODUCT_IMAGE_BYTES } from "@/modules/catalog";

const MAX_EDGE_PIXELS = 1600;
const QUALITIES = [0.85, 0.7, 0.55];

// Redrawing also drops the photo's metadata, such as the place where it was taken.
export async function toSmallJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE_PIXELS / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  // JPEG has no transparency; without this, transparent areas would turn black.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  for (const quality of QUALITIES) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (blob && blob.size <= MAX_PRODUCT_IMAGE_BYTES) return blob;
  }
  throw new Error("Image too large");
}
