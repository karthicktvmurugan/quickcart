> **Review status:** confirmed (2026-11-27)

# Story 3: Shopper applies FREESHIP on a small cart

## Value Statement

As a shopper, When I enter FREESHIP on a cart below A$60.00, Then the standard shipping fee is waived and I see the new total.

## Scope

- `FREESHIP` waives the standard A$5.99 shipping fee on a cart below A$60.00.
- The discount amount for `FREESHIP` is zero.
- `FREESHIP` stays applied if the cart later reaches A$60.00.
- Applying a second code replaces the first, so only one code applies to an order.

## Out of Scope

- Rejecting `FREESHIP` on carts at or above A$60.00, and the rejection message (story-4).
- Rejecting unknown codes (story-4).
- Recording the code on the placed order (story-5).

## Acceptance Criteria

### Positive

#### FREESHIP on a small cart
- **GIVEN** a cart with a merchandise subtotal of `A$48.00`
- **WHEN** the shopper applies `FREESHIP`
- **THEN** the shipping charge is `A$0.00`
- **AND** the order total is `A$48.00`
- **AND** the discount is `A$0.00`

#### FREESHIP stays applied when the cart later qualifies
- **GIVEN** the shopper has applied `FREESHIP` to a cart with a merchandise subtotal of `A$48.00`
- **WHEN** the shopper adds items so the merchandise subtotal becomes `A$62.00`
- **THEN** `FREESHIP` remains applied
- **AND** the shipping charge is `A$0.00`
- **AND** the order total is `A$62.00`

#### Replacing an applied code
- **GIVEN** the shopper has applied `SAVE5`
- **WHEN** the shopper applies `FREESHIP`
- **THEN** `SAVE5` is no longer applied
- **AND** only `FREESHIP` determines the discount and shipping on the order

## Open Questions & Unknowns

None

## References

- Story map: `../../story-map.md`
- Spec: `../../specs/promo-codes/spec.md`
- Spec scenarios covered: FREESHIP on a small cart; FREESHIP stays applied when the cart later qualifies; replacing an applied code
