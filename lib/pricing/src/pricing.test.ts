import { test, describe } from "node:test";
import assert from "node:assert/strict";

import {
  FREE_SHIPPING_THRESHOLD_CENTS,
  STANDARD_SHIPPING_FEE_CENTS,
  gstIncludedInTotal,
  merchandiseSubtotal,
  priceCart,
  shippingCharge,
  shortfall,
} from "./index.ts";

describe("policy constants", () => {
  test("threshold is A$60.00 and the standard fee is A$5.99", () => {
    assert.equal(FREE_SHIPPING_THRESHOLD_CENTS, 6000);
    assert.equal(STANDARD_SHIPPING_FEE_CENTS, 599);
  });
});

describe("merchandise subtotal", () => {
  // specs/order-pricing: "Subtotal of a multi-line cart"
  test("sums unit price times quantity across lines", () => {
    const subtotal = merchandiseSubtotal([
      { unitPriceCents: 2000, quantity: 2 },
      { unitPriceCents: 800, quantity: 1 },
    ]);
    assert.equal(subtotal, 4800);
  });

  test("an empty cart has a subtotal of zero", () => {
    assert.equal(merchandiseSubtotal([]), 0);
  });

  test("rejects a fractional price rather than pricing it", () => {
    assert.throws(() => merchandiseSubtotal([{ unitPriceCents: 19.99, quantity: 1 }]), RangeError);
  });

  test("rejects quantities that are not whole numbers of one or more", () => {
    assert.throws(() => merchandiseSubtotal([{ unitPriceCents: 2000, quantity: 0 }]), RangeError);
    assert.throws(() => merchandiseSubtotal([{ unitPriceCents: 2000, quantity: 1.5 }]), RangeError);
    assert.throws(() => merchandiseSubtotal([{ unitPriceCents: 2000, quantity: -1 }]), RangeError);
  });
});

// Task 1.3 -- every worked figure fixed by specs/order-pricing.
describe("GST disclosed on the order total", () => {
  test("a A$48.00 cart with shipping charged totals A$53.99 including A$4.91 GST", () => {
    const pricing = priceCart([
      { unitPriceCents: 2000, quantity: 2 },
      { unitPriceCents: 800, quantity: 1 },
    ]);
    assert.equal(pricing.merchandiseSubtotalCents, 4800);
    assert.equal(pricing.shippingChargeCents, 599);
    assert.equal(pricing.orderTotalCents, 5399);
    assert.equal(pricing.gstIncludedCents, 491);
  });

  test("a total of A$55.99 includes A$5.09 GST", () => {
    assert.equal(gstIncludedInTotal(5599), 509);
  });

  test("a total of A$60.00 includes A$5.45 GST", () => {
    assert.equal(gstIncludedInTotal(6000), 545);
  });

  test("a total of A$65.98 includes A$6.00 GST", () => {
    assert.equal(gstIncludedInTotal(6598), 600);
  });

  test("a total of A$72.00 includes A$6.55 GST", () => {
    assert.equal(gstIncludedInTotal(7200), 655);
  });
});

// Task 1.4 -- specs/order-pricing: "Calculating once on the total rather than per line".
describe("GST is calculated once on the total, not per line", () => {
  test("three units at A$0.15 with shipping give A$0.59, not the A$0.57 of per-line rounding", () => {
    const pricing = priceCart([{ unitPriceCents: 15, quantity: 3 }]);

    assert.equal(pricing.merchandiseSubtotalCents, 45);
    assert.equal(pricing.shippingChargeCents, 599);
    assert.equal(pricing.orderTotalCents, 644);
    assert.equal(pricing.gstIncludedCents, 59);

    // What summing separately rounded per-line amounts would have produced.
    const perLineSummed = gstIncludedInTotal(15) * 3 + gstIncludedInTotal(599);
    assert.equal(perLineSummed, 57);
    assert.notEqual(pricing.gstIncludedCents, perLineSummed);
  });
});

// Task 1.5 -- specs/order-pricing: "GST is derived by dividing the order total by eleven".
describe("GST is the total divided by eleven, not ten per cent of it", () => {
  test("a A$72.00 total discloses A$6.55, not A$7.20", () => {
    assert.equal(gstIncludedInTotal(7200), 655);
    assert.notEqual(gstIncludedInTotal(7200), 720);
  });

  test("the disclosed GST reconciles against its pre-tax base", () => {
    // A$65.45 base plus A$6.55 GST is A$72.00.
    const total = 7200;
    const gst = gstIncludedInTotal(total);
    assert.equal(total - gst, 6545);
  });
});

