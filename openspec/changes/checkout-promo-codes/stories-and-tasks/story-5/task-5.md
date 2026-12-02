> **Review status:** confirmed (2026-11-29)

## References

- Story: `story-5.md`
- Design: `../../design.md`

## 1. Order record

- [x] 1.1 Add the optional promo code, discount and waiver source to the stored order pricing snapshot; verify the store accepts an order with these fields and an existing order without them still reads with a zero discount and no code.
- [x] 1.2 Record the code, discount and waiver source when an order is placed; verify a placed SAVE5 order on a A$72.00 cart stores code SAVE5, discount 360, total 6840 and GST 622.

## 2. Checkout request

- [x] 2.1 Accept the optional promo code in the checkout request, reprice with it, and keep the total check; verify a checkout with the correct total succeeds and a checkout sent with the total from before the code was applied returns the mismatch response.
- [x] 2.2 Return the code and discount in the order response; verify the response for a SAVE5 order includes both.

## 3. Confirmation

- [x] 3.1 Show the code, discount and total on the order confirmation page; verify a SAVE5 order shows Discount A$3.60 and Total A$68.40.
- [x] 3.2 Verify a FREESHIP order confirmation shows shipping A$0.00 with waiver by promo code; verify a threshold-waived order still shows its threshold waiver.

## Open Questions & Unknowns

None
