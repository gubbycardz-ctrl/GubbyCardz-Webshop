import type { Offer } from "./offer";

/** What a list of products shows about their offers: the lowest price and all units together. */
export function summarizeOffers(offers: readonly Offer[]) {
  return {
    fromPriceCents: offers.length > 0 ? Math.min(...offers.map((offer) => offer.priceCents)) : null,
    stock: offers.reduce((sum, offer) => sum + offer.stock, 0),
  };
}
