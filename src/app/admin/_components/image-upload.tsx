"use client";

import { useState, useTransition, type ChangeEvent } from "react";
import { MAX_PRODUCT_IMAGE_BYTES } from "@/modules/catalog";
import { ProductImage } from "@/app/(shop)/product-image";
import type { FormState } from "../catalog-actions";
import { removeProductImage, uploadProductImage } from "../image-actions";
import { FormMessage } from "./form-kit";

const MAX_EDGE_PIXELS = 1600;
const QUALITIES = [0.85, 0.7, 0.55];

/** Pick a photo (or take one on the phone): it is shrunk here and uploaded right away. */
export function ImageUpload({ productId, imageId, name }: { productId: string; imageId?: string; name: string }) {
  const [state, setState] = useState<FormState>({});
  const [pending, startTransition] = useTransition();

  function upload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    startTransition(async () => {
      try {
        const data = new FormData();
        data.set("image", await toSmallJpeg(file), "product.jpg");
        setState(await uploadProductImage(productId, data));
      } catch {
        setState({ error: "This file cannot be read as an image. Use a JPEG or PNG photo." });
      }
      input.value = "";
    });
  }

  return (
    <div className="flex flex-wrap items-start gap-4">
      <ProductImage imageId={imageId} name={name} className="size-40 rounded-xl border border-foreground/10" />
      <div className="flex flex-col items-start gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-foreground/70">{imageId ? "Replace the photo" : "Add a photo"}</span>
          <input type="file" accept="image/*" onChange={upload} disabled={pending} />
        </label>
        {imageId && (
          <button
            type="button"
            disabled={pending}
            onClick={() => startTransition(async () => setState(await removeProductImage(productId)))}
            className="rounded-lg border border-foreground/20 px-3 py-1.5 hover:bg-foreground/5 disabled:opacity-50"
          >
            Remove photo
          </button>
        )}
        {pending ? <p>Working …</p> : <FormMessage state={state} />}
      </div>
    </div>
  );
}

// Redrawing also drops the photo's metadata, such as the place where it was taken.
async function toSmallJpeg(file: File): Promise<Blob> {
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
