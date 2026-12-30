import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/modules/auth/server";
import { MAX_PAGE_SIZE, describeProductKindAdmin, summarizeOffers, type Product } from "@/modules/catalog";
import { getCatalogRepository } from "@/modules/catalog/server";
import { mapWithLimit } from "@/shared/concurrency";
import { ProductForm } from "../_components/product-form";
import { ProductList, type ProductRow } from "../_components/product-list";

export const metadata: Metadata = { title: "Produkte" };

// Accessories can exist without a game, so they get their own filter.
const ACCESSORIES_FILTER = "zubehoer";
const PARALLEL_READS = 10;

export default function AdminProductsPage({ searchParams }: PageProps<"/admin/produkte">) {
  return (
    <Suspense fallback={<p className="text-foreground/60">Loading …</p>}>
      <Products searchParams={searchParams} />
    </Suspense>
  );
}

async function Products({ searchParams }: Pick<PageProps<"/admin/produkte">, "searchParams">) {
  await requireAdmin();
  const repository = getCatalogRepository();
  const games = await repository.listGames();
  const { filter } = await searchParams;
  const selected = typeof filter === "string" ? filter : (games[0]?.id ?? ACCESSORIES_FILTER);

  const [products, sets] = await Promise.all([
    selected === ACCESSORIES_FILTER
      ? repository.listProducts({ kind: "accessory", limit: MAX_PAGE_SIZE, includeHidden: true })
      : repository.listProducts({ gameId: selected, limit: MAX_PAGE_SIZE, includeHidden: true }),
    Promise.all(games.map((game) => repository.listCardSets(game.id))).then((lists) => lists.flat()),
  ]);

  const rows: ProductRow[] = await mapWithLimit(products, PARALLEL_READS, async (product) =>
    toRow(product, summarizeOffers(await repository.listOffers(product.id))),
  );

  const tabs = [...games.map((game) => ({ id: game.id, name: game.name })), { id: ACCESSORIES_FILTER, name: "Accessories" }];

  return (
    <div className="flex flex-col gap-10">
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold">Products</h1>
          <a href="#new-product" className="rounded-lg bg-brand-red px-4 py-2 text-sm font-semibold text-white hover:opacity-90">
            New product
          </a>
        </div>
        <nav className="mt-4 flex flex-wrap gap-2 text-sm">
          {tabs.map((tab) => (
            <Link
              key={tab.id}
              href={`/admin/produkte?filter=${tab.id}`}
              className={`rounded-full border px-3 py-1 ${tab.id === selected ? "border-brand-blue text-brand-blue" : "border-foreground/20 hover:bg-foreground/5"}`}
            >
              {tab.name}
            </Link>
          ))}
        </nav>
        <ProductList key={selected} products={rows} />
      </section>

      <section id="new-product">
        <h2 className="text-xl font-semibold">New product</h2>
        <div className="mt-3">
          {games.length === 0 ? (
            <p className="text-foreground/60">
              Please add a TCG first under <Link href="/admin" className="text-brand-blue hover:underline">TCGs & Sets</Link>, or load them in <Link href="/admin/tcg-katalog" className="text-brand-blue hover:underline">TCG Catalog</Link>.
            </p>
          ) : (
            <ProductForm games={games} sets={sets} defaultGameId={selected === ACCESSORIES_FILTER ? undefined : selected} />
          )}
        </div>
      </section>
    </div>
  );
}

function toRow(product: Product, offers: Pick<ProductRow, "fromPriceCents" | "stock">): ProductRow {
  return {
    ...offers,
    id: product.id,
    name: product.name,
    detail: product.kind === "single" ? product.collectorNumber : "",
    kindLabel: describeProductKindAdmin(product),
    hidden: product.hidden === true,
    missingCategory: product.kind === "sealed" && !product.category,
    imageId: product.imageId,
  };
}
