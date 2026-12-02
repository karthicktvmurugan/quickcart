> **Review status:** confirmed (2026-11-27)

## References

- Proposal: `proposal.md`
- Specs: `specs/promo-codes/spec.md`, `specs/order-pricing/spec.md`, `specs/guest-checkout/spec.md`
- Design: `design.md`

## Story Sequence

Each story is a vertical slice that a shopper can use end to end. Story-1 is independent and can ship first. Stories 2 to 5 build the promo-code flow in the order the shopper meets it.

| Order | Story | Title | MVP | Depends on |
|-------|-------|-------|-----|------------|
| 1 | story-1 | Shopper sees GST rounded up on every total | Yes | None |
| 2 | story-2 | Shopper applies SAVE5 and sees the discounted total | Yes | None |
| 3 | story-3 | Shopper applies FREESHIP on a small cart | Yes | story-2 |
| 4 | story-4 | Shopper is told when a code cannot be used | Yes | story-2, story-3 |
| 5 | story-5 | Shopper places an order with a code and the discount is recorded | Yes | story-2, story-3 |

## Stories

### story-1: Shopper sees GST rounded up on every total

As a shopper, When I view the price of any cart, Then the GST shown on my total is rounded up to the nearest cent.

### story-2: Shopper applies SAVE5 and sees the discounted total

As a shopper, When I enter SAVE5 at checkout, Then I see 5% off my merchandise subtotal and the new total before I place the order.

### story-3: Shopper applies FREESHIP on a small cart

As a shopper, When I enter FREESHIP on a cart below A$60.00, Then the standard shipping fee is waived and I see the new total.

### story-4: Shopper is told when a code cannot be used

As a shopper, When I enter a code that is not valid or that does not apply to my cart, Then I am told why and my total is unchanged.

### story-5: Shopper places an order with a code and the discount is recorded

As a shopper, When I place an order with a promo code applied, Then my confirmed total is charged and the code and discount are recorded on my order.

## Scenario to Story Mapping

Scenarios from the delta specs. Existing guest-checkout scenarios that the change does not modify are not listed here, because they are already in force.

| Spec scenario | Story |
|---------------|-------|
| order-pricing / Order total is the subtotal less any discount plus shipping / Order total with a shipping charge | story-1 |
| order-pricing / Order total is the subtotal less any discount plus shipping / Order total with shipping waived | story-1 |
| order-pricing / Order total is the subtotal less any discount plus shipping / No tax line is added to the total | story-1 |
| order-pricing / Order total is the subtotal less any discount plus shipping / Order total with a percentage discount | story-2 |
| order-pricing / GST is derived by dividing the order total by eleven / GST on a seventy-two dollar total | story-1 |
| order-pricing / GST is derived by dividing the order total by eleven / GST on a sixty dollar total | story-1 |
| order-pricing / GST is derived by dividing the order total by eleven / GST on a fifty dollar product with shipping charged | story-1 |
| order-pricing / GST is calculated once on the order total and rounded up / Rounding up at the cent | story-1 |
| order-pricing / GST is calculated once on the order total and rounded up / Rounding up when the fraction is below one half | story-1 |
| order-pricing / GST is calculated once on the order total and rounded up / Calculating once on the total rather than per line | story-1 |
| promo-codes / Only one promo code applies per order / Replacing an applied code | story-3 |
| promo-codes / SAVE5 takes five percent off the merchandise subtotal / SAVE5 discount rounds half up to the cent | story-2 |
| promo-codes / SAVE5 takes five percent off the merchandise subtotal / SAVE5 on a cart above the threshold | story-2 |
| promo-codes / SAVE5 takes five percent off the merchandise subtotal / SAVE5 does not remove free shipping | story-2 |
| promo-codes / SAVE5 takes five percent off the merchandise subtotal / SAVE5 on a cart below the threshold keeps the standard fee | story-2 |
| promo-codes / Promo codes are matched case-insensitively / Lower-case code entered (exercised with `SAVE5`, the same rule) | story-2 |
| promo-codes / The discounted total is shown before the order is placed / Discount shown before placing | story-2 |
| promo-codes / FREESHIP waives shipping on carts below the threshold / FREESHIP on a small cart | story-3 |
| promo-codes / FREESHIP waives shipping on carts below the threshold / FREESHIP stays applied when the cart later qualifies | story-3 |
| promo-codes / FREESHIP is rejected on carts that already qualify for free shipping / FREESHIP entered on a qualifying cart | story-4 |
| promo-codes / Unrecognised codes are rejected / Unknown code entered | story-4 |
| guest-checkout / The order records its full pricing snapshot / Order placed with shipping charged and no code | story-5 |
| guest-checkout / The order records its full pricing snapshot / Order placed with shipping waived by the threshold | story-5 |
| guest-checkout / The order records its full pricing snapshot / Order placed with a SAVE5 discount | story-5 |
| guest-checkout / The order records its full pricing snapshot / Order placed with a FREESHIP code | story-5 |

## Open Questions & Unknowns

| # | Question / Unknown | Status (open/resolved) | User's answer | Date |
|---|---|---|---|---|
| 1 | None raised. Story boundaries follow the scenarios above; no scope was added beyond the specs. | resolved | N/A | 2026-11-27 |
| 2 | Amendment: "Replacing an applied code" moved from story-2 to story-3, because it requires FREESHIP. The lower-case scenario is exercised in story-2 with SAVE5. | resolved | Yes, amend the story map | 2026-11-29 |
