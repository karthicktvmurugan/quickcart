import { Router, type IRouter } from "express";

import { PlaceOrderBody, type Order } from "@workspace/api-zod";

import { sendError, sendStoreError } from "../lib/api-error";
import { priceCartForToken } from "../lib/cart-view";
import { readCartToken } from "../lib/cart-session";
import { getStore } from "../lib/store";

const router: IRouter = Router();

router.post("/checkout", async (req, res) => {
  const parsed = PlaceOrderBody.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 400, "invalid_request", parsed.error.message);
    return;
  }

  const token = readCartToken(req);
  if (!token) {
    sendError(res, 409, "empty_cart", "This caller has no cart");
    return;
  }

  const store = await getStore();

  // Repriced from live product records, not from anything the client sent --
  // the price the shopper confirms is the price charged, never a stale one.
  const { view, orderLines } = await priceCartForToken(store, token);

  if (view.orderTotalCents !== parsed.data.expectedTotalCents) {
    // Carries the recalculated cart so the shopper can be shown the new
    // figures without a second round trip -- specs/guest-checkout requires
    // they see the recalculated total, not just that the old one failed.
    res.status(409).json({
      code: "order_total_mismatch",
      message: "The cart total has changed since it was shown. Review the updated total and confirm again.",
      cart: view,
    });
    return;
  }

  try {
    const order = await store.placeOrder({
      token,
      contact: {
        name: parsed.data.name,
        email: parsed.data.email,
        deliveryAddress: parsed.data.deliveryAddress,
      },
      lines: orderLines,
      pricing: {
        merchandiseSubtotalCents: view.merchandiseSubtotalCents,
        qualifyingAmountCents: view.qualifyingAmountCents,
        shippingChargeCents: view.shippingChargeCents,
        shippingWaived: view.shippingWaived,
        orderTotalCents: view.orderTotalCents,
        gstIncludedCents: view.gstIncludedCents,
      },
      placedAt: new Date().toISOString(),
    });

    const body: Order = {
      reference: order.reference,
      placedAt: new Date(order.placedAt),
      name: order.contact.name,
      email: order.contact.email,
      deliveryAddress: order.contact.deliveryAddress,
      lines: order.lines.map((line) => ({
        productId: line.productId,
        productName: line.productName,
        unitPriceCents: line.unitPriceCents,
        quantity: line.quantity,
        lineTotalCents: line.unitPriceCents * line.quantity,
      })),
      merchandiseSubtotalCents: order.pricing.merchandiseSubtotalCents,
      qualifyingAmountCents: order.pricing.qualifyingAmountCents,
      shippingChargeCents: order.pricing.shippingChargeCents,
      shippingWaived: order.pricing.shippingWaived,
      orderTotalCents: order.pricing.orderTotalCents,
      gstIncludedCents: order.pricing.gstIncludedCents,
    };

    res.status(201).json(body);
  } catch (error: unknown) {
    if (sendStoreError(res, error)) {
      return;
    }
    throw error;
  }
});

export default router;
