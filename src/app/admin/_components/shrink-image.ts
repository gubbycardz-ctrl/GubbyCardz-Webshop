import { MAX_PRODUCT_IMAGE_BYTES, PHOTO_HEIGHT, PHOTO_WIDTH, framePhoto, type PhotoView } from "@/modules/catalog";

const QUALITIES = [0.85, 0.7, 0.55];
// The same soft brand colours the shop shows behind a photo, so "fit" blends in.
const BACKGROUND_STOPS = ["#d9efff", "#f3f3f3", "#ffd9da"];

/** Draws the photo into the 3:4 canvas exactly as it will be saved. */
export function drawPhoto(canvas: HTMLCanvasElement, bitmap: ImageBitmap, view: PhotoView) {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("No canvas");
  const background = context.createLinearGradient(0, 0, canvas.width, canvas.height);
  BACKGROUND_STOPS.forEach((color, index) => background.addColorStop(index / (BACKGROUND_STOPS.length - 1), color));
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  const { x, y, width, height } = framePhoto(bitmap, canvas, view);
  context.drawImage(bitmap, x, y, width, height);
}

// Redrawing also drops the photo's metadata, such as the place where it was taken.
export async function toSmallJpeg(bitmap: ImageBitmap, view: PhotoView): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = PHOTO_WIDTH;
  canvas.height = PHOTO_HEIGHT;
  drawPhoto(canvas, bitmap, view);
  for (const quality of QUALITIES) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (blob && blob.size <= MAX_PRODUCT_IMAGE_BYTES) return blob;
  }
  throw new Error("Image too large");
}
