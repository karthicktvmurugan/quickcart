> **Review status:** confirmed (2026-11-29)

## References

- Story: `story-2.md`
- Design: `../../design.md`

## 1. Contract

- [x] 1.1 Add an optional promo code to the cart pricing request, a quote operation, and the optional discount and applied-code fields on the cart in the OpenAPI document; verify the document validates and the generated validators and client regenerate without errors.
- [x] 1.2 Verify the workspace typecheck passes after regeneration (`pnpm run typecheck`).

## 2. Pricing rule

- [x] 2.1 Add the SAVE5 rule to the pricing library: 5% of the undiscounted merchandise subtotal, rounded half up to the cent, with shipping still assessed on the undiscounted subtotal; verify tests show A$72.00 gives A$3.60 discount and A$68.40 total, and A$55.00 gives A$2.75 discount and A$5.99 shipping (A$58.24 total).
- [x] 2.2 Add a test that A$60.00 with SAVE5 still waives shipping and A$0.45 with SAVE5 gives a A$0.02 discount; verify the test passes.
- [x] 2.3 Normalise codes so matching ignores letter case and surrounding spaces; verify `save5` and ` SAVE5 ` both apply with a A$2.40 discount on a A$48.00 cart.

## 3. Cart pricing

- [x] 3.1 Pass an optional promo code through the cart view so the priced cart includes the applied code and discount, and omit both when no code applies; verify the cart endpoint response is unchanged when no code is sent.

## 4. Quote endpoint

- [x] 4.1 Add the stateless quote operation to the API server, returning the priced cart for a supplied code; verify a POST with SAVE5 on a A$72.00 cart returns discount 360 and total 6840.
- [x] 4.2 Verify the quote operation does not change the stored cart; verify the cart endpoint still shows no discount afterwards.

## 5. Checkout page

- [x] 5.1 Add a promo code field and an apply action to the checkout page that calls the quote operation; verify that entering SAVE5 on a A$72.00 cart updates the page.
- [x] 5.2 Show a discount line in the pricing summary only when a code is applied; verify the summary shows Discount A$3.60 and Total A$68.40, and that a cart with no code shows no discount line.
- [x] 5.3 Send the applied code with the total shown when placing the order; verify the order is placed at A$68.40 with the code in the request.
