> **Review status:** confirmed (2026-11-29)

## References

- Story: `story-1.md`
- Design: `../../design.md`

## 1. GST rounding

- [x] 1.1 Change GST on a total to round up to the nearest cent, using whole-cent arithmetic only; verify the pricing library tests pass for the A$65.98 (A$6.00), A$0.45 total with shipping (A$0.59) and A$72.00 (A$6.55) figures.
- [x] 1.2 Update the existing pricing test that asserts A$60.00 gives A$5.45 so it asserts A$5.46; verify the pricing library test run passes with no half-up expectations left.
- [x] 1.3 Add pricing tests for the A$50.00 with shipping case (A$5.09) and the A$48.00 with shipping case (A$4.91); verify both pass.

## 2. End-to-end check

- [x] 2.1 Restart the API server and request the cart for a A$60.00 subtotal; verify the returned GST figure is 546 cents.
- [x] 2.2 Open the checkout page with a A$60.00 cart in the browser; verify the summary shows GST of A$5.46 and the total is A$60.00.
