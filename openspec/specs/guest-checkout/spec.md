# Guest Checkout Specification

## Purpose

Lets a shopper complete a purchase without creating an account, binding QuickCart to the price the shopper was shown and recording the order with the pricing and tax figures exactly as presented at the moment of purchase.

## Requirements

### Requirement: Purchase does not require an account

A shopper SHALL be able to complete a purchase without registering, signing in, or creating a password.

#### Scenario: Guest completes a purchase

- **WHEN** a shopper with items in their cart proceeds through checkout without an account
- **THEN** the order is placed successfully
- **AND** at no point is the shopper required to register or sign in

### Requirement: Contact and delivery details are collected at checkout

Because no account holds the shopper's details, checkout SHALL collect the shopper's name, email address and delivery address. An order MUST NOT be placed without them.

#### Scenario: Details supplied

- **WHEN** a shopper supplies their name, email address and delivery address at checkout
- **THEN** the order can be placed

#### Scenario: Details missing

- **WHEN** a shopper attempts to place an order without supplying their name, email address or delivery address
- **THEN** the order is not placed
- **AND** the shopper is told which details are required

### Requirement: The price shown at checkout is the price charged

The order total presented to the shopper immediately before they place the order SHALL be the amount recorded against that order. The amount MUST NOT change between presentation and placement without the shopper being shown the new figure and placing the order again.

#### Scenario: Price presented matches price recorded

- **WHEN** a shopper is shown an order total of `A$53.99` and places the order
- **THEN** the order is recorded with a total of `A$53.99`

#### Scenario: Cart changed since the total was presented

- **WHEN** the cart contents change after the order total was presented but before the order is placed
- **THEN** the order is not placed against the stale total
- **AND** the shopper is shown the recalculated total and must place the order again

### Requirement: The order records its full pricing snapshot

A placed order SHALL record the merchandise subtotal, the shipping charge applied, whether shipping was waived by the free-shipping threshold, the qualifying amount that determined that outcome, the order total, and the GST included in that total.

#### Scenario: Order placed with shipping charged

- **WHEN** a shopper places an order with a merchandise subtotal of `A$48.00` and a shipping charge of `A$5.99`
- **THEN** the order records a subtotal of `A$48.00`, a shipping charge of `A$5.99`, shipping not waived, a qualifying amount of `A$48.00`, a total of `A$53.99` and included GST of `A$4.91`

#### Scenario: Order placed with shipping waived

- **WHEN** a shopper places an order with a merchandise subtotal of `A$72.00` and shipping waived
- **THEN** the order records a subtotal of `A$72.00`, a shipping charge of `A$0.00`, shipping waived by the threshold, a qualifying amount of `A$72.00`, a total of `A$72.00` and included GST of `A$6.55`

### Requirement: The recorded GST figure is retained, not re-derived

The GST amount recorded against an order SHALL be the amount disclosed to the shopper at the time of purchase, and SHALL be retained on the order. It MUST NOT be recalculated when the order is later viewed, so that a change to the GST rate or to the rounding method cannot alter a past order's record.

#### Scenario: Viewing an order after a rate or rounding change

- **WHEN** an order recording included GST of `A$6.55` is viewed after the GST rate or rounding method has changed
- **THEN** the order still shows included GST of `A$6.55`

### Requirement: Shopper receives a confirmation carrying an order reference

On placing an order the shopper SHALL be shown a confirmation containing an order reference and the recorded pricing snapshot, including the GST included in the total. Because guests have no account, this confirmation SHALL be the shopper's record of the purchase.

#### Scenario: Confirmation is shown

- **WHEN** a shopper places an order
- **THEN** they are shown an order reference, the merchandise subtotal, the shipping charge, the order total and the GST included in that total

### Requirement: The cart is emptied after a successful purchase

Once an order is placed successfully the shopper's cart SHALL be emptied, so returning to the site does not present the purchased items as still pending.

#### Scenario: Cart after a successful order

- **WHEN** a shopper has placed an order successfully and returns to their cart
- **THEN** the cart is empty

#### Scenario: Cart after a failed order

- **WHEN** an attempt to place an order does not succeed
- **THEN** the shopper's cart is unchanged

### Requirement: Guests have no order history

Because no account exists, QuickCart SHALL NOT offer a guest shopper a list of their past orders.

#### Scenario: Guest looks for past orders

- **WHEN** a guest shopper who has placed an order browses the site
- **THEN** no order history is available to them
