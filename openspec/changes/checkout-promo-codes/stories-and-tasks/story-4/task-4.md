> **Review status:** confirmed (2026-11-29)

## References

- Story: `story-4.md`
- Design: `../../design.md`

## 1. Unknown codes

- [x] 1.1 Reject any code other than FREESHIP or SAVE5 with a stable reason code and a shopper-facing message saying the code is not valid; verify a WELCOME10 entry on a A$48.00 cart returns the rejection and the total stays A$53.99.
- [x] 1.2 Verify a rejected code leaves an applied SAVE5 in place with a A$2.40 discount on a A$48.00 cart.

## 2. Checkout page messages

- [x] 2.1 Show the rejection message on the checkout page for an unknown code; verify the message appears in the browser and the total is unchanged.

## 3. FREESHIP on qualifying carts

- [x] 3.1 Reject FREESHIP entered on a cart at or above A$60.00 with a message that shipping is already free, leaving the total unchanged; verify entering FREESHIP on a A$72.00 cart shows the message, and the total stays A$72.00. The rejection applies only on entry (see task 3.3 in story-3).
- [x] 3.2 Verify a rejected FREESHIP entry on a A$60.00 cart is also rejected, and that an applied FREESHIP is not removed by this rejection path; verify with the cart at A$62.00 after a FREESHIP code applied earlier.

## Open Questions & Unknowns

None
