> **Review status:** confirmed (2026-11-27)

## Why

Shoppers have no way to apply a promotional discount or a shipping offer at checkout. Two codes are requested: `FREESHIP`, which waives the standard shipping fee on small orders, and `SAVE5`, which takes 5% off the merchandise subtotal.

## Business Metrics

<!-- Not provided. Open question below. Do not invent. -->

## What Changes

- Add a promo code field to the checkout step. Codes are entered after the cart is built and are not stored on the cart.
- Accept one code per order.
- `SAVE5`: applies 5% off the undiscounted merchandise subtotal, rounded to the cent. The discount does not count toward the A$60.00 free-shipping threshold.
- `FREESHIP`: waives the standard A$5.99 shipping fee on carts below A$60.00. On a cart at or above A$60.00 the code is rejected with a message that shipping is already free.
- Any code not recognised is rejected with a message.
- Show the discounted total to the shopper before they place the order. The order total they confirm is the total that is charged, as today.
- **BREAKING:** GST included in the order total is now rounded up to the nearest cent, not half up. This changes the GST figure on some existing totals (for example, A$60.00 now discloses A$5.46 rather than A$5.45). Existing placed orders keep their recorded figures.
- Record the applied code and discount amount on the order.

## Out of Scope

- Stacking more than one code on an order.
- Cart-level promo codes that persist across visits.
- Codes with expiry dates, usage limits or per-customer rules.
- Changing the free-shipping threshold itself.
- Any admin interface for managing codes. The two codes are fixed.

## Capabilities

### New Capabilities
- `promo-codes`: recognising, validating and applying a single promotional code at checkout, covering `FREESHIP` and `SAVE5`, including rejection messages.

### Modified Capabilities
- `order-pricing`: GST rounding changes from half up to round up, and the order total gains a discount line when a code is applied.
- `guest-checkout`: the order records the applied code and discount amount in its pricing snapshot, and the confirmation shows them.

## Impact

- **Specs:** `order-pricing` (rounding rule and examples), `guest-checkout` (pricing snapshot and confirmation), new `promo-codes` spec.
- **Pricing library:** GST rounding function and the total calculation gain a discount input.
- **API:** checkout must validate a code and return the discounted total before the order is placed. The order response carries the code and discount.
- **Frontend:** checkout page gets a code field, an apply action and a discount line in the summary.
- **Existing data:** placed orders store their own GST figure, so they are not recalculated.

## Open Questions & Unknowns

| # | Question / Unknown | Status (open/resolved) | User's answer | Date |
|---|---|---|---|---|
| 1 | Business metrics this change should move, with baseline and target | open | | |
| 2 | Can both codes apply to one order? | resolved | No, one code at a time | 2026-11-27 |
| 3 | GST rounding rule | resolved | Round up to the nearest cent; update spec | 2026-11-27 |
| 4 | `FREESHIP` on a cart at or above A$60.00 | resolved | Reject the code with a message | 2026-11-27 |
| 5 | Does `SAVE5` count toward the free-shipping threshold? | resolved | No | 2026-11-27 |
| 6 | Does `FREESHIP` stack with the threshold? | resolved | Not applicable above A$60; shipping already free | 2026-11-27 |
