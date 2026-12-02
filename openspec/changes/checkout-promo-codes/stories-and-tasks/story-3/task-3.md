> **Review status:** confirmed (2026-11-29)

## References

- Story: `story-3.md`
- Design: `../../design.md`

## 1. FREESHIP pricing rule

- [x] 1.1 Add the FREESHIP rule to the pricing library: on a cart below A$60.00 the standard fee is waived and the discount is zero; verify a A$48.00 cart gives shipping A$0.00 and total A$48.00.
- [x] 1.2 Verify a FREESHIP waiver is recorded as a promo waiver, distinct from a threshold waiver, in the priced cart; verify the test for the A$48.00 cart checks the waiver source.

## 2. Replacing a code

- [x] 2.1 Ensure a shopper can apply a second code in place of the first, so only one code is active; verify a cart with SAVE5 applied then FREESHIP applied shows no discount and shipping A$0.00.

## 3. Applied code persistence

- [x] 3.3 Keep an applied FREESHIP code in place when the cart later reaches A$60.00, and make the rejection apply only when the code is entered; verify a A$48.00 cart with FREESHIP applied, after items are added to A$62.00, keeps shipping at A$0.00 and total A$62.00, and that entering FREESHIP directly on the A$62.00 cart is rejected (task 3.1 in story-4).

## Open Questions & Unknowns

| # | Question / Unknown | Status (open/resolved) | User's answer | Date |
|---|---|---|---|---|
| 1 | FREESHIP entered on a cart at or above A$60.00 is rejected only on entry; an applied code stays applied when the cart later qualifies. | resolved | Yes, use the held FREESHIP option | 2026-11-29 |
