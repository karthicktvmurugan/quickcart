> **Review status:** confirmed (2026-11-27)

# Story 5: Shopper places an order with a code and the discount is recorded

## Value Statement

As a shopper, When I place an order with a promo code applied, Then my confirmed total is charged and the code and discount are recorded on my order.

## Scope

- The order records the promo code applied, the discount amount, the shipping charge, and whether shipping was waived by the threshold or by a code.
- The order records the subtotal, qualifying amount, total and GST, as orders do today.
- The total the shopper confirms is the total recorded on the order.

## Out of Scope

- Viewing past orders. Guests have no order history.
- Recalculating figures on orders already placed.

## Acceptance Criteria

### Positive

#### Order placed with shipping charged and no code
- **GIVEN** a cart with a merchandise subtotal of `A$48.00` and no promo code
- **WHEN** the shopper places the order, with a shipping charge of `A$5.99`
- **THEN** the order records no promo code and a discount of `A$0.00`
- **AND** the order records a shipping charge of `A$5.99`, shipping not waived
- **AND** the order records a qualifying amount of `A$48.00`, a total of `A$53.99` and included GST of `A$4.91`

#### Order placed with shipping waived by the threshold
- **GIVEN** a cart with a merchandise subtotal of `A$72.00` that qualifies for free shipping
- **WHEN** the shopper places the order
- **THEN** the order records a shipping charge of `A$0.00`, shipping waived by the threshold
- **AND** the order records a qualifying amount of `A$72.00`, a total of `A$72.00` and included GST of `A$6.55`

#### Order placed with a SAVE5 discount
- **GIVEN** a cart with a merchandise subtotal of `A$72.00` and `SAVE5` applied
- **WHEN** the shopper places the order
- **THEN** the order records the code `SAVE5` and a discount of `A$3.60`
- **AND** the order records a total of `A$68.40` and included GST of `A$6.22`

#### Order placed with a FREESHIP code
- **GIVEN** a cart with a merchandise subtotal of `A$48.00` and `FREESHIP` applied
- **WHEN** the shopper places the order
- **THEN** the order records the code `FREESHIP` and a discount of `A$0.00`
- **AND** the order records a shipping charge of `A$0.00`, shipping waived by the promo code
- **AND** the order records a total of `A$48.00` and included GST of `A$4.37`

### Negative

#### Order is not placed when the total has changed
- **GIVEN** the shopper has been shown a total of `A$68.40` with `SAVE5` applied
- **WHEN** the cart changes before the order is placed, so the recalculated total differs
- **THEN** the order is not placed against the stale total
- **AND** the shopper is shown the recalculated total and must place the order again

### Edge Cases and Variations

#### Order placed with no code records no discount
- **GIVEN** a cart with a merchandise subtotal of `A$72.00` and no promo code
- **WHEN** the shopper places the order
- **THEN** the order records a discount of `A$0.00` and no promo code

## Open Questions & Unknowns

None

## References

- Story map: `../../story-map.md`
- Spec: `../../specs/guest-checkout/spec.md`
- Spec scenarios covered: order placed with shipping charged and no code; order placed with shipping waived by the threshold; order placed with a SAVE5 discount; order placed with a FREESHIP code; price shown is price charged (cart changed since the total was presented)
