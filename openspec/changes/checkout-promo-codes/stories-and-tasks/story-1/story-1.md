> **Review status:** confirmed (2026-11-27)

# Story 1: Shopper sees GST rounded up on every total

## Value Statement

As a shopper, When I view the price of any cart, Then the GST shown on my total is rounded up to the nearest cent.

## Scope

- GST shown on every order total is calculated on the total and rounded up to the nearest cent.
- Totals with and without a shipping charge show the same rule.
- The order total is the merchandise subtotal plus the shipping charge, with no tax added on top.

## Out of Scope

- Promo code discounts (story-2 and story-3).
- Recording GST on orders already placed. Stored figures are not recalculated.

## Acceptance Criteria

### Positive

#### Order total with a shipping charge
- **GIVEN** a cart with a merchandise subtotal of `A$48.00`
- **WHEN** the shopper views the pricing summary, with a shipping charge of `A$5.99`
- **THEN** the order total is `A$53.99`
- **AND** the GST shown is `A$4.91`

#### Order total with shipping waived
- **GIVEN** a cart with a merchandise subtotal of `A$72.00` that qualifies for free shipping
- **WHEN** the shopper views the pricing summary
- **THEN** the order total is `A$72.00`
- **AND** the GST shown is `A$6.55`

#### GST on a fifty dollar product with shipping charged
- **GIVEN** a cart with a merchandise subtotal of `A$50.00` and a shipping charge of `A$5.99`
- **WHEN** the shopper views the pricing summary
- **THEN** the order total is `A$55.99`
- **AND** the GST shown is `A$5.09`

#### GST is rounded up at the cent
- **GIVEN** an order total of `A$65.98`, whose exact GST is `A$5.99818...`
- **WHEN** the shopper views the pricing summary
- **THEN** the GST shown is `A$6.00`

#### GST is rounded up when the fraction is below one half
- **GIVEN** an order total of `A$60.00`, whose exact GST is `A$5.4545...`
- **WHEN** the shopper views the pricing summary
- **THEN** the GST shown is `A$5.46`

#### GST is calculated once on the total, not per line
- **GIVEN** a cart with three units of a product priced at `A$0.15`, a merchandise subtotal of `A$0.45` and a shipping charge of `A$5.99`
- **WHEN** the shopper views the pricing summary, with an order total of `A$6.44`
- **THEN** the GST shown is `A$0.59`

### Negative

#### No separate tax is added to the total
- **GIVEN** any cart
- **WHEN** the shopper views the pricing summary
- **THEN** the order total equals the merchandise subtotal plus the shipping charge
- **AND** no separate tax amount is shown on top of it

### Edge Cases and Variations

#### GST on a seventy-two dollar total is not ten per cent of the total
- **GIVEN** an order total of `A$72.00`
- **WHEN** the shopper views the pricing summary
- **THEN** the GST shown is `A$6.55`
- **AND** the GST shown is not `A$7.20`

## Open Questions & Unknowns

None

## References

- Story map: `../../story-map.md`
- Spec: `../../specs/order-pricing/spec.md`
- Spec scenarios covered: order total with a shipping charge; order total with shipping waived; no tax line is added to the total; GST on a seventy-two dollar total; GST on a sixty dollar total (consolidated with rounding when the fraction is below one half, which states the same figure); GST on a fifty dollar product with shipping charged; rounding up at the cent; rounding up when the fraction is below one half; calculating once on the total rather than per line
