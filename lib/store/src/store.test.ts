import { test, describe, afterEach } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { QuickCartStore, SEED_PRODUCTS, StoreError, newCartToken } from "./index.ts";
import type { OrderLineRecord, OrderPricingSnapshot } from "./index.ts";

const temporaryDirectories: string[] = [];

async function freshStore(): Promise<{ store: QuickCartStore; filePath: string }> {
  const directory = await mkdtemp(join(tmpdir(), "quickcart-store-"));
  temporaryDirectories.push(directory);
  const filePath = join(directory, ".data", "quickcart.json");
  return { store: await QuickCartStore.open(filePath), filePath };
}

afterEach(async () => {
  while (temporaryDirectories.length > 0) {
    const directory = temporaryDirectories.pop();
    if (directory) {
      await rm(directory, { recursive: true, force: true });
    }
  }
});

function priceOf(id: string): number {
  const product = SEED_PRODUCTS.find((candidate) => candidate.id === id);
  assert.ok(product, `seed catalogue is missing "${id}"`);
  return product.priceCents;
}

// Task 2.1 -- persistence: atomic writes, serialised mutations, round trip.
describe("persistence", () => {
  test("seeds the document when no data file exists", async () => {
    const { store, filePath } = await freshStore();

    const products = await store.listProducts();
    assert.equal(products.length, SEED_PRODUCTS.length);

    const onDisk = JSON.parse(await readFile(filePath, "utf8"));
    assert.equal(onDisk.version, 1);
    assert.equal(onDisk.nextOrderSequence, 1);
    assert.deepEqual(onDisk.carts, []);
    assert.deepEqual(onDisk.orders, []);
  });

  test("a store reopened from disk returns exactly what was written", async () => {
    const { store, filePath } = await freshStore();
    const token = newCartToken();

    await store.addLine(token, "merino-wool-socks", 2);
    await store.addLine(token, "beeswax-food-wrap");
    const before = await store.getCart(token);

    const reopened = await QuickCartStore.open(filePath);
    const after = await reopened.getCart(token);

    assert.deepEqual(after, before);
    assert.deepEqual(after.lines, [
      { productId: "merino-wool-socks", quantity: 2 },
      { productId: "beeswax-food-wrap", quantity: 1 },
    ]);
  });

  test("a rejected mutation leaves both memory and disk untouched", async () => {
    const { store, filePath } = await freshStore();
    const token = newCartToken();
    await store.addLine(token, "merino-wool-socks");

    const diskBefore = await readFile(filePath, "utf8");

    await assert.rejects(() => store.addLine(token, "limited-edition-print"), StoreError);

    assert.equal(await readFile(filePath, "utf8"), diskBefore);
    assert.deepEqual((await store.getCart(token)).lines, [{ productId: "merino-wool-socks", quantity: 1 }]);
  });

  test("concurrent mutations are serialised rather than losing updates", async () => {
    const { store } = await freshStore();
    const token = newCartToken();

    await Promise.all(Array.from({ length: 10 }, () => store.addLine(token, "ginger-beer")));

    const cart = await store.getCart(token);
    assert.equal(cart.lines.length, 1);
    assert.equal(cart.lines[0].quantity, 10);
  });

  test("reads are detached, so a caller cannot mutate stored state through them", async () => {
    const { store } = await freshStore();
    const token = newCartToken();
    await store.addLine(token, "merino-wool-socks");

    const cart = await store.getCart(token);
    cart.lines[0].quantity = 999;
    cart.lines.push({ productId: "ginger-beer", quantity: 5 });

    const reread = await store.getCart(token);
    assert.deepEqual(reread.lines, [{ productId: "merino-wool-socks", quantity: 1 }]);
  });

  test("no temporary files are left behind", async () => {
    const { store, filePath } = await freshStore();
    await store.addLine(newCartToken(), "ginger-beer");

    const { readdir } = await import("node:fs/promises");
    const entries = await readdir(join(filePath, ".."));
    assert.deepEqual(entries, ["quickcart.json"]);
  });
});

