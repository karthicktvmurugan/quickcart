> **Review status:** confirmed (2026-11-27)

## Purpose

Lets a shopper apply one promotional code at the checkout step to receive either free standard shipping on a small order or a 5% discount on the merchandise subtotal, with clear feedback when a code cannot be applied.

## Inputs

- **Promo Code**: Text entered by the shopper at checkout. Matched against the two recognised codes, `FREESHIP` and `SAVE5`, case-insensitively and ignoring leading and trailing spaces.
- **Cart Contents**: The shopper's current merchandise subtotal, GST-inclusive, and the shipping charge that would otherwise apply.

## Outputs

- **Applied Code**: The recognised code now applied to the order, or none.
- **Discount Amount**: Amount in cents taken off the merchandise subtotal. Zero for `FREESHIP` and when no code is applied.
- **Shipping Charge**: `A$0.00` when `FREESHIP` is applied to a cart below the threshold, otherwise the charge defined by the shipping charges capability.
- **Rejection Message**: A shopper-facing message when a code cannot be applied.

## Preconditions

- The shopper has a non-empty cart.
- At most one promo code is applied to the order.

## Postconditions

- The discounted total shown to the shopper is the total the order is placed against.
- The applied code and discount amount are recorded on the order.
- The code is not stored on the cart; it lasts only for the checkout step.

## ADDED Requirements

### Requirement: Only one promo code applies per order

A shopper SHALL be able to apply at most one promo code to an order. Applying a second code SHALL replace the first.

#### Scenario: Replacing an applied code

- **GIVEN** the shopper has applied `SAVE5`
- **WHEN** the shopper applies `FREESHIP`
- **THEN** `SAVE5` is no longer applied
- **AND** only `FREESHIP` determines the discount and shipping on the order

### Requirement: SAVE5 takes five percent off the merchandise subtotal

When `SAVE5` is applied, the order SHALL receive a discount of 5% of the merchandise subtotal, rounded to the cent. The discount SHALL NOT count toward the free-shipping threshold.

#### Scenario: SAVE5 discount rounds half up to the cent

- **GIVEN** a cart with a merchandise subtotal of `A$0.45`
- **WHEN** the shopper applies `SAVE5`
- **THEN** the discount is `A$0.02`, being 5% of `A$0.45` (`A$0.0225`) rounded half up

#### Scenario: SAVE5 on a cart above the threshold

- **GIVEN** a cart with a merchandise subtotal of `A$72.00`
- **WHEN** the shopper applies `SAVE5`
- **THEN** the discount is `A$3.60`
- **AND** the order total is `A$68.40`
- **AND** shipping remains `A$0.00`

#### Scenario: SAVE5 does not remove free shipping

- **GIVEN** a cart with a merchandise subtotal of `A$60.00`
- **WHEN** the shopper applies `SAVE5`
- **THEN** the qualifying amount is still `A$60.00`
- **AND** shipping is `A$0.00`

#### Scenario: SAVE5 on a cart below the threshold keeps the standard fee

- **GIVEN** a cart with a merchandise subtotal of `A$55.00`
- **WHEN** the shopper applies `SAVE5`
- **THEN** the discount is `A$2.75`
- **AND** a shipping charge of `A$5.99` applies because the subtotal is below the threshold
- **AND** the order total is `A$58.24`

### Requirement: FREESHIP waives shipping on carts below the threshold

When `FREESHIP` is applied to a cart whose merchandise subtotal is below `A$60.00`, the standard shipping fee SHALL be waived. The discount amount is zero.

#### Scenario: FREESHIP on a small cart

- **GIVEN** a cart with a merchandise subtotal of `A$48.00`
- **WHEN** the shopper applies `FREESHIP`
- **THEN** the shipping charge is `A$0.00`
- **AND** the order total is `A$48.00`
- **AND** the discount amount is `A$0.00`

#### Scenario: FREESHIP stays applied when the cart later qualifies

- **GIVEN** the shopper has applied `FREESHIP` to a cart with a merchandise subtotal of `A$48.00`
- **WHEN** the shopper adds items so the merchandise subtotal becomes `A$62.00`
- **THEN** `FREESHIP` remains applied
- **AND** the shipping charge is `A$0.00`
- **AND** the order total is `A$62.00`

### Requirement: FREESHIP is rejected on carts that already qualify for free shipping

When `FREESHIP` is entered on a cart whose merchandise subtotal is `A$60.00` or more, the code SHALL NOT be applied. The shopper SHALL be told that shipping is already free.

#### Scenario: FREESHIP entered on a qualifying cart

- **GIVEN** a cart with a merchandise subtotal of `A$72.00`
- **WHEN** the shopper applies `FREESHIP`
- **THEN** the code is not applied
- **AND** the shopper is told that shipping is already free on this order
- **AND** the order total remains `A$72.00`

### Requirement: Promo codes are matched case-insensitively

A promo code SHALL be recognised regardless of letter case, and leading or trailing spaces SHALL be ignored.

#### Scenario: Lower-case code entered

- **GIVEN** a cart with a merchandise subtotal of `A$48.00`
- **WHEN** the shopper applies ` freeship `
- **THEN** `FREESHIP` is applied
- **AND** the shipping charge is `A$0.00`

### Requirement: Unrecognised codes are rejected

When a shopper applies a code that is not `FREESHIP` or `SAVE5`, the code SHALL NOT be applied, and the shopper SHALL be told the code is not valid. Any code already applied SHALL remain unchanged.

#### Scenario: Unknown code entered

- **GIVEN** a cart with a merchandise subtotal of `A$48.00`
- **WHEN** the shopper applies `WELCOME10`
- **THEN** the code is not applied
- **AND** the shopper is told the code is not valid
- **AND** the order total is `A$53.99`

### Requirement: The discounted total is shown before the order is placed

The order total shown to the shopper at checkout, including any discount and shipping effect of an applied code, SHALL be the total checked against when the order is placed.

#### Scenario: Discount shown before placing

- **GIVEN** the shopper has applied `SAVE5` to a cart with a merchandise subtotal of `A$72.00`
- **WHEN** the shopper views the checkout summary
- **THEN** the summary shows the discount of `A$3.60`
- **AND** the total shown is `A$68.40`

## Open Questions & Unknowns

| # | Question / Unknown | Status (open/resolved) | User's answer | Date |
|---|---|---|---|---|
| 1 | Are codes matched case-insensitively, and are leading or trailing spaces ignored? | resolved | Case-insensitive. Leading and trailing spaces ignored (assumed best reading). | 2026-11-27 |
| 2 | How is the 5% discount rounded when it has a fraction of a cent? | resolved | Assumed: round half up to the cent (best judgement). | 2026-11-27 |
| 3 | If `FREESHIP` is applied to a cart that later rises to A$60.00 or more, does the code stay applied? | resolved | Assumed: stays applied, shipping stays free (best judgement). | 2026-11-27 |
| 4 | Exact wording of the rejection messages | resolved | Assumed: wording set in design; the spec defines behaviour only. | 2026-11-27 |
