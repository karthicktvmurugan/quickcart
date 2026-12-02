> **Review status:** confirmed (2026-11-27)

## MODIFIED Requirements

### Requirement: Order total is the subtotal less any discount plus shipping

The order total SHALL be the merchandise subtotal, less any promo code discount, plus the shipping charge. No tax SHALL be added to the order total, because product prices and the shipping charge are already GST-inclusive.

#### Scenario: Order total with a shipping charge

- **WHEN** the merchandise subtotal is `A$48.00` and the shipping charge is `A$5.99`
- **THEN** the order total is `A$53.99`

#### Scenario: Order total with shipping waived

- **WHEN** the merchandise subtotal is `A$72.00` and shipping is waived
- **THEN** the order total is `A$72.00`

#### Scenario: Order total with a percentage discount

- **WHEN** the merchandise subtotal is `A$72.00`, `SAVE5` is applied, giving a discount of `A$3.60`, and shipping is waived
- **THEN** the order total is `A$68.40`

#### Scenario: No tax line is added to the total

- **WHEN** a shopper views the pricing summary for any cart
- **THEN** the order total equals the merchandise subtotal less any discount, plus the shipping charge
- **AND** no separate tax amount has been added on top

### Requirement: GST is derived by dividing the order total by eleven

Because prices are GST-inclusive at a rate of 10%, the GST contained in an amount SHALL be that amount divided by eleven. The GST figure MUST NOT be calculated as 10% of the GST-inclusive amount.

#### Scenario: GST on a seventy-two dollar total

- **WHEN** the order total is `A$72.00`
- **THEN** the GST disclosed is `A$6.55`
- **AND** the GST disclosed is not `A$7.20`

#### Scenario: GST on a sixty dollar total

- **WHEN** the order total is `A$60.00`
- **THEN** the GST disclosed is `A$5.46`

#### Scenario: GST on a fifty dollar product with shipping charged

- **WHEN** the merchandise subtotal is `A$50.00` and the shipping charge is `A$5.99`, giving an order total of `A$55.99`
- **THEN** the GST disclosed is `A$5.09`

### Requirement: GST is calculated once on the order total and rounded up

The GST figure SHALL be calculated once, on the order total, and rounded up to the nearest cent. It MUST NOT be calculated per cart line and summed, because the two methods can disagree.

#### Scenario: Rounding up at the cent

- **WHEN** the order total is `A$65.98`, whose exact GST component is `A$5.99818...`
- **THEN** the GST disclosed is `A$6.00`

#### Scenario: Rounding up when the fraction is below one half

- **WHEN** the order total is `A$60.00`, whose exact GST component is `A$5.4545...`
- **THEN** the GST disclosed is `A$5.46`

#### Scenario: Calculating once on the total rather than per line

- **WHEN** a cart contains three units of a product priced at `A$0.15`, giving a merchandise subtotal of `A$0.45`, with a shipping charge of `A$5.99` and an order total of `A$6.44`
- **THEN** the GST disclosed is `A$0.59`, being the order total divided by eleven and rounded up
- **AND** the GST disclosed is not the sum of separately rounded per-line GST amounts

## Open Questions & Unknowns

| # | Question / Unknown | Status (open/resolved) | User's answer | Date |
|---|---|---|---|---|
| 1 | Rounding of the 5% discount to the cent | resolved | Assumed: round half up to the cent, as set in promo-codes spec (best judgement). | 2026-11-27 |
