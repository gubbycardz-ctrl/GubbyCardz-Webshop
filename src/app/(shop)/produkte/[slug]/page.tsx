import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { describeProductKind, isNewProduct, type Product } from "@/modules/catalog";
import { getAvailableOffers, getCardSet, getGame, getNewSince, getProduct } from "@/modules/catalog/server";
import { ProductView } from "./product-view";

export async function generateMetadata({ params }: PageProps<"/produkte/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  return product
    ? {
        title: product.name,
        description: `${product.name} (${describeProductKind(product)}) bei GubbyCardz kaufen.`,
        alternates: { canonical: `/produkte/${product.slug}` },
      }
    : { title: "Produkt nicht gefunden" };
}

export default function ProductPage({ params }: PageProps<"/produkte/[slug]">) {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10">
      <Suspense fallback={<p className="text-foreground/60">Produkt wird geladen …</p>}>
        <ProductDetails params={params} />
      </Suspense>
    </main>
  );
}

async function ProductDetails({ params }: Pick<PageProps<"/produkte/[slug]">, "params">) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const [game, cardSet, offers] = await Promise.all([
    product.gameId ? getGame(product.gameId) : null,
    setOf(product),
    getAvailableOffers(product.id),
  ]);

  return <ProductView isNew={isNewProduct(product, await getNewSince())} product={product} game={game} cardSet={cardSet} offers={offers} />;
}

function setOf(product: Product) {
  return product.kind !== "accessory" && product.setId ? getCardSet(product.gameId, product.setId) : null;
}
