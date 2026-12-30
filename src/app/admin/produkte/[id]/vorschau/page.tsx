import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "@/modules/auth/server";
import { isNewProduct } from "@/modules/catalog";
import { getCatalogRepository, getNewSince } from "@/modules/catalog/server";
import { ProductView } from "@/app/(shop)/produkte/[slug]/product-view";

export const metadata: Metadata = { title: "Preview" };

export default function ProductPreviewPage({ params }: PageProps<"/admin/produkte/[id]/vorschau">) {
  return (
    <Suspense fallback={<p className="text-foreground/60">Loading …</p>}>
      <Preview params={params} />
    </Suspense>
  );
}

// Shows a product (also a hidden draft) the way customers will see it. Read without cache, so edits show at once.
async function Preview({ params }: Pick<PageProps<"/admin/produkte/[id]/vorschau">, "params">) {
  await requireAdmin();
  const { id } = await params;
  const repository = getCatalogRepository();
  const product = await repository.getProductById(id);
  if (!product) notFound();

  const [game, cardSet, offers] = await Promise.all([
    product.gameId ? repository.listGames().then((games) => games.find((candidate) => candidate.id === product.gameId) ?? null) : null,
    product.kind !== "accessory" && product.setId ? repository.getCardSet(product.setId) : null,
    repository.listOffers(product.id),
  ]);

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl border border-brand-blue/30 bg-brand-blue/5 px-4 py-3 text-sm">
        <strong>Preview</strong> – this is how customers see the product.{" "}
        {product.hidden ? "It is hidden (draft): customers cannot see or buy it yet." : "It is published."}{" "}
        <Link href={`/admin/produkte/${product.id}`} className="text-brand-blue hover:underline">
          ← Back to the product
        </Link>
      </div>
      <ProductView product={product} game={game} cardSet={cardSet} offers={offers.filter((offer) => offer.stock > 0)} preview isNew={isNewProduct(product, await getNewSince())} />
    </div>
  );
}
