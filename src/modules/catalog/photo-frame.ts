// Where a photo lands inside the upright 3:4 frame that every product photo gets.
export const PHOTO_WIDTH = 1200;
export const PHOTO_HEIGHT = 1600;
export const MAX_PHOTO_ZOOM = 3;

/** "fill" crops to the frame; "fit" shows the whole photo on the brand background (wide boxes). */
export type PhotoMode = "fill" | "fit";

export type PhotoView = { mode: PhotoMode; zoom: number; panX: number; panY: number };

/** Wide photos would lose their sides when cropped, so they start as "fit". */
export function defaultPhotoView(width: number, height: number): PhotoView {
  return { mode: width / height > 0.9 ? "fit" : "fill", zoom: 1, panX: 0, panY: 0 };
}

/**
 * The rectangle to draw the photo into. `panX`/`panY` run from -1 to 1 across the part that sticks out,
 * so the frame can never be dragged past the photo's edge.
 */
export function framePhoto(image: { width: number; height: number }, frame: { width: number; height: number }, view: PhotoView) {
  const scales = [frame.width / image.width, frame.height / image.height];
  const scale = view.mode === "fill" ? Math.max(...scales) * clamp(view.zoom, 1, MAX_PHOTO_ZOOM) : Math.min(...scales);
  const width = image.width * scale;
  const height = image.height * scale;
  const overflowX = Math.max(0, width - frame.width);
  const overflowY = Math.max(0, height - frame.height);
  return {
    x: (frame.width - width) / 2 + (clamp(view.panX, -1, 1) * overflowX) / 2,
    y: (frame.height - height) / 2 + (clamp(view.panY, -1, 1) * overflowY) / 2,
    width,
    height,
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}
