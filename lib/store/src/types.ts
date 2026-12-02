/** Amounts are always an integer number of cents. See `@workspace/pricing`. */
export type Cents = number;

export interface ProductRecord {
  id: string;
  name: string;
  /** GST-inclusive price. */
  priceCents: Cents;
  available: boolean;
}

export interface CartLineRecord {
  productId: string;
  /** Whole number of units, one or more. */
  quantity: number;
}

export interface CartRecord {
  token: string;
  lines: CartLineRecord[];
}

export interface OrderContact {
  name: string;
  email: string;
  deliveryAddress: string;
}

/**
 * The pricing figures frozen against a placed order.
 *
 * Deliberately narrower than `CartPricing` from `@workspace/pricing`: a placed
 * order has no shortfall and cannot be empty, and these values are a stored
 * record rather than a live calculation. They are never recomputed on read, so
 * a later change to the GST rate or the rounding rule cannot alter a receipt.
 */
export interface OrderPricingSnapshot {
  merchandiseSubtotalCents: Cents;
  qualifyingAmountCents: Cents;
  shippingChargeCents: Cents;
  shippingWaived: boolean;
  orderTotalCents: Cents;
  gstIncludedCents: Cents;
  /**
   * Promo fields are optional: orders placed before promo codes existed have
   * none of them, and read as no code, a zero discount and no recorded source.
   */
  promoCode?: string;
  discountCents?: Cents;
  shippingWaiverSource?: "threshold" | "promo";
}

export interface OrderLineRecord {
  productId: string;
  /** Captured at purchase, so a later rename does not rewrite the receipt. */
  productName: string;
  /** Captured at purchase, so a later price change does not rewrite the receipt. */
  unitPriceCents: Cents;
  quantity: number;
}

export interface OrderRecord {
  /** Human-readable reference shown on the confirmation, e.g. "QC-00001". */
  reference: string;
  placedAt: string;
  contact: OrderContact;
  lines: OrderLineRecord[];
  pricing: OrderPricingSnapshot;
}

/** The whole persisted document. Rewritten in full on every mutation. */
export interface StoreDocument {
  version: number;
  products: ProductRecord[];
  carts: CartRecord[];
  orders: OrderRecord[];
  nextOrderSequence: number;
}
