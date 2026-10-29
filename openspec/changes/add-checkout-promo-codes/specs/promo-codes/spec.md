> **Review status:** Confirmed (2026-10-21)

## Purpose

Lets a shopper optionally reduce the cost of their order at checkout by entering one of a small set of promotional codes defined by the business, each granting either a shipping waiver or a percentage discount.

## Inputs

- **Promo Code**: Text string (alphanumeric and special characters), case-insensitive, leading/trailing whitespace trimmed
- **Current Date/Time**: Server's current date for expiry validation
- **Cart Context**: Merchandise subtotal, shipping charges, free-shipping threshold status
- **Promo Code Database**: Defined codes with expiry dates and discount rules

## Outputs

- **Validation Result**: Valid, Invalid, or Expired status
- **Discount Amount**: Numeric value (if applicable, in currency units)
- **Shipping Adjustment**: Waived (A$0.00) or Standard charge
- **New Order Total**: Recalculated total with code effect applied
- **Applied Code**: Current code on order (null if none)
- **Error Message**: Description if code is invalid or expired (if applicable)

## Preconditions

- User is at checkout
- Cart contains at least one item (has merchandise subtotal)
- Promo code matching rules are defined in system (e.g., FREESHIP, SAVE5)
- At most one promo code is currently applied to the order

## Postconditions

- If code valid: Code applied and persisted to order, pricing recalculated and displayed
- If code invalid/expired: Pricing unchanged, user informed, no code persisted
- Only one code applied to order (new code replaces previous)
- Code effect valid only if re-validated at order placement time

## ADDED Requirements

### Requirement: Apply Valid Promo Code

A shopper SHALL be able to enter a promo code at checkout and submit it to have it applied to their order. A promo code SHALL NOT be applied automatically or without an explicit submission.

#### Scenario: Valid promo code applied successfully

- **GIVEN** a shopper at checkout with a valid, unexpired promo code available
- **WHEN** shopper enters the code and submits it
- **THEN** the code is applied to the order
- **AND** the pricing summary reflects the code's effect (discount or shipping waiver)

#### Scenario: Pricing unaffected until code is submitted

- **GIVEN** a shopper at checkout with an empty promo code field
- **WHEN** shopper types a valid promo code but does not submit it
- **THEN** the pricing summary shows no discount or shipping waiver

### Requirement: FREESHIP Waives Shipping Charge

The code `FREESHIP` SHALL waive the standard shipping charge for an order, valid through 31 January 2027.

#### Scenario: Waive shipping on cart below free-shipping threshold

- **GIVEN** a shopper with merchandise subtotal of A$40.00 (below A$60 threshold, standard shipping A$5.99)
- **WHEN** shopper applies `FREESHIP`
- **THEN** the shipping charge becomes A$0.00
- **AND** the order total reflects the waived shipping

#### Scenario: FREESHIP applied to cart already qualifying for free shipping

- **GIVEN** a shopper with merchandise subtotal of A$62.00 (qualifies for free shipping)
- **WHEN** shopper applies `FREESHIP`
- **THEN** the shipping charge remains A$0.00

### Requirement: SAVE5 Discounts Merchandise Subtotal by 5%

The code `SAVE5` SHALL discount the merchandise subtotal by 5%, rounded half up to the nearest cent.

#### Scenario: Discount calculated and applied to subtotal

- **GIVEN** a shopper with merchandise subtotal of A$62.00
- **WHEN** shopper applies `SAVE5`
- **THEN** a discount of A$3.10 is applied (5% of A$62.00)
- **AND** the order total reflects the discounted subtotal

#### Scenario: Discount rounded half up to nearest cent

- **GIVEN** a shopper with merchandise subtotal of A$61.50 (exact 5% = A$3.075)
- **WHEN** shopper applies `SAVE5`
- **THEN** the discount applied is A$3.08 (rounded half up)

#### Scenario: Discount does not affect free-shipping qualification

- **GIVEN** a shopper with merchandise subtotal of A$62.00
- **WHEN** shopper applies `SAVE5` (discounting to A$58.90)
- **THEN** shipping remains waived (qualification threshold is pre-discount subtotal A$62.00)

### Requirement: Replace Promo Code

A single order SHALL have at most one promo code applied. Submitting a different code SHALL replace any code already applied.

#### Scenario: Second code replaces first code