// Task 2.2 -- the seeded catalogue reaches every figure the specs fix.
describe("seeded catalogue", () => {
  test("lists the seeded products", async () => {
    const { store } = await freshStore();
    const products = await store.listProducts();
    assert.deepEqual(
      products.map((product) => product.id),
      SEED_PRODUCTS.map((product) => product.id),
    );
  });

  test("includes at least one unavailable product", async () => {
    const { store } = await freshStore();
    const products = await store.listProducts();
    const unavailable = products.filter((product) => !product.available);
    assert.ok(unavailable.length >= 1);
  });

  test("every price is a whole number of cents", async () => {
    const { store } = await freshStore();
    for (const product of await store.listProducts()) {
      assert.ok(Number.isSafeInteger(product.priceCents), `${product.id} price is not integer cents`);
    }
  });

  test("a cart of exactly A$60.00 is reachable", () => {
    assert.equal(priceOf("kangaroo-paw-tote") * 2, 6000);
  });

  test("a cart of exactly A$59.99 is reachable", () => {
    assert.equal(priceOf("macadamia-shortbread"), 5999);
  });

  test("the other spec figures are reachable from real products", () => {
    // A$48.00 -> A$53.99 total, A$4.91 GST
    assert.equal(priceOf("merino-wool-socks") * 2 + priceOf("beeswax-food-wrap"), 4800);
    // A$50.00 -> A$10.00 shortfall
    assert.equal(priceOf("wattle-seed-coffee"), 5000);
    // A$55.00 -> A$60.99 total yet still charged shipping
    assert.equal(priceOf("merino-wool-socks") * 2 + priceOf("lemon-myrtle-tea"), 5500);
    // A$62.00, dropping to A$58.00 once the A$4.00 line is removed
    assert.equal(priceOf("wattle-seed-coffee") + priceOf("beeswax-food-wrap") + priceOf("ginger-beer"), 6200);
    assert.equal(priceOf("wattle-seed-coffee") + priceOf("beeswax-food-wrap"), 5800);
    assert.equal(priceOf("ginger-beer"), 400);
    // A$72.00 -> free shipping, A$6.55 GST
    assert.equal(priceOf("sunburnt-country-candle"), 7200);
    // Three 15c units -> the per-line versus total GST rounding case
    assert.equal(priceOf("coastal-sea-salt") * 3, 45);
  });
});

