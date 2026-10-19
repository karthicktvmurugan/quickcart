# Shopping Cart Specification

## Purpose

Lets a shopper assemble and amend an intended order before committing to buy it, and preserves that cart between visits without requiring the shopper to create an account.

## Requirements

### Requirement: Shopper can add a product to the cart

A shopper SHALL be able to add an available product to their cart. Adding a product the cart already contains SHALL increase the quantity of the existing cart line rather than create a second line for the same product.

#### Scenario: Adding a product not yet in the cart

- **WHEN** a shopper adds a product their cart does not contain
- **THEN** the cart contains one line for that product with a quantity of one

#### Scenario: Adding a product the cart already contains

- **WHEN** a shopper adds a product their cart already contains at a quantity of one
- **THEN** the cart still contains a single line for that product
- **AND** that line's quantity is two

### Requirement: Shopper can change the quantity of a cart line

A shopper SHALL be able to set the quantity of any cart line. A quantity SHALL be a whole number of one or more. Setting a quantity to zero SHALL remove the line from the cart.

#### Scenario: Increasing a quantity

- **WHEN** a shopper sets a cart line's quantity to three
- **THEN** that line's quantity is three

#### Scenario: Setting a quantity to zero removes the line

- **WHEN** a shopper sets a cart line's quantity to zero
- **THEN** that line is removed from the cart

#### Scenario: Fractional and negative quantities are rejected

- **WHEN** a shopper attempts to set a cart line's quantity to a value that is not a whole number of one or more
- **THEN** the change is rejected
- **AND** the cart line's quantity is unchanged

### Requirement: Shopper can remove a cart line

A shopper SHALL be able to remove any line from their cart regardless of its quantity.

#### Scenario: Removing a line

- **WHEN** a shopper removes a cart line
- **THEN** the cart no longer contains that product

### Requirement: The cart persists for a guest shopper between visits

A cart SHALL be retained for a guest shopper without an account, and SHALL still be present when that shopper returns to the site in the same browser. A cart SHALL NOT be shared across different browsers or devices.

#### Scenario: Returning to the site in the same browser

- **WHEN** a shopper with items in their cart closes the site and later returns in the same browser
- **THEN** their cart contains the same lines and quantities as when they left

#### Scenario: Opening the site on a different device

- **WHEN** a shopper with items in their cart opens the site on a different device
- **THEN** the cart on that device is empty

#### Scenario: Browser data is cleared

- **WHEN** a shopper clears their browser data
- **THEN** their cart is empty
- **AND** no error is shown

### Requirement: An empty cart is presented as empty

When a cart contains no lines the shopper SHALL be told the cart is empty, and no pricing figures or shipping charge SHALL be shown.

#### Scenario: Viewing an empty cart

- **WHEN** a shopper views a cart containing no lines
- **THEN** the shopper is told the cart is empty
- **AND** no subtotal, shipping charge, order total or GST figure is displayed
