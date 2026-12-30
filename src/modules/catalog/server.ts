// Server-only entry of the catalog module: keeps firebase-admin out of client bundles.
import "server-only";

export { createFirestoreCatalogRepository } from "./firestore-catalog-repository";
export { getCatalogRepository } from "./default-repository";
export { previewCatalogImport, runCatalogImport, type ImportOutcome } from "./catalog-import";
export { getSellableOffers } from "./shop-offers";
export { SET_SYNC_SOURCES, SET_SYNC_SOURCE_IDS, previewSetSync, runSetSync, type SetSyncOutcome, type SetSyncRow, type SetSyncSourceId } from "./set-sync-run";
export { prepareStockChange, type StockItem, type StockShortage } from "./firestore-stock";
export {
  CATALOG_CACHE_TAG,
  getAccessories,
  getAvailableOffers,
  getCardSet,
  getGame,
  getGames,
  getNewestProducts,
  getProduct,
  getProductsOfGame,
  getRecommendedProducts,
  getNewSince,
} from "./cached-queries";
export { createFirebaseProductImageStore, type ProductImageStore } from "./product-image-store";