- **GIVEN** a shopper has already applied `SAVE5`
- **WHEN** shopper submits a different valid code `FREESHIP`
- **THEN** only `FREESHIP`'s effect is reflected
- **AND** the discount from `SAVE5` no longer applies

### Requirement: Remove Applied Promo Code

A shopper SHALL be able to remove a promo code they have applied without submitting a replacement.

#### Scenario: Remove discount code reverts pricing

- **GIVEN** a shopper has applied `SAVE5` with discount A$3.10
- **WHEN** shopper removes the code
- **THEN** the discount no longer applies
- **AND** pricing reverts to subtotal with no discount

#### Scenario: Remove shipping-waiver code reverts shipping charge

- **GIVEN** a shopper has applied `FREESHIP` to a cart below the free-shipping threshold
- **WHEN** shopper removes the code
- **THEN** the standard shipping charge A$5.99 is reinstated

### Requirement: Reject Unrecognized Promo Code

A promo code that does not match any defined code SHALL be rejected without changing the cart's pricing.

#### Scenario: Invalid code not recognized

- **GIVEN** a shopper at checkout
- **WHEN** shopper enters a code `INVALIDI` that matches none of the defined promo codes and submits it
- **THEN** the shopper is told "Code is not valid"
- **AND** the pricing summary remains unchanged

### Requirement: Reject Expired Promo Code

A promo code that has passed its expiry date SHALL be rejected without changing the cart's pricing.

#### Scenario: Expired code rejected after expiry date

- **GIVEN** today's date is 1 February 2027 or later
- **WHEN** a shopper enters the `FREESHIP` code (expires 31 January 2027) and submits it
- **THEN** the code is rejected
- **AND** shopper is told "Code is not valid"
- **AND** the pricing summary is unchanged

### Requirement: Match Promo Code Case-Insensitively

A submitted code SHALL be matched regardless of letter case or leading or trailing whitespace.

#### Scenario: Code entered in lowercase

- **GIVEN** a valid promo code is `SAVE5` (uppercase)
- **WHEN** shopper submits `save5` (lowercase)
- **THEN** the code is recognized and applied

#### Scenario: Code entered with surrounding whitespace

- **GIVEN** a valid promo code is `FREESHIP`
- **WHEN** shopper submits ` FREESHIP ` (with leading and trailing spaces)
- **THEN** the code is matched as if spaces were not present

### Requirement: Handle Remove When No Code Applied

Removing a promo code when none is currently applied SHALL have no effect on pricing.

#### Scenario: Remove with no code applied

- **GIVEN** no promo code is currently applied to the order
- **WHEN** shopper clicks the remove code button
- **THEN** the cart's pricing is unchanged
- **AND** no error is shown

### Requirement: Re-Validate Code at Order Placement

The promo code applied to an order SHALL be re-checked at the moment the order is placed, using the current date and the cart's current contents.

#### Scenario: Code expires between application and order placement

- **GIVEN** shopper applied `FREESHIP` on 30 January 2027
- **WHEN** shopper places the order on 1 February 2027 (after expiry)
- **THEN** the order is not placed with the shipping waiver
- **AND** shopper is shown the recalculated total without waiver
- **AND** shopper must place the order again or update the code

### Requirement: A shopper can apply a promo code at checkout

A shopper SHALL be able to enter a promo code at checkout and submit it to have it applied to their order. A promo code SHALL NOT be applied automatically or without an explicit submission.

#### Scenario: Applying a valid code

- **WHEN** a shopper enters a recognized, unexpired promo code at checkout and submits it
- **THEN** the code is applied
- **AND** the pricing summary reflects the code's effect

#### Scenario: Pricing is unaffected until a code is submitted

- **WHEN** a shopper types a promo code into the checkout field but has not yet submitted it
- **THEN** the pricing summary shows no discount or shipping waiver from that code

### Requirement: Only one promo code applies to an order

A single order SHALL have at most one promo code applied to it. Submitting a different code SHALL replace any code already applied.

#### Scenario: Submitting a second code replaces the first

- **WHEN** a shopper has already applied one promo code and submits a different valid code
- **THEN** only the second code's effect is reflected in the pricing summary
- **AND** the first code's effect no longer applies

### Requirement: A shopper can remove an applied promo code

A shopper SHALL be able to remove a promo code they have applied, without submitting a replacement. Removing a code SHALL revert pricing to what it would be with no code applied.

#### Scenario: Removing a discount code reverts the discount

