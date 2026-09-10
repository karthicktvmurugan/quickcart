import { Router, type IRouter } from "express";

import type { Product } from "@workspace/api-zod";

import { getStore } from "../lib/store";

const router: IRouter = Router();

router.get("/products", async (_req, res) => {
  const store = await getStore();
  const products = await store.listProducts();

  // Availability is reported rather than filtered: the catalogue shows an
  // unavailable product as unavailable, and the cart refuses to add it.
  const body: Product[] = products.map((product) => ({
    id: product.id,
    name: product.name,
    priceCents: product.priceCents,
    available: product.available,
  }));

  res.json(body);
});

export default router;