// Task 1.6 -- specs/shipping-charges boundary behaviour.
describe("the free-shipping boundary", () => {
  test("one cent below the threshold is charged the standard fee", () => {
    assert.equal(shippingCharge(5999), 599);
  });

  test("exactly at the threshold qualifies", () => {
    assert.equal(shippingCharge(6000), 0);
  });

  test("above the threshold qualifies", () => {
    assert.equal(shippingCharge(7200), 0);
  });

  test("shortfall counts down to the threshold and clears on qualifying", () => {
    assert.equal(shortfall(4800), 1200);
    assert.equal(shortfall(5000), 1000);
    assert.equal(shortfall(5999), 1);
    assert.equal(shortfall(6000), null);
    assert.equal(shortfall(7200), null);
  });
});

// Task 1.7 -- specs/shipping-charges: "Shipping does not help an order qualify".
describe("shipping never counts toward the qualifying amount", () => {
  test("a A$55.00 cart totals A$60.99 yet is still charged shipping", () => {
    const pricing = priceCart([{ unitPriceCents: 5500, quantity: 1 }]);

    assert.equal(pricing.qualifyingAmountCents, 5500);
    assert.equal(pricing.shippingChargeCents, 599);
    assert.equal(pricing.orderTotalCents, 6099);
    assert.equal(pricing.shippingWaived, false);
    assert.equal(pricing.shortfallToFreeShippingCents, 500);
  });
});

describe("priceCart", () => {
  test("a qualifying cart reports free shipping and no shortfall", () => {
    const pricing = priceCart([{ unitPriceCents: 7200, quantity: 1 }]);

    assert.deepEqual(pricing, {
      merchandiseSubtotalCents: 7200,
      qualifyingAmountCents: 7200,
      shippingChargeCents: 0,
      shippingWaived: true,
      orderTotalCents: 7200,
      gstIncludedCents: 655,
      shortfallToFreeShippingCents: null,
      isEmpty: false,
    });
  });

  test("a cart at exactly the threshold pays A$60.00 all in", () => {
    const pricing = priceCart([{ unitPriceCents: 3000, quantity: 2 }]);

    assert.equal(pricing.qualifyingAmountCents, 6000);
    assert.equal(pricing.shippingChargeCents, 0);
    assert.equal(pricing.orderTotalCents, 6000);
    assert.equal(pricing.gstIncludedCents, 545);
    assert.equal(pricing.shippingWaived, true);
    assert.equal(pricing.shortfallToFreeShippingCents, null);
  });

  test("the A$50.00 cart needs A$10.00 more, and GST is unaffected by the gap", () => {
    const pricing = priceCart([{ unitPriceCents: 5000, quantity: 1 }]);

    assert.equal(pricing.shortfallToFreeShippingCents, 1000);
    assert.equal(pricing.orderTotalCents, 5599);
    assert.equal(pricing.gstIncludedCents, 509);
  });

  test("the discontinuity: one cent short costs A$5.98 more than qualifying", () => {
    const short = priceCart([{ unitPriceCents: 5999, quantity: 1 }]);
    const qualifying = priceCart([{ unitPriceCents: 6000, quantity: 1 }]);

    assert.equal(short.orderTotalCents, 6598);
    assert.equal(qualifying.orderTotalCents, 6000);
    assert.equal(short.orderTotalCents - qualifying.orderTotalCents, 598);
  });

  test("an empty cart carries no shipping charge and no figures to render", () => {
    const pricing = priceCart([]);

    assert.equal(pricing.isEmpty, true);
    assert.equal(pricing.merchandiseSubtotalCents, 0);
    assert.equal(pricing.shippingChargeCents, 0);
    assert.equal(pricing.orderTotalCents, 0);
    assert.equal(pricing.gstIncludedCents, 0);
    assert.equal(pricing.shortfallToFreeShippingCents, null);
    assert.equal(pricing.shippingWaived, false);
  });

  test("the subtotal never absorbs the shipping charge", () => {
    const pricing = priceCart([{ unitPriceCents: 5500, quantity: 1 }]);
    assert.equal(pricing.merchandiseSubtotalCents, 5500);
    assert.equal(pricing.orderTotalCents, pricing.merchandiseSubtotalCents + pricing.shippingChargeCents);
  });

  test("no tax is added on top of subtotal plus shipping", () => {
    for (const subtotal of [1, 45, 4800, 5500, 5999, 6000, 7200, 123456]) {
      const pricing = priceCart([{ unitPriceCents: subtotal, quantity: 1 }]);
      assert.equal(pricing.orderTotalCents, pricing.merchandiseSubtotalCents + pricing.shippingChargeCents);
      assert.ok(pricing.gstIncludedCents < pricing.orderTotalCents);
    }
  });
});
