> **Review status:** confirmed (2026-11-27)

## MODIFIED Requirements

### Requirement: The order records its full pricing snapshot

A placed order SHALL record the merchandise subtotal, the promo code applied (if any), the discount amount, the shipping charge applied, whether shipping was waived by the free-shipping threshold or by a promo code, the qualifying amount that determined the threshold outcome, the order total, and the GST included in that total.

#### Scenario: Order placed with shipping charged and no code

- **WHEN** a shopper places an order with a merchandise subtotal of `A$48.00`, no promo code, and a shipping charge of `A$5.99`
- **THEN** the order records a subtotal of `A$48.00`, no promo code, a discount of `A$0.00`, a shipping charge of `A$5.99`, shipping not waived, a qualifying amount of `A$48.00`, a total of `A$53.99` and included GST of `A$4.91`

#### Scenario: Order placed with shipping waived by the threshold

- **WHEN** a shopper places an order with a merchandise subtotal of `A$72.00` and shipping waived
- **THEN** the order records a subtotal of `A$72.00`, a shipping charge of `A$0.00`, shipping waived by the threshold, a qualifying amount of `A$72.00`, a total of `A$72.00` and included GST of `A$6.55`

#### Scenario: Order placed with a SAVE5 discount

- **WHEN** a shopper places an order with a merchandise subtotal of `A$72.00` and promo code `SAVE5`
- **THEN** the order records the code `SAVE5`, a discount of `A$3.60`, a subtotal of `A$72.00`, a shipping charge of `A$0.00`, a qualifying amount of `A$72.00`, a total of `A$68.40` and included GST of `A$6.22`

#### Scenario: Order placed with a FREESHIP code

- **WHEN** a shopper places an order with a merchandise subtotal of `A$48.00` and promo code `FREESHIP`
- **THEN** the order records the code `FREESHIP`, a discount of `A$0.00`, a shipping charge of `A$0.00`, shipping waived by the promo code, a total of `A$48.00` and included GST of `A$4.37`

## Open Questions & Unknowns

| # | Question / Unknown | Status (open/resolved) | User's answer | Date |
|---|---|---|---|---|
| 1 | Should the order record distinguish a shipping waiver caused by the threshold from one caused by `FREESHIP`? | resolved | Assumed: yes, recorded via the waiver source (best judgement). | 2026-11-27 |
