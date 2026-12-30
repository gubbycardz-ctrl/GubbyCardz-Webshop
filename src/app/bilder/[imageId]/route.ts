import { PRODUCT_IMAGE_ID } from "@/modules/catalog";
import { createFirebaseProductImageStore } from "@/modules/catalog/server";

// Serves product photos, so the storage bucket itself stays closed. An id is never reused,
// so browsers and the CDN may keep the image for good, which also keeps the costs down.
export async function GET(_: Request, { params }: RouteContext<"/bilder/[imageId]">) {
  const { imageId } = await params;
  const bytes = PRODUCT_IMAGE_ID.test(imageId) ? await createFirebaseProductImageStore().read(imageId) : null;
  if (!bytes) return new Response(null, { status: 404 });
  return new Response(bytes, {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
