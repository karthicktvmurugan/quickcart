> **Review status:** confirmed (2026-11-27)

## Context

The proposal adds two promo codes at checkout, `FREESHIP` and `SAVE5`, with one code per order (see [proposal.md](proposal.md)). Today every total is produced by a single pricing function, the cart view and checkout both use it, and checkout rejects an order whose total no longer matches what the shopper saw. The design keeps that single source of truth and adds the code as an input to it, so the discounted total is priced the same way everywhere.

## Goals / Non-Goals

**Goals:**
- Price a cart with an optional promo code using the same pricing path as today.
- Let the shopper see the discounted total before placing the order, and keep the existing mismatch check working.
- Record the code and discount on the order, without changing how past orders read.
- Round GST up to the cent, as the order-pricing spec now requires.

**Non-Goals:**
- Storing a code on the cart. The promo code exists only for the duration of checkout.
- Any code management, usage tracking or expiry.
- Changing the free-shipping threshold or the standard fee.

## Solution Constraints

- **Pricing is pure and shared.** The pricing library has no storage or I/O and is used by the API and by the frontend display. The promo logic must stay in it.
- **Money is integer cents.** No floating-point arithmetic for discounts or GST. The 5% discount and round-up GST must be computed in whole cents.
- **Prices are read live.** Cart lines carry no stored price, so a discount is always computed from current prices at checkout.
- **Storage is a single JSON document.** Orders are stored as part of the document, and existing records lack the new fields. New fields must be optional.
- **The API contract is generated.** The OpenAPI document in the api-spec library generates the server validation and the React client. Contract changes start there.
- **Same-origin cookies.** Cart identity is an httpOnly cookie, so the new endpoint must be called through the same origin as the rest of the API.

## Solution Overview

Promo codes are validated statelessly. The checkout page sends the code it holds to a quote endpoint. The server reprices the current cart with that code and returns the discounted cart, or rejects the code with a reason. Nothing is written until the order is placed.

When the shopper places the order, the checkout request carries the code again along with the total they saw. The server reprices with the code, compares the total to `expectedTotalCents`, and records the order with the code and discount frozen on it.

The discount is applied to the merchandise subtotal, and the qualifying amount for the shipping threshold stays the undiscounted subtotal. Shipping is then determined as it is today, with `FREESHIP` able to waive the fee on a cart below the threshold. GST is computed once, on the final total, rounded up.

## Architecture

```mermaid
graph LR
    Shopper[Shopper] --> Checkout[Checkout page]
    Checkout -->|quote with code| QuoteRoute[Quote endpoint]
    Checkout -->|place order with code and total| CheckoutRoute[Checkout endpoint]
    QuoteRoute --> CartView[Cart view]
    CheckoutRoute --> CartView
    CartView --> Pricing[Pricing library: promo rules, shipping, GST]
    CartView --> Store[Store: products and cart lines]
    CheckoutRoute --> OrderStore[Store: place order with snapshot]
```

Responsibilities:
- **Pricing library:** owns the promo rules (which codes exist, what each does), the discount, the shipping outcome and GST. It is the only place these are computed.
- **Cart view:** loads the cart and live products, and passes the code to the pricing library. It holds no rules of its own.
- **Quote and checkout routes:** validate the request, return the rejection reason, and enforce the total check. They do no arithmetic.
- **Store:** persists the order with its pricing snapshot. It has no knowledge of promo rules.
- **Checkout page:** holds the code the shopper typed, shows the quote, and resends the code with the order.

Sequence for placing a discounted order:

```mermaid
sequenceDiagram
    participant S as Shopper
    participant C as Checkout page
    participant A as API
    participant P as Pricing library
    S->>C: enters SAVE5 and applies
    C->>A: quote(code SAVE5)
    A->>P: price cart with code
    P-->>A: discounted cart
    A-->>C: discounted cart
    C-->>S: shows discount and total
    S->>C: places order
    C->>A: checkout(code SAVE5, expected total)
    A->>P: price cart with code
    alt total matches
        A->>A: record order with code and discount
        A-->>C: order placed
    else total differs
        A-->>C: 409 with recalculated cart
    end
```

## Data Model Impact

- **Order pricing snapshot** gains three optional fields: the applied promo code, the discount amount, and the source of any shipping waiver (threshold or promo code).
- **Existing orders** have none of these fields. They are read as no code, a zero discount, and a threshold waiver or no waiver as recorded today.
- **No backfill.** Stored GST figures on existing orders are kept, as the order-pricing spec requires.
- **Cart record** is unchanged. The code is never stored on it.

## API Contract Changes

- **New quote operation** (stateless): takes an optional promo code and returns the priced cart, including the applied code and discount. A rejected code returns an error with a stable reason code and a shopper-facing message. A cart with no code returns the same result as today.
- **Checkout operation** gains an optional promo code in its request. Its total check and its response are unchanged apart from the new order fields.
- **Cart view** gains the applied code and discount, both optional. Absent when no code applies.
- **Order** gains the applied code and discount, both optional.

The contract change is made in the OpenAPI document, and the server and client are regenerated from it.

## Non-Functional Requirements

