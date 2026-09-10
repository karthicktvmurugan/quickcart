import { Router, type IRouter } from "express";

import { AddCartLineBody, SetCartLineQuantityBody } from "@workspace/api-zod";

import { sendError, sendStoreError } from "../lib/api-error";
import { buildCartView } from "../lib/cart-view";
import { ensureCartToken, readCartToken } from "../lib/cart-session";
import { getStore } from "../lib/store";

const router: IRouter = Router();

/**
 * A caller with no cart cookie reads as an empty cart. No cookie is issued
 * here -- browsing should not mark the shopper.
 */
router.get("/cart", async (req, res) => {
  const store = await getStore();
  res.json(await buildCartView(store, readCartToken(req) ?? ""));
});

router.post("/cart/lines", async (req, res) => {
  const parsed = AddCartLineBody.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 400, "invalid_request", parsed.error.message);
    return;
  }

  const token = ensureCartToken(req, res);
  const store = await getStore();

  try {
    await store.addLine(token, parsed.data.productId, parsed.data.quantity);
  } catch (error: unknown) {
    if (sendStoreError(res, error)) {
      return;
    }
    throw error;
  }

  res.json(await buildCartView(store, token));
});

router.put("/cart/lines/:productId", async (req, res) => {
  const parsed = SetCartLineQuantityBody.safeParse(req.body);
  if (!parsed.success) {
    sendError(res, 400, "invalid_request", parsed.error.message);
    return;
  }

  const token = readCartToken(req);
  if (!token) {
    sendError(res, 404, "unknown_cart_line", "This caller has no cart");
    return;
  }

  const store = await getStore();

  try {
    await store.setLineQuantity(token, req.params.productId, parsed.data.quantity);
  } catch (error: unknown) {
    if (sendStoreError(res, error)) {
      return;
    }
    throw error;
  }

  res.json(await buildCartView(store, token));
});

router.delete("/cart/lines/:productId", async (req, res) => {
  const token = readCartToken(req);
  if (!token) {
    sendError(res, 404, "unknown_cart_line", "This caller has no cart");
    return;
  }

  const store = await getStore();

  try {
    await store.removeLine(token, req.params.productId);
  } catch (error: unknown) {
    if (sendStoreError(res, error)) {
      return;
    }
    throw error;
  }

  res.json(await buildCartView(store, token));
});

export default router;
