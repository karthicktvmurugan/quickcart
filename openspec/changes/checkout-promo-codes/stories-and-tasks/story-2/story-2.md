> **Review status:** confirmed (2026-11-27)

# Story 2: Shopper applies SAVE5 and sees the discounted total

## Value Statement

As a shopper, When I enter SAVE5 at checkout, Then I see 5% off my merchandise subtotal and the new total before I place the order.

## Scope

- Shopper can enter a promo code at checkout and apply it.
- `SAVE5` takes 5% off the merchandise subtotal, rounded to the cent.
- Codes are recognised regardless of letter case, and surrounding spaces are ignored.
- The discounted total is shown to the shopper before the order is placed.
- The discount does not count toward the free-shipping threshold.

## Out of Scope

- `FREESHIP` (story-3).
- Replacing one code with another (story-3).
- Rejection messages for unknown codes and ineligible codes (story-4).
- Recording the code and discount on the placed order (story-5).

## Acceptance Criteria

### Positive

#### SAVE5 on a cart above the threshold
- **GIVEN** a cart with a merchandise subtotal of `A$72.00`
- **WHEN** the shopper applies `SAVE5`
- **THEN** the discount is `A$3.60`
- **AND** the order total is `A$68.40`
- **AND** shipping remains `A$0.00`

#### SAVE5 does not remove free shipping
- **GIVEN** a cart with a merchandise subtotal of `A$60.00`
- **WHEN** the shopper applies `SAVE5`
- **THEN** shipping is `A$0.00`

#### SAVE5 on a cart below the threshold keeps the standard fee
- **GIVEN** a cart with a merchandise subtotal of `A$55.00`
- **WHEN** the shopper applies `SAVE5`
- **THEN** the discount is `A$2.75`
- **AND** the shipping charge is `A$5.99`
- **AND** the order total is `A$58.24`

#### The discounted total is shown before the order is placed
- **GIVEN** the shopper has applied `SAVE5` to a cart with a merchandise subtotal of `A$72.00`
- **WHEN** the shopper views the checkout summary
- **THEN** the discount shown is `A$3.60`
- **AND** the total shown is `A$68.40`

### Negative

#### Code entered in lower case is recognised
- **GIVEN** a cart with a merchandise subtotal of `A$48.00`
- **WHEN** the shopper applies `save5`
- **THEN** `SAVE5` is applied
- **AND** the discount is `A$2.40`

### Edge Cases and Variations

#### SAVE5 discount rounds half up to the cent
- **GIVEN** a cart with a merchandise subtotal of `A$0.45`
- **WHEN** the shopper applies `SAVE5`
- **THEN** the discount is `A$0.02`

#### Surrounding spaces are ignored
- **GIVEN** a cart with a merchandise subtotal of `A$48.00`
- **WHEN** the shopper applies ` SAVE5 ` with spaces around it
- **THEN** `SAVE5` is applied
- **AND** the discount is `A$2.40`

## Open Questions & Unknowns

None

## References

- Story map: `../../story-map.md`
- Specs: `../../specs/promo-codes/spec.md`, `../../specs/order-pricing/spec.md`
- Spec scenarios covered: SAVE5 on a cart above the threshold; SAVE5 does not remove free shipping; SAVE5 on a cart below the threshold keeps the standard fee; SAVE5 discount rounds half up to the cent; promo code matched case-insensitively (exercised with `SAVE5` rather than `FREESHIP`, the same rule); discounted total shown before the order is placed; order total with a percentage discount (the `A$68.40` total, covered above)
