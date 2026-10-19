# Shipping Charges Specification

## Purpose

Applies QuickCart's standard delivery fee to an order, waives that fee once the order reaches the qualifying threshold, and keeps the shopper informed of how close they are to qualifying so the incentive can influence what they buy.

## Requirements

### Requirement: A flat standard shipping fee applies

Orders SHALL carry a standard shipping fee of `A$5.99`, except where that fee is waived by the free-shipping threshold. The fee SHALL be inclusive of GST. There SHALL be exactly one delivery option; no faster or alternative tier is offered.

#### Scenario: Fee applied to a non-qualifying order

- **WHEN** a cart has a qualifying amount below the free-shipping threshold
- **THEN** a shipping charge of `A$5.99` is applied

#### Scenario: Fee is GST-inclusive

- **WHEN** a shipping charge of `A$5.99` is applied to an order
- **THEN** that `A$5.99` is treated as already containing GST and contributes to the GST disclosed on the order total

### Requirement: The qualifying amount is the GST-inclusive merchandise subtotal

The qualifying amount used to assess free shipping SHALL be the merchandise subtotal, inclusive of GST. The shipping charge itself MUST NOT count toward the qualifying amount.

#### Scenario: Qualifying amount matches the displayed subtotal

- **WHEN** a cart displays a merchandise subtotal of `A$50.00`
- **THEN** the qualifying amount is `A$50.00`

#### Scenario: Shipping does not help an order qualify

- **WHEN** a cart has a merchandise subtotal of `A$55.00` and a shipping charge of `A$5.99`, giving an order total of `A$60.99`
- **THEN** the qualifying amount is `A$55.00`
- **AND** shipping is not waived, because the qualifying amount is below `A$60.00`

#### Scenario: GST does not reduce the qualifying amount

- **WHEN** a cart displays a merchandise subtotal of `A$50.00`, which contains `A$4.55` of GST
- **THEN** the qualifying amount is `A$50.00`, not the GST-exclusive amount of `A$45.45`
- **AND** the shopper needs a further `A$10.00` of merchandise to qualify, not `A$14.55`

### Requirement: Shipping is free at or above sixty dollars

Where the qualifying amount is greater than or equal to `A$60.00`, the shipping charge SHALL be `A$0.00`. A qualifying amount of exactly `A$60.00` SHALL qualify.

#### Scenario: Qualifying amount exactly at the threshold

- **WHEN** a cart's qualifying amount is exactly `A$60.00`
- **THEN** the shipping charge is `A$0.00`
- **AND** the order total is `A$60.00`

#### Scenario: Qualifying amount one cent below the threshold

- **WHEN** a cart's qualifying amount is `A$59.99`
- **THEN** a shipping charge of `A$5.99` is applied
- **AND** the order total is `A$65.98`

#### Scenario: Qualifying amount above the threshold

- **WHEN** a cart's qualifying amount is `A$72.00`
- **THEN** the shipping charge is `A$0.00`
- **AND** the order total is `A$72.00`

### Requirement: The threshold applies as a permanent policy

The free-shipping threshold SHALL be in force at all times. It SHALL NOT have a start or end date, SHALL NOT require a code to activate, and SHALL NOT be combined with or stacked against any other shipping offer.

#### Scenario: Threshold applies without any shopper action

- **WHEN** a shopper's qualifying amount reaches `A$60.00`
- **THEN** shipping is waived without the shopper entering a code or opting in

### Requirement: Every product counts toward the threshold

All products in the catalogue SHALL count toward the qualifying amount. No product SHALL be excluded from the threshold calculation.

#### Scenario: A cart of mixed products

- **WHEN** a cart contains any combination of catalogue products with a merchandise subtotal of `A$60.00` or more
- **THEN** shipping is waived regardless of which products those are

### Requirement: Shoppers below the threshold are shown their shortfall

Where the qualifying amount is below `A$60.00` and the cart is not empty, the shopper SHALL be shown how much more merchandise is required to qualify for free shipping. The shortfall SHALL be the difference between `A$60.00` and the qualifying amount.

#### Scenario: Shortfall on a forty-eight dollar cart

- **WHEN** a cart's qualifying amount is `A$48.00`
- **THEN** the shopper is told that a further `A$12.00` of merchandise qualifies them for free shipping

#### Scenario: Shortfall on a fifty dollar cart

- **WHEN** a cart's qualifying amount is `A$50.00`
- **THEN** the shopper is told that a further `A$10.00` of merchandise qualifies them for free shipping

#### Scenario: Shopper who already qualifies is told so

- **WHEN** a cart's qualifying amount is `A$60.00` or more
- **THEN** the shopper is told that they have qualified for free shipping
- **AND** no shortfall is shown

#### Scenario: No shortfall message on an empty cart

- **WHEN** a cart contains no lines
- **THEN** no shortfall message and no shipping charge are shown

### Requirement: Reinstating the shipping fee is surfaced to the shopper

Where a change to the cart causes a previously waived shipping fee to be reapplied, the shopper SHALL be told that the shipping charge has been added. The order total MUST NOT change by the amount of the fee without an accompanying explanation.

#### Scenario: Removing an item drops the cart below the threshold

- **WHEN** a cart qualifying at `A$62.00` has an item worth `A$4.00` removed, leaving a qualifying amount of `A$58.00`
- **THEN** a shipping charge of `A$5.99` is applied
- **AND** the shopper is told that the change added a `A$5.99` shipping charge
- **AND** the shopper is shown the `A$2.00` shortfall needed to qualify again

#### Scenario: Reducing a quantity drops the cart below the threshold

- **WHEN** a shopper reduces a quantity such that the qualifying amount falls from at or above `A$60.00` to below `A$60.00`
- **THEN** the shipping charge is reapplied
- **AND** the shopper is told that the shipping charge has been added

### Requirement: Shipping treatment is determined at the time of purchase

The shipping charge SHALL be determined from the cart's qualifying amount at the moment the order is placed, not from the qualifying amount at any earlier point. A cart that qualified during an earlier visit and no longer qualifies SHALL be charged the standard fee.

#### Scenario: A cart that qualified in an earlier visit no longer qualifies

- **WHEN** a shopper returns to a cart that qualified for free shipping during an earlier visit, and the cart's current qualifying amount is below `A$60.00`
- **THEN** a shipping charge of `A$5.99` is applied
- **AND** the shopper is shown the shortfall needed to qualify

#### Scenario: Qualification is confirmed at checkout

- **WHEN** a shopper reaches checkout with a qualifying amount of `A$60.00` or more
- **THEN** the shipping charge recorded on the order is `A$0.00`