- **Consistency:** the total the shopper sees, the total checked at placement and the total recorded come from the same pricing path, so they cannot disagree.
- **Performance:** quoting reads the cart and product list once, as the cart view does today. No new storage round trips.
- **Security:** the promo code is untrusted input. It is matched against a fixed set of known codes, never echoed back into a query, and never trusted for amounts. Discounts are always computed server-side.
- **Reliability:** an order either records its code and discount with its total, or is not placed. There is no partial state, because placement is a single write.

## Decisions

1. **Stateless quote endpoint, not a cart field.** Keeps the cart unchanged and matches the decision that codes live only at checkout. Alternative rejected: storing the code on the cart, which would make a code survive visits.
2. **Code sent again with the order.** The server cannot know which code the shopper applied unless it is sent, and this keeps the total check exact. Alternative rejected: placing the order against a server-held quote, which would need state.
3. **Discount applied to the subtotal, threshold on the undiscounted subtotal.** Matches the spec, so `SAVE5` never removes free shipping.
4. **GST rounded up using integer arithmetic.** Avoids floating-point drift, and matches the order-pricing spec. Alternative rejected: keeping half up, which the spec change replaces.
5. **Optional fields rather than a document version bump.** Existing records remain valid without a migration. Proposed default; see open questions.

## Trade-offs & New Patterns

- **Trade-off:** the shopper resends the code on every quote and order. This costs one field, and removes server state.
- **Trade-off:** rejected codes return errors rather than a successful response with a flag. This makes the rejection visible to any client, at the cost of the client handling an error path.
- **Pattern:** a single priced-cart function takes optional promo input. This extends the existing pattern rather than introducing a new one.
- **Organisational pattern:** none confirmed. Default used: the existing pricing-library pattern in this repo. Please confirm at review.

## Risks

- **Risk:** the total shown and the total charged differ because the quote and checkout price with different code inputs. → **Mitigation:** both call the same priced-cart path, and the total check rejects any mismatch.
- **Risk:** a GST rounding change alters figures the shopper sees for the same cart. → **Mitigation:** the change is marked BREAKING in the proposal, and recorded orders keep their stored figures.
- **Risk:** the code field is used to probe for codes. → **Mitigation:** only two codes exist, and a rejection reveals nothing beyond "not valid" or "already free".

## Migration Plan

- **Deploy:** regenerate the client and server from the updated OpenAPI document, then deploy the API and the frontend together, since the checkout page depends on the new quote operation.
- **Data:** no migration. The new fields are optional.
- **Rollback:** remove the quote and checkout promo fields. Orders written with the new fields remain readable because the fields are optional. GST rounding reverts with the pricing library, and stored GST on orders placed during the change stays as recorded.

## Traceability

| Spec requirement / scenario | Design element |
|---|---|
| promo-codes: Only one promo code applies per order | Single code input to the priced-cart path (Solution Overview) |
| promo-codes: SAVE5 takes five percent off the merchandise subtotal | Pricing library discount rule, applied to the subtotal (Architecture) |
| promo-codes: SAVE5 does not lower the qualifying amount | Threshold assessed on the undiscounted subtotal (Decision 3) |
| promo-codes: FREESHIP waives shipping below the threshold | Pricing library shipping outcome with promo waiver (Architecture) |
| promo-codes: FREESHIP rejected at or above the threshold | Quote endpoint rejection with a reason code (API Contract Changes) |
| promo-codes: FREESHIP stays applied when the cart later qualifies | Code resent with each quote; no stored state (Decision 1) |
| promo-codes: Promo codes are matched case-insensitively | Normalised matching before the rule lookup (Solution Overview) |
| promo-codes: Unrecognised codes are rejected | Quote endpoint rejection reason (API Contract Changes) |
| promo-codes: Discounted total shown before placing | Quote endpoint and checkout page display (Sequence diagram) |
| order-pricing: Order total is subtotal less discount plus shipping | Pricing library total calculation (Architecture) |
| order-pricing: GST derived by dividing by eleven | Unchanged rule, applied to the discounted total (Solution Overview) |
| order-pricing: GST calculated once and rounded up | Integer round-up on the final total (Decision 4) |
| guest-checkout: Order records its full pricing snapshot | Optional snapshot fields (Data Model Impact) |
| guest-checkout: Price shown is price charged | Total check on checkout with code resent (Sequence diagram) |
| guest-checkout: Recorded GST figure retained | No backfill of stored figures (Data Model Impact) |

## Open Questions & Unknowns

| # | Question / Unknown | Status (open/resolved) | User's answer | Date |
|---|---|---|---|---|
| 1 | Should a rejected code return an error response (proposed: error with reason code) or a successful response with a rejection flag? | resolved | Approved as proposed: error with reason code (design approved). | 2026-11-27 |
| 2 | Is there an organisational pattern to follow for promo rules, or is the existing pricing-library pattern acceptable? | resolved | Approved as proposed: existing pricing-library pattern (design approved). | 2026-11-27 |
| 3 | Keep the document version at 1 with optional fields, or bump it? | resolved | Approved as proposed: keep version 1, optional fields (design approved). | 2026-11-27 |
