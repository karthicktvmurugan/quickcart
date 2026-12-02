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
  /** True when the standard fee was waived, by the threshold or by a promo code. */
  readonly shippingWaived: boolean;
  /** What waived the standard fee: the threshold, a promo code, or null when the fee applies. */
  readonly shippingWaiverSource: "threshold" | "promo" | null;
  /** Discount taken off the merchandise subtotal by the applied promo code. Zero when none applies. */
  readonly discountCents: Cents;
  /** The recognised promo code applied to this pricing, or null when none applies. */
  readonly appliedPromoCode: string | null;
  /** Merchandise subtotal, less any discount, plus shipping. No tax is added on top. */
  readonly orderTotalCents: Cents;
  /** GST already contained within the order total. */
  readonly gstIncludedCents: Cents;
  /** Further merchandise needed to qualify, or null once qualifying. */
  readonly shortfallToFreeShippingCents: Cents | null;
  /** True when the cart holds no lines. */
  readonly isEmpty: boolean;
}

/** Percentage taken off the merchandise subtotal by the SAVE5 promo code. */
export const SAVE5_PERCENT = 5;

/**
 * Normalises a shopper-entered promo code for matching: surrounding spaces are
 * ignored and letter case does not matter.
 */
export function normalisePromoCode(code: string): string {
  return code.trim().toUpperCase();
}

/**
 * The discount a recognised promo code takes off a merchandise subtotal, or
 * zero when the code grants none. Only SAVE5 gives a monetary discount here;
 * FREESHIP is a shipping rule and is added separately.
 *
 * SAVE5 is 5% of the undiscounted subtotal, rounded half up to the cent, using
 * whole-cent arithmetic.
 */
export function promoDiscountCents(code: string | null, merchandiseSubtotalCents: Cents): Cents {
  if (code !== "SAVE5") {
    return 0;
  }
  assertCents(merchandiseSubtotalCents, "merchandise subtotal");
  return Math.floor((merchandiseSubtotalCents * SAVE5_PERCENT + 50) / 100);
}

/** Why a promo code cannot be applied to a cart, as a stable reason. */
export type PromoRejection = "unrecognised" | "shipping_already_free";

/**
 * Decides whether a code can be applied on entry, or returns why it cannot.
 * Null means the code is accepted.
 *
 * FREESHIP is refused on a cart already at or above the threshold, where
 * shipping is free anyway. Applying it to a cart below the threshold, and
 * keeping it when the cart later qualifies, are both allowed.
 */
export function promoRejection(code: string, merchandiseSubtotalCents: Cents): PromoRejection | null {
  const normalised = normalisePromoCode(code);
  if (normalised !== "SAVE5" && normalised !== "FREESHIP") {
    return "unrecognised";
  }
  if (normalised === "FREESHIP" && merchandiseSubtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS) {
    return "shipping_already_free";
  }
  return null;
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
 * The GST contained within a GST-inclusive amount, rounded up to the cent.
 *
 * Calculated once on the order total, never per line and summed: three lines
 * of 15c each would round to 1c apiece for 3c, where the same cart priced on
 * its total gives 4c. One function producing one figure from one input keeps
 * the answer the specs fix.
 *
 * Rounds up using whole-cent arithmetic: for a non-negative integer n,
 * ceil(n / 11) equals floor((n + 10) / 11), which avoids a float division
 * deciding the rounding direction.
 */
export function gstIncludedInTotal(totalCents: Cents): Cents {
  assertCents(totalCents, "order total");
  return Math.floor((totalCents + GST_DIVISOR - 1) / GST_DIVISOR);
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
export function priceCart(lines: readonly PriceableLine[], promoCode: string | null = null): CartPricing {
  const merchandiseSubtotalCents = merchandiseSubtotal(lines);

  if (lines.length === 0) {
    return {
      merchandiseSubtotalCents: 0,
      qualifyingAmountCents: 0,
      shippingChargeCents: 0,
      shippingWaived: false,
      shippingWaiverSource: null,
      discountCents: 0,
      appliedPromoCode: null,
      orderTotalCents: 0,
      gstIncludedCents: 0,
      shortfallToFreeShippingCents: null,
      isEmpty: true,
    };
  }

  // Unrecognised codes grant nothing here; rejecting them is the caller's job.
  // Only one code applies, so the single promoCode argument is the whole set.
  const normalised = promoCode === null ? null : normalisePromoCode(promoCode);
  const appliedPromoCode = normalised === "SAVE5" || normalised === "FREESHIP" ? normalised : null;

  // The threshold is assessed on the undiscounted subtotal, so a discount
  // never removes free shipping.
  const qualifyingAmountCents = merchandiseSubtotalCents;
  const thresholdCharge = shippingCharge(qualifyingAmountCents);
  // FREESHIP waives the standard fee on carts below the threshold. At or above
  // it the fee is already waived, so the code adds nothing and the threshold is the source.
  const promoWaivesFee = appliedPromoCode === "FREESHIP" && thresholdCharge > 0;
  const shippingChargeCents = promoWaivesFee ? 0 : thresholdCharge;
  const shippingWaiverSource = thresholdCharge === 0 ? "threshold" : promoWaivesFee ? "promo" : null;
  const discountCents = promoDiscountCents(appliedPromoCode, merchandiseSubtotalCents);
  const orderTotalCents = merchandiseSubtotalCents - discountCents + shippingChargeCents;

  return {
    merchandiseSubtotalCents,
    qualifyingAmountCents,
    shippingChargeCents,
    shippingWaived: shippingChargeCents === 0,
    shippingWaiverSource,
    discountCents,
    appliedPromoCode,
    orderTotalCents,
    gstIncludedCents: gstIncludedInTotal(orderTotalCents),
    shortfallToFreeShippingCents: shortfall(qualifyingAmountCents),
    isEmpty: false,
  };
}
