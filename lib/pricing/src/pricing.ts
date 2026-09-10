import { assertCents, type Cents } from "./money.ts";

/**
 * QuickCart's shipping and tax policy, in one place.
 *
 * These are constants rather than configuration because the threshold is a
 * permanent policy: it has no start or end date, needs no code to activate,
 * and is not stacked against other offers. A configuration table would imply
 * scheduling semantics the product does not have.
 */

/** Qualifying amount at or above which standard shipping is waived. */
export const FREE_SHIPPING_THRESHOLD_CENTS: Cents = 6000;

/** Standard delivery fee, inclusive of GST. */
export const STANDARD_SHIPPING_FEE_CENTS: Cents = 599;

/**
 * Prices are GST-inclusive at 10%, so an amount is 1.1 times its pre-tax base
 * and the tax component is the amount divided by eleven -- NOT ten per cent of
 * it, which overstates GST by about a tenth of itself.
 */
export const GST_DIVISOR = 11;

/** A cart line reduced to what pricing needs to know about it. */
export interface PriceableLine {
  /** GST-inclusive unit price, in cents. */
  readonly unitPriceCents: Cents;
  /** Whole number of units, one or more. */
  readonly quantity: number;
}

/** The complete priced view of a cart. */
export interface CartPricing {
  /** Sum of unit price times quantity across all lines, GST-inclusive. */
  readonly merchandiseSubtotalCents: Cents;
  /** Amount assessed against the free-shipping threshold. Excludes shipping. */
  readonly qualifyingAmountCents: Cents;
  /** Shipping applied to this cart: zero when waived. */
  readonly shippingChargeCents: Cents;
  /** True when the threshold waived the standard fee. */
  readonly shippingWaived: boolean;
  /** Merchandise subtotal plus shipping. No tax is added on top. */
  readonly orderTotalCents: Cents;
  /** GST already contained within the order total. */
  readonly gstIncludedCents: Cents;
  /** Further merchandise needed to qualify, or null once qualifying. */
  readonly shortfallToFreeShippingCents: Cents | null;
  /** True when the cart holds no lines. */
  readonly isEmpty: boolean;
}

/**
 * Sums the cart lines. Because product prices are GST-inclusive, the
 * merchandise subtotal is GST-inclusive too. Never includes shipping.
 */
export function merchandiseSubtotal(lines: readonly PriceableLine[]): Cents {
  let subtotal = 0;
  for (const line of lines) {
    assertCents(line.unitPriceCents, "unit price");
    if (!Number.isSafeInteger(line.quantity) || line.quantity < 1) {
      throw new RangeError(`quantity must be a whole number of one or more, received ${line.quantity}`);
    }
    subtotal += line.unitPriceCents * line.quantity;
  }
  return subtotal;
}

/**
 * The shipping charge for a non-empty cart with the given qualifying amount.
 * An empty cart is not an order and is handled by `priceCart`.
 */
export function shippingCharge(qualifyingAmountCents: Cents): Cents {
  assertCents(qualifyingAmountCents, "qualifying amount");
  return qualifyingAmountCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : STANDARD_SHIPPING_FEE_CENTS;
}

/**
 * Further merchandise needed to earn free shipping, or null when the cart
 * already qualifies. Measured on merchandise only -- shipping never helps a
 * cart qualify, so the shopper's shortfall is plain subtraction against the
 * prices they can see on screen.
 */
export function shortfall(qualifyingAmountCents: Cents): Cents | null {
  assertCents(qualifyingAmountCents, "qualifying amount");
  if (qualifyingAmountCents >= FREE_SHIPPING_THRESHOLD_CENTS) {
    return null;
  }
  return FREE_SHIPPING_THRESHOLD_CENTS - qualifyingAmountCents;
}

/**
 * The GST contained within a GST-inclusive amount, rounded half up to the cent.
 *
 * Calculated once on the order total, never per line and summed: three lines
 * of 15c each round to 1c apiece for 3c, where the same cart priced on its
 * total gives 4c. One function producing one figure from one input keeps the
 * answer the specs fix.
 *
 * `Math.round` is round-half-up for positive values. The exact tie is in any
 * case unreachable: total / 11 lands on x.5 only if 2 * total were odd, which
 * it never is, so every result sits at least 1/22 of a cent from a rounding
 * boundary and float noise cannot flip it.
 */
export function gstIncludedInTotal(totalCents: Cents): Cents {
  assertCents(totalCents, "order total");
  return Math.round(totalCents / GST_DIVISOR);
}

/**
 * Prices a whole cart. This is the single entry point the API and the cart
 * screen both use, so the figure a shopper is nudged with and the figure they
 * are charged cannot drift apart.
 *
 * An empty cart reports zeroes throughout: it carries no shipping charge, so
 * an empty cart never reports an A$5.99 total waiting to be rendered by
 * mistake.
 */
export function priceCart(lines: readonly PriceableLine[]): CartPricing {
  const merchandiseSubtotalCents = merchandiseSubtotal(lines);

  if (lines.length === 0) {
    return {
      merchandiseSubtotalCents: 0,
      qualifyingAmountCents: 0,
      shippingChargeCents: 0,
      shippingWaived: false,
      orderTotalCents: 0,
      gstIncludedCents: 0,
      shortfallToFreeShippingCents: null,
      isEmpty: true,
    };
  }

  const qualifyingAmountCents = merchandiseSubtotalCents;
  const shippingChargeCents = shippingCharge(qualifyingAmountCents);
  const orderTotalCents = merchandiseSubtotalCents + shippingChargeCents;

  return {
    merchandiseSubtotalCents,
    qualifyingAmountCents,
    shippingChargeCents,
    shippingWaived: shippingChargeCents === 0,
    orderTotalCents,
    gstIncludedCents: gstIncludedInTotal(orderTotalCents),
    shortfallToFreeShippingCents: shortfall(qualifyingAmountCents),
    isEmpty: false,
  };
}
