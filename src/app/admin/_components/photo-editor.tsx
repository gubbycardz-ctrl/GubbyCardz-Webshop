"use client";

import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { MAX_PHOTO_ZOOM, defaultPhotoView, type PhotoMode, type PhotoView } from "@/modules/catalog";
import { drawPhoto, toSmallJpeg } from "./shrink-image";

const PREVIEW_WIDTH = 450;
const PREVIEW_HEIGHT = 600;
const KEY_STEP = 0.1;

/**
 * File picking for a product photo: after choosing, the admin sets the 3:4 crop and confirms.
 * `choose` goes on a file input; render `editor` anywhere.
 */
export function usePhotoEditor(onDone: (photo: Blob) => void, onError: (message: string) => void) {
  const [bitmap, setBitmap] = useState<ImageBitmap>();

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    // Cleared right away, so choosing the same file again opens the editor again.
    input.value = "";
    if (!file) return;
    try {
      setBitmap(await createImageBitmap(file));
    } catch {
      onError("This file cannot be read as an image. Use a JPEG or PNG photo.");
    }
  }

  const editor = bitmap && (
    <PhotoEditor
      bitmap={bitmap}
      onCancel={() => setBitmap(undefined)}
      onSave={async (view) => {
        setBitmap(undefined);
        try {
          onDone(await toSmallJpeg(bitmap, view));
        } catch {
          onError("The image could not be prepared.");
        }
      }}
    />
  );
  return { choose, editor };
}

function PhotoEditor({ bitmap, onSave, onCancel }: { bitmap: ImageBitmap; onSave: (view: PhotoView) => void; onCancel: () => void }) {
  const [view, setView] = useState(() => defaultPhotoView(bitmap.width, bitmap.height));
  const canvas = useRef<HTMLCanvasElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ x: number; y: number }>(null);

  useEffect(() => dialog.current?.showModal(), []);
  useEffect(() => {
    if (canvas.current) drawPhoto(canvas.current, bitmap, view);
  }, [bitmap, view]);

  const move = (x: number, y: number) =>
    setView((current) => ({ ...current, panX: limit(current.panX + x), panY: limit(current.panY + y) }));

  function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
    if (!drag.current) return;
    const size = event.currentTarget.getBoundingClientRect();
    // Dragging across the whole frame moves across the whole range (-1 to 1).
    move((2 * (event.clientX - drag.current.x)) / size.width, (2 * (event.clientY - drag.current.y)) / size.height);
    drag.current = { x: event.clientX, y: event.clientY };
  }

  function onKeyDown(event: KeyboardEvent) {
    const steps: Record<string, [number, number]> = {
      ArrowLeft: [-KEY_STEP, 0],
      ArrowRight: [KEY_STEP, 0],
      ArrowUp: [0, -KEY_STEP],
      ArrowDown: [0, KEY_STEP],
    };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    move(...step);
  }

  // A portal, so the controls are not part of a surrounding form (Enter would submit it).
  return createPortal(
    <dialog
      ref={dialog}
      onCancel={onCancel}
      aria-label="Adjust photo"
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl bg-background p-4 text-foreground backdrop:bg-black/70"
    >
      <canvas
        ref={canvas}
        width={PREVIEW_WIDTH}
        height={PREVIEW_HEIGHT}
        tabIndex={0}
        aria-label="Preview. Drag or use the arrow keys to move the photo."
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerMove={onPointerMove}
        onPointerUp={() => (drag.current = null)}
        onKeyDown={onKeyDown}
        className="mx-auto max-h-[55vh] w-auto max-w-full touch-none rounded-xl border border-foreground/15"
      />
      <fieldset className="mt-3 flex flex-wrap gap-4 text-sm">
        <legend className="sr-only">How to place the photo</legend>
        {(
          [
            ["fill", "Fill and crop"],
            ["fit", "Show whole product"],
          ] satisfies [PhotoMode, string][]
        ).map(([mode, label]) => (
          <label key={mode} className="flex items-center gap-2">
            <input type="radio" name="photoMode" checked={view.mode === mode} onChange={() => setView((current) => ({ ...current, mode }))} />
            {label}
          </label>
        ))}
      </fieldset>
      {view.mode === "fill" && (
        <label className="mt-3 flex items-center gap-3 text-sm">
          Zoom
          <input
            type="range"
            min={1}
            max={MAX_PHOTO_ZOOM}
            step={0.05}
            value={view.zoom}
            onChange={(event) => setView((current) => ({ ...current, zoom: Number(event.target.value) }))}
            className="flex-1"
          />
        </label>
      )}
      <div className="mt-4 flex justify-end gap-2 text-sm">
        <button type="button" onClick={onCancel} className="rounded-lg border border-foreground/20 px-4 py-2">
          Cancel
        </button>
        <button type="button" onClick={() => onSave(view)} className="rounded-lg bg-brand-blue px-4 py-2 font-semibold text-white">
          Save photo
        </button>
      </div>
    </dialog>,
    document.body,
  );
}

function limit(value: number) {
  return Math.min(1, Math.max(-1, value));
}