// Task 2.3 -- cart records and the one-line-per-product invariant.
describe("cart operations", () => {
  test("an unknown token reads as an empty cart", async () => {
    const { store } = await freshStore();
    const cart = await store.getCart("never-seen-before");
    assert.deepEqual(cart, { token: "never-seen-before", lines: [] });
  });

  test("adding the same product twice leaves one line of quantity two", async () => {
    const { store } = await freshStore();
    const token = newCartToken();

    await store.addLine(token, "merino-wool-socks");
    const cart = await store.addLine(token, "merino-wool-socks");

    assert.equal(cart.lines.length, 1);
    assert.deepEqual(cart.lines, [{ productId: "merino-wool-socks", quantity: 2 }]);
  });

  test("adding an explicit quantity accumulates onto the existing line", async () => {
    const { store } = await freshStore();
    const token = newCartToken();

    await store.addLine(token, "ginger-beer", 3);
    const cart = await store.addLine(token, "ginger-beer", 4);

    assert.deepEqual(cart.lines, [{ productId: "ginger-beer", quantity: 7 }]);
  });

  test("an unavailable product cannot be added", async () => {
    const { store } = await freshStore();
    const token = newCartToken();

    await assert.rejects(
      () => store.addLine(token, "limited-edition-print"),
      (error: StoreError) => error.code === "product_unavailable",
    );
    assert.deepEqual((await store.getCart(token)).lines, []);
  });

  test("an unknown product cannot be added", async () => {
    const { store } = await freshStore();
    await assert.rejects(
      () => store.addLine(newCartToken(), "no-such-product"),
      (error: StoreError) => error.code === "unknown_product",
    );
  });

  test("quantities that are not whole numbers of one or more are rejected", async () => {
    const { store } = await freshStore();
    const token = newCartToken();

    for (const quantity of [0, -1, 1.5, Number.NaN]) {
      await assert.rejects(
        () => store.addLine(token, "ginger-beer", quantity),
        (error: StoreError) => error.code === "invalid_quantity",
      );
    }
    assert.deepEqual((await store.getCart(token)).lines, []);
  });

  test("setting a quantity replaces it", async () => {
    const { store } = await freshStore();
    const token = newCartToken();
    await store.addLine(token, "ginger-beer", 2);

    const cart = await store.setLineQuantity(token, "ginger-beer", 5);
    assert.deepEqual(cart.lines, [{ productId: "ginger-beer", quantity: 5 }]);
  });

  test("setting a quantity to zero removes the line", async () => {
    const { store } = await freshStore();
    const token = newCartToken();
    await store.addLine(token, "ginger-beer");
    await store.addLine(token, "merino-wool-socks");

    const cart = await store.setLineQuantity(token, "ginger-beer", 0);
    assert.deepEqual(cart.lines, [{ productId: "merino-wool-socks", quantity: 1 }]);
  });

  test("a fractional or negative quantity cannot be set", async () => {
    const { store } = await freshStore();
    const token = newCartToken();
    await store.addLine(token, "ginger-beer", 2);

    for (const quantity of [-1, 1.5]) {
      await assert.rejects(
        () => store.setLineQuantity(token, "ginger-beer", quantity),
        (error: StoreError) => error.code === "invalid_quantity",
      );
    }
    assert.deepEqual((await store.getCart(token)).lines, [{ productId: "ginger-beer", quantity: 2 }]);
  });

  test("removing a line removes it", async () => {
    const { store } = await freshStore();
    const token = newCartToken();
    await store.addLine(token, "ginger-beer", 4);
    await store.addLine(token, "merino-wool-socks");

    const cart = await store.removeLine(token, "ginger-beer");
    assert.deepEqual(cart.lines, [{ productId: "merino-wool-socks", quantity: 1 }]);
  });

  test("operating on a line the cart does not hold is rejected", async () => {
    const { store } = await freshStore();
    const token = newCartToken();
    await store.addLine(token, "ginger-beer");

    await assert.rejects(
      () => store.removeLine(token, "merino-wool-socks"),
      (error: StoreError) => error.code === "unknown_cart_line",
    );
    await assert.rejects(
      () => store.setLineQuantity(token, "merino-wool-socks", 2),
      (error: StoreError) => error.code === "unknown_cart_line",
    );
  });

  test("carts are isolated from one another", async () => {
    const { store } = await freshStore();
    const mine = newCartToken();
    const theirs = newCartToken();

    await store.addLine(mine, "ginger-beer", 2);
    await store.addLine(theirs, "merino-wool-socks");

    assert.deepEqual((await store.getCart(mine)).lines, [{ productId: "ginger-beer", quantity: 2 }]);
    assert.deepEqual((await store.getCart(theirs)).lines, [{ productId: "merino-wool-socks", quantity: 1 }]);
  });
});

