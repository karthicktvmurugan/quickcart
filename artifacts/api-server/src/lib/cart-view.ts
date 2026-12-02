import type { Cart, CartLine } from "@workspace/api-zod";
import { priceCart, type PriceableLine } from "@workspace/pricing";
import type { OrderLineRecord, QuickCartStore } from "@workspace/store";

export interface PricedCart {
  view: Cart;
  /** Line snapshots ready to freeze onto an order. */
  orderLines: OrderLineRecord[];
}

/**
 * Assembles the priced view of a cart.
 *
 * Prices are read live from the product records on every call rather than
 * stored on the cart line, so a cart is always worth what its contents cost
 * today -- which is what lets the shipping threshold be assessed at the moment
 * of purchase.
 *
 * All arithmetic comes from `@workspace/pricing`; nothing here computes a
 * total or a GST figure of its own.
 */
export async function priceCartForToken(
  store: QuickCartStore,
  token: string,
  promoCode: string | null = null,
): Promise<PricedCart> {
  const [cart, products] = await Promise.all([store.getCart(token), store.listProducts()]);
  const productsById = new Map(products.map((product) => [product.id, product]));

  const lines: CartLine[] = [];
  const orderLines: OrderLineRecord[] = [];
  const priceable: PriceableLine[] = [];

  for (const line of cart.lines) {
    const product = productsById.get(line.productId);
    if (!product) {
      // A line whose product has left the catalogue prices as nothing rather
      // than breaking the whole cart.
      continue;
    }

    lines.push({
      productId: product.id,
      productName: product.name,
      unitPriceCents: product.priceCents,
      quantity: line.quantity,
      lineTotalCents: product.priceCents * line.quantity,
    });
    orderLines.push({
      productId: product.id,
      productName: product.name,
      unitPriceCents: product.priceCents,
      quantity: line.quantity,
    });
    priceable.push({ unitPriceCents: product.priceCents, quantity: line.quantity });
  }

  const pricing = priceCart(priceable, promoCode);

  const view: Cart = {
    lines,
    isEmpty: pricing.isEmpty,
    merchandiseSubtotalCents: pricing.merchandiseSubtotalCents,
    qualifyingAmountCents: pricing.qualifyingAmountCents,
    shippingChargeCents: pricing.shippingChargeCents,
    shippingWaived: pricing.shippingWaived,
    orderTotalCents: pricing.orderTotalCents,
    gstIncludedCents: pricing.gstIncludedCents,
  };

  // Promo fields are omitted rather than null when no code applies.
  if (pricing.appliedPromoCode !== null) {
    view.appliedPromoCode = pricing.appliedPromoCode;
    view.discountCents = pricing.discountCents;
  }
  if (pricing.shippingWaiverSource !== null) {
    view.shippingWaiverSource = pricing.shippingWaiverSource;
  }

  // Omitted rather than null once the cart qualifies, so the contract carries
  // "no shortfall" by absence.
  if (pricing.shortfallToFreeShippingCents !== null) {
    view.shortfallToFreeShippingCents = pricing.shortfallToFreeShippingCents;
  }

  return { view, orderLines };
}

export async function buildCartView(store: QuickCartStore, token: string): Promise<Cart> {
  return (await priceCartForToken(store, token)).view;
}
