import { describe, expect, it } from "vitest";
import { defaultPhotoView, framePhoto } from "./photo-frame";

const frame = { width: 300, height: 400 };
const wide = { width: 800, height: 400 };

describe("defaultPhotoView", () => {
  it("crops upright photos and keeps wide ones whole", () => {
    expect(defaultPhotoView(900, 1600).mode).toBe("fill");
    expect(defaultPhotoView(1600, 900).mode).toBe("fit");
    expect(defaultPhotoView(1000, 1000).mode).toBe("fit");
  });
});

describe("framePhoto", () => {
  it("fills the frame and centres what sticks out", () => {
    expect(framePhoto(wide, frame, { mode: "fill", zoom: 1, panX: 0, panY: 0 })).toEqual({ x: -250, y: 0, width: 800, height: 400 });
  });

  it("never drags the frame past the photo's edge", () => {
    const view = { mode: "fill", zoom: 1, panY: 9 } as const;
    expect(framePhoto(wide, frame, { ...view, panX: 9 }).x).toBe(0);
    expect(framePhoto(wide, frame, { ...view, panX: -9 }).x).toBe(-500);
    expect(framePhoto(wide, frame, { ...view, panX: 0 }).y).toBe(0);
  });

  it("shows the whole photo when fitting, whatever zoom and position say", () => {
    expect(framePhoto(wide, frame, { mode: "fit", zoom: 3, panX: 1, panY: 1 })).toEqual({ x: 0, y: 125, width: 300, height: 150 });
  });
});
