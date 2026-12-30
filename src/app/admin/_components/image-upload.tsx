"use client";

import { useState, useTransition, type ChangeEvent } from "react";
import { ProductImage } from "@/app/(shop)/product-image";
import type { FormState } from "../catalog-actions";
import { removeProductImage, uploadProductImage } from "../image-actions";
import { FormMessage } from "./form-kit";
import { toSmallJpeg } from "./shrink-image";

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
