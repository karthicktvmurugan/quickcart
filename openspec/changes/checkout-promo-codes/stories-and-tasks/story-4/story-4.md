> **Review status:** confirmed (2026-11-27)

# Story 4: Shopper is told when a code cannot be used

## Value Statement

As a shopper, When I enter a code that is not valid or that does not apply to my cart, Then I am told why and my total is unchanged.

## Scope

- `FREESHIP` is rejected on a cart at or above A$60.00, and the shopper is told shipping is already free.
- Any code other than `FREESHIP` or `SAVE5` is rejected, and the shopper is told it is not valid.
- A rejected code is not applied, and any code already applied stays as it was.

## Out of Scope

- The discount and shipping rules for valid codes (stories 2 and 3).
- Exact rejection message wording beyond the meaning stated above; wording is set in the design.

## Acceptance Criteria

### Positive

#### FREESHIP entered on a qualifying cart is rejected
- **GIVEN** a cart with a merchandise subtotal of `A$72.00`
- **WHEN** the shopper applies `FREESHIP`
- **THEN** `FREESHIP` is not applied
- **AND** the shopper is told shipping is already free on this order
- **AND** the order total remains `A$72.00`

#### Unknown code is rejected
- **GIVEN** a cart with a merchandise subtotal of `A$48.00`
- **WHEN** the shopper applies `WELCOME10`
- **THEN** the code is not applied
- **AND** the shopper is told the code is not valid
- **AND** the order total is `A$53.99`

### Negative

#### A rejected code leaves an applied code unchanged
- **GIVEN** the shopper has applied `SAVE5` to a cart with a merchandise subtotal of `A$48.00`
- **WHEN** the shopper applies `WELCOME10`
- **THEN** the shopper is told the code is not valid
- **AND** `SAVE5` remains applied with a discount of `A$2.40`

### Edge Cases and Variations

#### FREESHIP at exactly the threshold is rejected
- **GIVEN** a cart with a merchandise subtotal of `A$60.00`
- **WHEN** the shopper applies `FREESHIP`
- **THEN** `FREESHIP` is not applied
- **AND** the shopper is told shipping is already free on this order

## Open Questions & Unknowns

None

## References

- Story map: `../../story-map.md`
- Spec: `../../specs/promo-codes/spec.md`
- Spec scenarios covered: FREESHIP entered on a qualifying cart; unknown code entered; unrecognised codes are rejected (the rule behind the unknown-code scenario, covered by the scenarios above)