// Task 2.4 -- order records, references, and the frozen snapshot.
describe("orders", () => {
  const pricing: OrderPricingSnapshot = {
    merchandiseSubtotalCents: 4800,
    qualifyingAmountCents: 4800,
    shippingChargeCents: 599,
    shippingWaived: false,
    orderTotalCents: 5399,
    gstIncludedCents: 491,
  };

  const lines: OrderLineRecord[] = [
    { productId: "merino-wool-socks", productName: "Merino Wool Socks", unitPriceCents: 2000, quantity: 2 },
    { productId: "beeswax-food-wrap", productName: "Beeswax Food Wrap", unitPriceCents: 800, quantity: 1 },
  ];

  const contact = {
    name: "Jo Shopper",
    email: "jo@example.com",
    deliveryAddress: "12 Wattle Street, Carlton VIC 3053",
  };

  test("references are human-readable and increment", async () => {
    const { store } = await freshStore();

    const first = await store.placeOrder({
      token: newCartToken(),
      contact,
      lines,
      pricing,
      placedAt: "2026-09-09T00:00:00.000Z",
    });
    const second = await store.placeOrder({
      token: newCartToken(),
      contact,
      lines,
      pricing,
      placedAt: "2026-09-09T00:01:00.000Z",
    });

    assert.equal(first.reference, "QC-00001");
    assert.equal(second.reference, "QC-00002");
  });

  test("a persisted order reads back with every figure unchanged", async () => {
    const { store, filePath } = await freshStore();
    const token = newCartToken();
    await store.addLine(token, "merino-wool-socks", 2);
    await store.addLine(token, "beeswax-food-wrap");

    const placed = await store.placeOrder({
      token,
      contact,
      lines,
      pricing,
      placedAt: "2026-09-09T00:00:00.000Z",
    });

    const reopened = await QuickCartStore.open(filePath);
    const readBack = await reopened.findOrder(placed.reference);

    assert.deepEqual(readBack, placed);
    assert.deepEqual(readBack?.pricing, pricing);
    assert.equal(readBack?.pricing.gstIncludedCents, 491);
    assert.equal(readBack?.pricing.shippingWaived, false);
    assert.equal(readBack?.contact.email, "jo@example.com");
    assert.deepEqual(readBack?.lines, lines);
  });

  test("a waived-shipping order records why it was free", async () => {
    const { store } = await freshStore();
    const waived: OrderPricingSnapshot = {
      merchandiseSubtotalCents: 7200,
      qualifyingAmountCents: 7200,
      shippingChargeCents: 0,
      shippingWaived: true,
      orderTotalCents: 7200,
      gstIncludedCents: 655,
    };

    const order = await store.placeOrder({
      token: newCartToken(),
      contact,
      lines: [
        {
          productId: "sunburnt-country-candle",
          productName: "Sunburnt Country Candle",
          unitPriceCents: 7200,
          quantity: 1,
        },
      ],
      pricing: waived,
      placedAt: "2026-09-09T00:00:00.000Z",
    });

    assert.equal(order.pricing.shippingWaived, true);
    assert.equal(order.pricing.shippingChargeCents, 0);
    assert.equal(order.pricing.qualifyingAmountCents, 7200);
  });

  test("placing an order empties that cart and leaves others alone", async () => {
    const { store } = await freshStore();
    const mine = newCartToken();
    const theirs = newCartToken();
    await store.addLine(mine, "merino-wool-socks", 2);
    await store.addLine(theirs, "ginger-beer");

    await store.placeOrder({ token: mine, contact, lines, pricing, placedAt: "2026-09-09T00:00:00.000Z" });

    assert.deepEqual((await store.getCart(mine)).lines, []);
    assert.deepEqual((await store.getCart(theirs)).lines, [{ productId: "ginger-beer", quantity: 1 }]);
  });

  test("an order cannot be placed with no lines", async () => {
    const { store } = await freshStore();
    await assert.rejects(
      () =>
        store.placeOrder({
          token: newCartToken(),
          contact,
          lines: [],
          pricing,
          placedAt: "2026-09-09T00:00:00.000Z",
        }),
      (error: StoreError) => error.code === "empty_cart",
    );
  });

  test("an unknown reference finds nothing", async () => {
    const { store } = await freshStore();
    assert.equal(await store.findOrder("QC-99999"), undefined);
  });

  // Task 6.6 -- the recorded GST figure is served as stored, not recomputed.
  // The store never imports @workspace/pricing at all: it only ever persists
  // whatever pricing snapshot it is given and returns it verbatim. Proven
  // here by computing what a *different* GST divisor would have produced for
  // this same total, and confirming the stored order still reports the
  // figure calculated under the original rate.
  test("a persisted order keeps its original GST even if the rate later changes", async () => {
    const { store, filePath } = await freshStore();
    const token = newCartToken();
    await store.addLine(token, "sunburnt-country-candle");

    const originalDivisor = 11; // 10% GST, inclusive
    const hypotheticalFutureDivisor = 6; // what a ~17% rate would imply
    const orderTotalCents = 7200;
    const gstUnderOriginalRate = Math.round(orderTotalCents / originalDivisor);
    const gstUnderHypotheticalRate = Math.round(orderTotalCents / hypotheticalFutureDivisor);

    assert.notEqual(
      gstUnderOriginalRate,
      gstUnderHypotheticalRate,
      "the two divisors must disagree for this test to prove anything",
    );

    const placed = await store.placeOrder({
      token,
      contact,
      lines: [
        {
          productId: "sunburnt-country-candle",
          productName: "Sunburnt Country Candle",
          unitPriceCents: 7200,
          quantity: 1,
        },
      ],
      pricing: {
        merchandiseSubtotalCents: 7200,
        qualifyingAmountCents: 7200,
        shippingChargeCents: 0,
        shippingWaived: true,
        orderTotalCents,
        gstIncludedCents: gstUnderOriginalRate,
      },
      placedAt: "2026-09-09T00:00:00.000Z",
    });

    // A fresh store instance, as if the GST rate changed and the server
    // restarted -- nothing recomputes on read.
    const reopened = await QuickCartStore.open(filePath);
    const readBack = await reopened.findOrder(placed.reference);

    assert.equal(readBack?.pricing.gstIncludedCents, gstUnderOriginalRate);
    assert.notEqual(readBack?.pricing.gstIncludedCents, gstUnderHypotheticalRate);
  });
});

