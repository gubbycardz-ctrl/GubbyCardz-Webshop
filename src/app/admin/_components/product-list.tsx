"use client";

import Link from "next/link";
import { useState, useTransition, type ChangeEvent } from "react";
import { formatEuro } from "@/shared/money";
import { ProductImage } from "@/app/(shop)/product-image";
import { hideProducts, publishProducts } from "../catalog-actions";
import { uploadProductImage } from "../image-actions";
import { inputClass } from "./form-kit";
import { toSmallJpeg } from "./shrink-image";

export type ProductRow = {
  id: string;
  name: string;
  detail: string;
  kindLabel: string;
  hidden: boolean;
  missingCategory: boolean;
  imageId?: string;
  fromPriceCents: number | null;
  stock: number;
};

/**
 * The products of one tab: search, tick to publish or hide several, and add a photo right here
 * by tapping the small picture.
 */
export function ProductList({ products }: { products: ProductRow[] }) {
  const [search, setSearch] = useState("");
  const [withoutPhoto, setWithoutPhoto] = useState(false);
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = products.filter(
    (product) =>
      (!withoutPhoto || !product.imageId) && words.every((word) => `${product.name} ${product.detail}`.toLowerCase().includes(word)),
  );
  const missing = products.filter((product) => !product.imageId).length;

  if (products.length === 0) return <p className="mt-4 text-foreground/60">No products yet.</p>;

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name or number"
          aria-label="Search products"
          className={`${inputClass} max-w-xs`}
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={withoutPhoto} onChange={(event) => setWithoutPhoto(event.target.checked)} />
          Without photo ({missing})
        </label>
      </div>
      {/* One form around the list: tick products, then publish or hide them together. */}
      <form className="mt-3">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
          <button formAction={publishProducts} className="rounded-lg bg-brand-blue px-3 py-1.5 font-semibold text-white hover:opacity-90">
            Publish selected
          </button>
          <button formAction={hideProducts} className="rounded-lg border border-foreground/20 px-3 py-1.5 font-semibold hover:bg-foreground/5">
            Hide selected
          </button>
          <span className="text-foreground/60">Tap a picture to add or change its photo.</span>
        </div>
        {shown.length === 0 ? (
          <p className="text-foreground/60">Nothing matches.</p>
        ) : (
          <ul className="divide-y divide-foreground/10 rounded-xl border border-foreground/10">
            {shown.map((product) => (
              <li key={product.id} className="flex items-center gap-3 px-3 sm:px-4">
                <input type="checkbox" name="id" value={product.id} aria-label={`Select ${product.name}`} />
                <PhotoButton product={product} />
                <Link href={`/admin/produkte/${product.id}`} className="flex min-w-0 flex-1 flex-wrap justify-between gap-x-4 py-3 hover:bg-foreground/5">
                  <span>
                    {product.name}
                    {product.detail && <span className="text-foreground/60"> · {product.detail}</span>}
                    {product.hidden && <span className="ml-2 rounded-full bg-foreground/10 px-2 py-0.5 text-xs">Hidden</span>}
                    <span className="block text-sm text-foreground/60">
                      {product.fromPriceCents === null ? "No offer" : `${formatEuro(product.fromPriceCents)} · ${product.stock} in stock`}
                    </span>
                  </span>
                  <span className="text-sm text-foreground/60">
                    {product.kindLabel}
                    {product.missingCategory && <span className="text-brand-red"> · Category missing</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </form>
    </div>
  );
}

function PhotoButton({ product }: { product: ProductRow }) {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function upload(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    startTransition(async () => {
      try {
        const data = new FormData();
        data.set("image", await toSmallJpeg(file), "product.jpg");
        setError((await uploadProductImage(product.id, data)).error);
      } catch {
        setError("This file cannot be read as an image.");
      }
      input.value = "";
    });
  }

  return (
    <span className="flex shrink-0 flex-col items-center py-2">
      <label className="relative cursor-pointer rounded-lg focus-within:outline-2 focus-within:outline-brand-blue">
        <ProductImage imageId={product.imageId} name="" className="size-14 rounded-lg border border-foreground/15" />
        <span className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full bg-brand-blue text-sm leading-none text-white">
          {pending ? "…" : "+"}
        </span>
        <input type="file" accept="image/*" onChange={upload} disabled={pending} className="sr-only" aria-label={`Photo of ${product.name}`} />
      </label>
      {error && (
        <span role="alert" className="max-w-24 pt-1 text-center text-xs text-brand-red">
          {error}
        </span>
      )}
    </span>
  );
}
