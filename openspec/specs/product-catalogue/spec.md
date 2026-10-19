# Product Catalogue Specification

## Purpose

Presents the products QuickCart offers for sale, each with a GST-inclusive price in Australian dollars and a clear availability state, so a shopper can decide what to buy before building a cart.

## Requirements

### Requirement: Products are presented with a name and a price

The catalogue SHALL present each product for sale with a name and a price. Prices SHALL be expressed in Australian dollars to two decimal places and SHALL be inclusive of GST.

#### Scenario: Shopper views the catalogue

- **WHEN** a shopper opens the catalogue
- **THEN** each available product is listed with its name and its GST-inclusive price in AUD

#### Scenario: Price is displayed to two decimal places

- **WHEN** a product's price is sixty dollars exactly
- **THEN** the catalogue displays it as `A$60.00`, not `A$60` or `A$60.0`

### Requirement: Prices are disclosed as GST-inclusive

The catalogue SHALL make clear that displayed prices already include GST, so a shopper does not expect tax to be added later.

#### Scenario: Shopper is told prices include GST

- **WHEN** a shopper views the catalogue
- **THEN** the catalogue states that prices include GST

### Requirement: Availability is visible and enforced

Each product SHALL carry an availability state. A product that is unavailable SHALL be shown as unavailable and MUST NOT be added to a cart.

#### Scenario: Available product can be added

- **WHEN** a shopper adds an available product to their cart
- **THEN** the product is added

#### Scenario: Unavailable product is marked and cannot be added

- **WHEN** a product is unavailable
- **THEN** the catalogue shows it as unavailable
- **AND** the shopper cannot add it to their cart

### Requirement: Every catalogue product is taxed at the standard rate

All products SHALL be treated as taxable at 10% GST. The catalogue MUST NOT offer GST-free or differently rated products under this capability.

#### Scenario: A product's GST rate is the standard rate

- **WHEN** any product in the catalogue is priced
- **THEN** its price is understood to include GST at 10%
