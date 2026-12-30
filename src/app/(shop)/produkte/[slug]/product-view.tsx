import Link from "next/link";
import { describeOffer, describeProductKind, displaySetName, type CardSet, type Game, type Offer, type Product } from "@/modules/catalog";
import { MARGIN_NOTE, saleTaxScheme } from "@/modules/pricing";
import { formatEuro } from "@/shared/money";
import { PriceNote } from "@/app/(shop)/price-note";
import { ProductImage } from "@/app/(shop)/product-image";
import { NewBadge } from "@/app/(shop)/new-badge";
import { AddToCartButton } from "./add-to-cart-button";

/**
 * The product page as customers see it. Shared by the shop page and the admin preview of drafts;
 * the preview shows no cart buttons, because a hidden product cannot be bought.
 */
export function ProductView({
  product,
  game,
  cardSet,
  offers,
  preview = false,
  isNew = false,
}: {
  product: Product;
  game: Game | null;
  cardSet: CardSet | null;
  offers: Offer[];
  preview?: boolean;
  isNew?: boolean;
}) {
  return (
    <>
      {game && !preview && (
        <Link href={`/spiele/${game.id}`} className="text-sm text-foreground/60 hover:text-brand-blue">
          ← {game.name}
        </Link>
      )}
      <div className="mt-4 grid items-start gap-8 md:grid-cols-2 lg:gap-12">
        <div className="relative mx-auto w-full max-w-lg md:max-w-[max(18rem,calc((100vh-14rem)*0.75))]">
          <ProductImage imageId={product.imageId} name={product.name} className="glow aspect-[3/4] w-full rounded-2xl" />
          {isNew && <NewBadge className="absolute right-3 top-3 text-sm" />}
        </div>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">{product.name}</h1>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-base">
            <dt className="text-foreground/60">Art</dt>
            <dd>{describeProductKind(product)}</dd>
            {cardSet && (
              <>
                <dt className="text-foreground/60">Set</dt>
                <dd>
                  {displaySetName(cardSet)} ({cardSet.code})
                </dd>
              </>
            )}
            {product.kind === "single" && (
              <>
                <dt className="text-foreground/60">Nummer</dt>
                <dd>{product.collectorNumber}</dd>
                <dt className="text-foreground/60">Seltenheit</dt>
                <dd>{product.rarity}</dd>
              </>
            )}
          </dl>

          <h2 className="mt-8 border-l-4 border-brand-red pl-3 text-xl font-extrabold uppercase italic tracking-tight">Angebote</h2>
          {offers.length === 0 ? (
            <p className="mt-3 text-foreground/60">Derzeit ausverkauft.</p>
          ) : (
            <ul className="glow mt-3 divide-y divide-foreground/10 rounded-2xl">
              {offers.map((offer) => (
                <li key={offer.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-5 py-4">
                  <span className="min-w-40 flex-1 text-lg font-semibold">
                    {describeOffer(offer)}
                    <span className="block text-sm font-normal text-foreground/60">{offer.stock} auf Lager</span>
                    {saleTaxScheme(offer.taxScheme) === "margin" && (
                      <span className="block text-xs font-normal text-foreground/60">{MARGIN_NOTE}</span>
                    )}
                  </span>
                  <span className="ml-auto flex shrink-0 items-center gap-4">
                    <span className="text-3xl font-extrabold">{formatEuro(offer.priceCents)}</span>
                    {!preview && <AddToCartButton offerId={offer.id} />}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {offers.length > 0 && <PriceNote className="mt-3" />}
          {product.description && (
            <>
              <h2 className="mt-8 border-l-4 border-brand-blue pl-3 text-xl font-extrabold uppercase italic tracking-tight">Beschreibung</h2>
              <p className="mt-3 whitespace-pre-line leading-relaxed">{product.description}</p>
            </>
          )}
        </div>
      </div>
    </>
  );
}
