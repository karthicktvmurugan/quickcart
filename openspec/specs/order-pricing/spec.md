# Order Pricing Specification

## Purpose

Derives and discloses what a shopper will pay for the contents of their cart — the merchandise subtotal, the order total, and how much GST is already included in that total — so the figure shown while shopping is the figure charged at checkout.

## Requirements

### Requirement: Merchandise subtotal is the sum of the cart lines

The merchandise subtotal SHALL be the sum, across all cart lines, of the line's product price multiplied by its quantity. Because product prices are GST-inclusive, the merchandise subtotal SHALL also be GST-inclusive. The merchandise subtotal MUST NOT include any shipping charge.

#### Scenario: Subtotal of a multi-line cart

- **WHEN** a cart contains two units of a product priced at `A$20.00` and one unit of a product priced at `A$8.00`
- **THEN** the merchandise subtotal is `A$48.00`

#### Scenario: Subtotal excludes shipping

- **WHEN** a cart has a merchandise subtotal of `A$55.00` and a shipping charge of `A$5.99`
- **THEN** the merchandise subtotal remains `A$55.00`

### Requirement: Order total is the subtotal plus shipping

The order total SHALL be the merchandise subtotal plus the shipping charge. No tax SHALL be added to the order total, because product prices and the shipping charge are already GST-inclusive.

#### Scenario: Order total with a shipping charge

- **WHEN** the merchandise subtotal is `A$48.00` and the shipping charge is `A$5.99`
- **THEN** the order total is `A$53.99`

#### Scenario: Order total with shipping waived

- **WHEN** the merchandise subtotal is `A$72.00` and shipping is waived
- **THEN** the order total is `A$72.00`

#### Scenario: No tax line is added to the total

- **WHEN** a shopper views the pricing summary for any cart
- **THEN** the order total equals the merchandise subtotal plus the shipping charge
- **AND** no separate tax amount has been added on top

### Requirement: GST included in the order total is disclosed

The pricing summary SHALL disclose the amount of GST already contained within the order total, presented as an amount included rather than an amount added.

#### Scenario: GST is presented as included

- **WHEN** a shopper views the pricing summary for a cart with an order total of `A$72.00`
- **THEN** the summary discloses that the total includes GST of `A$6.55`
- **AND** the disclosure is worded as GST included in the total, not GST added to it

### Requirement: GST is derived by dividing the order total by eleven

Because prices are GST-inclusive at a rate of 10%, the GST contained in an amount SHALL be that amount divided by eleven. The GST figure MUST NOT be calculated as 10% of the GST-inclusive amount.

#### Scenario: GST on a seventy-two dollar total

- **WHEN** the order total is `A$72.00`
- **THEN** the GST disclosed is `A$6.55`
- **AND** the GST disclosed is not `A$7.20`

#### Scenario: GST on a sixty dollar total

- **WHEN** the order total is `A$60.00`
- **THEN** the GST disclosed is `A$5.45`

#### Scenario: GST on a fifty dollar product with shipping charged

- **WHEN** the merchandise subtotal is `A$50.00` and the shipping charge is `A$5.99`, giving an order total of `A$55.99`
- **THEN** the GST disclosed is `A$5.09`

### Requirement: GST is calculated once on the order total and rounded half up

The GST figure SHALL be calculated once, on the order total, and rounded half up to the nearest cent. It MUST NOT be calculated per cart line and summed, because the two methods can disagree.

#### Scenario: Rounding half up at the cent

- **WHEN** the order total is `A$65.98`, whose exact GST component is `A$5.99818...`
- **THEN** the GST disclosed is `A$6.00`

#### Scenario: Calculating once on the total rather than per line

- **WHEN** a cart contains three units of a product priced at `A$0.15`, giving a merchandise subtotal of `A$0.45`, with a shipping charge of `A$5.99` and an order total of `A$6.44`
- **THEN** the GST disclosed is `A$0.59`, being the order total divided by eleven and rounded half up
- **AND** the GST disclosed is not the sum of separately rounded per-line GST amounts

### Requirement: Pricing is recalculated whenever the cart changes

The merchandise subtotal, shipping charge, order total and disclosed GST SHALL be recalculated and redisplayed whenever the contents of the cart change, whether the change increases or decreases the cart's value.

#### Scenario: Adding an item updates every figure

- **WHEN** a shopper adds an item to a cart that already has a pricing summary displayed
- **THEN** the merchandise subtotal, shipping charge, order total and disclosed GST are all recalculated and redisplayed

#### Scenario: Reducing a quantity updates every figure

- **WHEN** a shopper reduces the quantity of a cart line
- **THEN** the merchandise subtotal, shipping charge, order total and disclosed GST are all recalculated and redisplayed

### Requirement: Monetary amounts are presented in Australian dollars

All monetary amounts SHALL be presented in Australian dollars to exactly two decimal places.

#### Scenario: Whole-dollar amount is shown with cents

- **WHEN** an order total is sixty dollars exactly
- **THEN** it is displayed as `A$60.00`
