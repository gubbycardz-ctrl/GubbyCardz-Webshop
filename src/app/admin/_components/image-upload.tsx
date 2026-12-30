"use client";

import { useState, useTransition } from "react";
import { ProductImage } from "@/app/(shop)/product-image";
import type { FormState } from "../catalog-actions";
import { removeProductImage, uploadProductImage } from "../image-actions";
import { FormMessage } from "./form-kit";
import { usePhotoEditor } from "./photo-editor";

/** Pick a photo (or take one on the phone), set the crop, and it is uploaded. */
export function ImageUpload({ productId, imageId, name }: { productId: string; imageId?: string; name: string }) {
  const [state, setState] = useState<FormState>({});
  const [pending, startTransition] = useTransition();

  const { choose, editor } = usePhotoEditor(upload, (error) => setState({ error }));

  function upload(photo: Blob) {
    startTransition(async () => {
      const data = new FormData();
      data.set("image", photo, "product.jpg");
      setState(await uploadProductImage(productId, data));
    });
  }

  return (
    <div className="flex flex-wrap items-start gap-4">
      <ProductImage imageId={imageId} name={name} className="aspect-[3/4] w-40 rounded-xl border border-foreground/10" />
      <div className="flex flex-col items-start gap-3 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-foreground/70">{imageId ? "Replace the photo" : "Add a photo"}</span>
          <input type="file" accept="image/*" onChange={choose} disabled={pending} />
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
      {editor}
    </div>
  );
}
