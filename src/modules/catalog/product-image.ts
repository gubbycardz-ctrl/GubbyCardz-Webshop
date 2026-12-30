// Product photos. The browser shrinks them before the upload, so the server only takes small JPEGs
// (below the 1 MB limit of Server Actions) and never has to process images itself.
export const MAX_PRODUCT_IMAGE_BYTES = 900 * 1024;

/** Every upload gets a new id, so an image address never changes its content and can be cached for good. */
export const PRODUCT_IMAGE_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function productImageUrl(imageId: string) {
  return `/bilder/${imageId}`;
}

/** Why the bytes are no acceptable product image, or null when they are. */
export function productImageError(bytes: Uint8Array): string | null {
  // A JPEG starts with these three bytes, whatever the file is called.
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return "Image: only JPEG files are stored";
  if (bytes.length > MAX_PRODUCT_IMAGE_BYTES) return "Image: the file is too large";
  return null;
}
