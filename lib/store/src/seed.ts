import type { ProductRecord, StoreDocument } from "./types.ts";

export const DOCUMENT_VERSION = 1;

/**
 * The starting catalogue, written the first time the store runs and finds no
 * data file.
 *
 * Prices are chosen so that every figure the specs fix is reachable from real
 * products rather than from test-only fixtures:
 *
 *   A$60.00 exactly   2 x tote                          -> free shipping at the boundary
 *   A$59.99 exactly   1 x shortbread                    -> one cent short
 *   A$48.00           2 x socks + 1 x wrap              -> A$53.99 total, A$4.91 GST
 *   A$50.00           1 x coffee                        -> A$10.00 shortfall
 *   A$55.00           2 x socks + 1 x tea               -> A$60.99 total, still charged
 *   A$62.00           coffee + wrap + ginger beer       -> drops to A$58.00 without the beer
 *   A$72.00           1 x candle                        -> free shipping, A$6.55 GST
 *   A$0.45            3 x salt sachet                   -> per-line vs total GST rounding
 */
export const SEED_PRODUCTS: readonly ProductRecord[] = [
  { id: "coastal-sea-salt", name: "Coastal Sea Salt Sachet", priceCents: 15, available: true },
  { id: "ginger-beer", name: "Ginger Beer", priceCents: 400, available: true },
  { id: "beeswax-food-wrap", name: "Beeswax Food Wrap", priceCents: 800, available: true },
  { id: "eucalyptus-hand-cream", name: "Eucalyptus Hand Cream", priceCents: 1200, available: true },
  { id: "lemon-myrtle-tea", name: "Lemon Myrtle Tea", priceCents: 1500, available: true },
  { id: "merino-wool-socks", name: "Merino Wool Socks", priceCents: 2000, available: true },
  { id: "kangaroo-paw-tote", name: "Kangaroo Paw Tote Bag", priceCents: 3000, available: true },
  { id: "wattle-seed-coffee", name: "Wattle Seed Coffee", priceCents: 5000, available: true },
  { id: "macadamia-shortbread", name: "Macadamia Shortbread Tin", priceCents: 5999, available: true },
  { id: "sunburnt-country-candle", name: "Sunburnt Country Candle", priceCents: 7200, available: true },
  { id: "limited-edition-print", name: "Limited Edition Print", priceCents: 4000, available: false },
];

export function seedDocument(): StoreDocument {
  return {
    version: DOCUMENT_VERSION,
    products: SEED_PRODUCTS.map((product) => ({ ...product })),
    carts: [],
    orders: [],
    nextOrderSequence: 1,
  };
}