// Story 5 task 1.1 -- promo fields on the frozen order snapshot.
describe("orders with promo fields", () => {
  const contact = {
    name: "Jo Shopper",
    email: "jo@example.com",
    deliveryAddress: "12 Wattle Street, Carlton VIC 3053",
  };
  const lines: OrderLineRecord[] = [
    { productId: "kangaroo-paw-tote", productName: "Kangaroo Paw Tote Bag", unitPriceCents: 3000, quantity: 2 },
    { productId: "lemon-myrtle-tea", productName: "Lemon Myrtle Tea", unitPriceCents: 1500, quantity: 1 },
  ];

  test("an order placed with a SAVE5 discount keeps its code, discount and waiver source", async () => {
    const { store } = await freshStore();
    const withPromo: OrderPricingSnapshot = {
      merchandiseSubtotalCents: 7500,
      qualifyingAmountCents: 7500,
      shippingChargeCents: 0,
      shippingWaived: true,
      orderTotalCents: 7125,
      gstIncludedCents: 648,
      promoCode: "SAVE5",
      discountCents: 375,
      shippingWaiverSource: "threshold",
    };
    const order = await store.placeOrder({ token: newCartToken(), contact, lines, pricing: withPromo, placedAt: "2026-12-01T00:00:00.000Z" });
    const read = await store.findOrder(order.reference);
    assert.equal(read?.pricing.promoCode, "SAVE5");
    assert.equal(read?.pricing.discountCents, 375);
    assert.equal(read?.pricing.shippingWaiverSource, "threshold");
  });

  test("an order placed without promo fields reads back with those fields absent", async () => {
    const { store } = await freshStore();
    const plain: OrderPricingSnapshot = {
      merchandiseSubtotalCents: 7500,
      qualifyingAmountCents: 7500,
      shippingChargeCents: 0,
      shippingWaived: true,
      orderTotalCents: 7500,
      gstIncludedCents: 682,
    };
    const order = await store.placeOrder({ token: newCartToken(), contact, lines, pricing: plain, placedAt: "2026-12-01T00:00:00.000Z" });
    const read = await store.findOrder(order.reference);
    assert.equal(read?.pricing.promoCode, undefined);
    assert.equal(read?.pricing.discountCents, undefined);
  });
});
