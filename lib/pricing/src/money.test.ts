import { test, describe } from "node:test";
import assert from "node:assert/strict";

import { assertCents, dollarsToCents, formatAud, isCents } from "./index.ts";

describe("formatAud", () => {
  // specs/product-catalogue and specs/order-pricing fix the displayed form.
  test("always renders two decimal places", () => {
    assert.equal(formatAud(6000), "A$60.00");
    assert.equal(formatAud(599), "A$5.99");
    assert.equal(formatAud(6598), "A$65.98");
    assert.equal(formatAud(5399), "A$53.99");
  });

  test("pads cents below ten", () => {
    assert.equal(formatAud(6005), "A$60.05");
    assert.equal(formatAud(5), "A$0.05");
  });

  test("renders amounts under a dollar", () => {
    assert.equal(formatAud(59), "A$0.59");
    assert.equal(formatAud(0), "A$0.00");
  });

  test("renders the GST figures the specs disclose", () => {
    assert.equal(formatAud(491), "A$4.91");
    assert.equal(formatAud(509), "A$5.09");
    assert.equal(formatAud(545), "A$5.45");
    assert.equal(formatAud(600), "A$6.00");
    assert.equal(formatAud(655), "A$6.55");
  });

  test("refuses a fractional amount rather than rounding it silently", () => {
    assert.throws(() => formatAud(59.9), RangeError);
  });
});

describe("cents guards", () => {
  test("isCents accepts whole amounts and rejects fractions", () => {
    assert.equal(isCents(6000), true);
    assert.equal(isCents(0), true);
    assert.equal(isCents(59.9), false);
    assert.equal(isCents(Number.NaN), false);
    assert.equal(isCents(Number.POSITIVE_INFINITY), false);
  });

  test("assertCents returns the amount or throws with the label", () => {
    assert.equal(assertCents(599, "fee"), 599);
    assert.throws(() => assertCents(5.99, "fee"), /fee must be an integer number of cents/);
  });
});

describe("dollarsToCents", () => {
  test("converts authored dollar amounts without float drift", () => {
    assert.equal(dollarsToCents(5.99), 599);
    assert.equal(dollarsToCents(60), 6000);
    assert.equal(dollarsToCents(59.99), 5999);
    assert.equal(dollarsToCents(0.15), 15);
    // 19.99 * 100 is 1998.9999999999998 in binary floating point.
    assert.equal(dollarsToCents(19.99), 1999);
  });
});