- **WHEN** a shopper has applied `SAVE5` and then removes it
- **THEN** the discount no longer applies
- **AND** the pricing summary reflects the subtotal with no discount

#### Scenario: Removing a shipping-waiver code reverts the shipping charge

- **WHEN** a shopper has applied `FREESHIP` to a cart below the free-shipping threshold and then removes it
- **THEN** the standard shipping charge is reinstated

#### Scenario: Removing when no code is applied has no effect

- **WHEN** a shopper removes a promo code while none is currently applied
- **THEN** the cart's pricing is unchanged

### Requirement: Promo code matching ignores case and surrounding whitespace

A submitted code SHALL be matched regardless of letter case or leading or trailing whitespace.

#### Scenario: Code entered in lowercase

- **WHEN** a shopper submits `save5` instead of `SAVE5`
- **THEN** the code is recognized and applied

#### Scenario: Code entered with surrounding whitespace

- **WHEN** a shopper submits a code with leading or trailing spaces
- **THEN** the code is matched as if the spaces were not present

### Requirement: An unrecognized or expired code is rejected

A promo code that does not match any defined code, or that has passed its expiry, SHALL be rejected. Rejecting a code MUST NOT change the cart's existing pricing.

#### Scenario: Unrecognized code

- **WHEN** a shopper submits a code that matches none of the defined promo codes
- **THEN** the shopper is told the code is not valid
- **AND** the pricing summary is unchanged

#### Scenario: Expired code

- **WHEN** a shopper submits a code after its expiry date has passed
- **THEN** the shopper is told the code is not valid
- **AND** the pricing summary is unchanged

### Requirement: FREESHIP waives the shipping charge until 31 January 2027

The code `FREESHIP` SHALL waive the standard shipping charge for an order, and SHALL be accepted through 31 January 2027 and rejected from 1 February 2027, evaluated against the current date at the time the code is checked.

#### Scenario: Applied to a cart below the free-shipping threshold

- **WHEN** a shopper with a merchandise subtotal of `A$40.00` applies `FREESHIP`
- **THEN** the shipping charge is `A$0.00`

#### Scenario: Applied to a cart that already qualifies for free shipping

- **WHEN** a shopper with a merchandise subtotal of `A$62.00` applies `FREESHIP`
- **THEN** the shipping charge remains `A$0.00`

#### Scenario: Code rejected after expiry

- **WHEN** a shopper submits `FREESHIP` on or after 1 February 2027
- **THEN** the code is rejected as expired

### Requirement: SAVE5 discounts the merchandise subtotal by five percent

The code `SAVE5` SHALL discount the merchandise subtotal by 5%, rounded half up to the nearest cent. The discount MUST NOT reduce the amount used to assess the free-shipping threshold.

#### Scenario: Discount calculated on the subtotal

- **WHEN** a shopper with a merchandise subtotal of `A$62.00` applies `SAVE5`
- **THEN** a discount of `A$3.10` is applied

#### Scenario: Discount is rounded half up to the nearest cent

- **WHEN** a shopper with a merchandise subtotal of `A$61.50` applies `SAVE5`, whose exact 5% is `A$3.075`
- **THEN** the discount applied is `A$3.08`

#### Scenario: Discount does not affect free-shipping qualification

- **WHEN** a shopper with a merchandise subtotal of `A$62.00` applies `SAVE5`, discounting it to `A$58.90`
- **THEN** shipping remains waived, because the qualifying amount for the threshold is the subtotal before the discount

#### Scenario: Discount does not change shipping fee on carts below threshold

- **WHEN** a shopper with a merchandise subtotal of `A$40.00` (below A$60 threshold, shipping A$5.99) applies `SAVE5`, discounting it to `A$38.00`
- **THEN** the shipping charge remains `A$5.99` (unchanged)
- **AND** the qualifying amount for the threshold is still `A$40.00`, not the discounted amount

### Requirement: A promo code's effect is re-validated when the order is placed

The promo code applied to an order SHALL be checked again at the moment the order is placed, using the current date and the cart's current contents, rather than relying on the result of an earlier check.

#### Scenario: Code expires between being applied and the order being placed

- **WHEN** a shopper applied `FREESHIP` before 1 February 2027 but places the order on or after that date
- **THEN** the order is not placed with the shipping waiver
- **AND** the shopper is shown the recalculated total, without the waiver, and must place the order again

## Open Questions & Unknowns

None.
