import { randomUUID } from "node:crypto";

import { JsonDocument } from "./document.ts";
import { seedDocument } from "./seed.ts";
import type {
  CartRecord,
  OrderContact,
  OrderLineRecord,
  OrderPricingSnapshot,
  OrderRecord,
  ProductRecord,
  StoreDocument,
} from "./types.ts";

export type StoreErrorCode =
  | "unknown_product"
  | "product_unavailable"
  | "invalid_quantity"
  | "unknown_cart_line"
  | "empty_cart";

/** A rejected store operation, carrying a code the route layer can map. */
export class StoreError extends Error {
  readonly code: StoreErrorCode;

  constructor(code: StoreErrorCode, message: string) {
    super(message);
    this.name = "StoreError";
    this.code = code;
  }
}

/** Cart identity: opaque and unguessable, so one guest cannot address another's cart. */
export function newCartToken(): string {
  return randomUUID();
}

/**
 * QuickCart's persistence, expressed only in domain terms.
 *
 * Nothing about the underlying JSON file crosses this boundary -- no paths, no
 * document shape, no notion of writing. That is deliberate: the file store is
 * a consequence of this environment rather than a product decision, and
 * keeping the interface storage-agnostic means a later move to Postgres
 * replaces this one class and touches no route handler and no component.
 *
 * Every operation is asynchronous even where the file store could answer
 * synchronously, so that swap does not force callers to change shape.
 */
export class QuickCartStore {
  readonly #document: JsonDocument;

  private constructor(document: JsonDocument) {
    this.#document = document;
  }

  static async open(filePath: string): Promise<QuickCartStore> {
    return new QuickCartStore(await JsonDocument.open(filePath, seedDocument));
  }

  async listProducts(): Promise<ProductRecord[]> {
    return this.#document.read((document) => document.products);
  }

  async findProduct(productId: string): Promise<ProductRecord | undefined> {
    return this.#document.read((document) => document.products.find((product) => product.id === productId));
  }

  /** An unknown token reads as an empty cart rather than an error. */
  async getCart(token: string): Promise<CartRecord> {
    return this.#document.read((document) => findCart(document, token) ?? { token, lines: [] });
  }

  /**
   * Adds units of a product to a cart.
   *
   * This is the only path that inserts a cart line, which is what upholds one
   * line per product: a second add for the same product increments the
   * existing line. A database would have enforced that with a unique
   * constraint on (cart, product); here it rests on this being the sole
   * insertion point.
   */
  async addLine(token: string, productId: string, quantity = 1): Promise<CartRecord> {
    assertWholeQuantity(quantity, 1);
    return this.#document.mutate((document) => {
      const product = requireAvailableProduct(document, productId);
      const cart = ensureCart(document, token);
      const existing = cart.lines.find((line) => line.productId === product.id);
      if (existing) {
        existing.quantity += quantity;
      } else {
        cart.lines.push({ productId: product.id, quantity });
      }
      return cart;
    });
  }

  /** Sets a line's quantity. A quantity of zero removes the line. */
  async setLineQuantity(token: string, productId: string, quantity: number): Promise<CartRecord> {
    assertWholeQuantity(quantity, 0);
    return this.#document.mutate((document) => {
      const cart = requireCartLine(document, token, productId);
      const index = cart.lines.findIndex((line) => line.productId === productId);
      if (quantity === 0) {
        cart.lines.splice(index, 1);
      } else {
        cart.lines[index].quantity = quantity;
      }
      return cart;
    });
  }

  async removeLine(token: string, productId: string): Promise<CartRecord> {
    return this.#document.mutate((document) => {
      const cart = requireCartLine(document, token, productId);
      const index = cart.lines.findIndex((line) => line.productId === productId);
      cart.lines.splice(index, 1);
      return cart;
    });
  }

  /**
   * Records an order and empties the cart in a single write.
   *
   * The pricing snapshot is supplied by the caller rather than derived here:
   * pricing lives in `@workspace/pricing` and the store's job is to keep the
   * figures the shopper was shown, unaltered.
   */
  async placeOrder(input: {
    token: string;
    contact: OrderContact;
    lines: OrderLineRecord[];
    pricing: OrderPricingSnapshot;
    placedAt: string;
  }): Promise<OrderRecord> {
    if (input.lines.length === 0) {
      throw new StoreError("empty_cart", "An order cannot be placed for an empty cart");
    }

    return this.#document.mutate((document) => {
      const order: OrderRecord = {
        reference: `QC-${String(document.nextOrderSequence).padStart(5, "0")}`,
        placedAt: input.placedAt,
        contact: { ...input.contact },
        lines: input.lines.map((line) => ({ ...line })),
        pricing: { ...input.pricing },
      };
      document.orders.push(order);
      document.nextOrderSequence += 1;
      // Emptying the cart shares this write, so a failure cannot leave an
      // order recorded against a cart that still holds the items.
      document.carts = document.carts.filter((cart) => cart.token !== input.token);
      return order;
    });
  }

  async findOrder(reference: string): Promise<OrderRecord | undefined> {
    return this.#document.read((document) => document.orders.find((order) => order.reference === reference));
  }
}

function findCart(document: StoreDocument, token: string): CartRecord | undefined {
  return document.carts.find((cart) => cart.token === token);
}

function ensureCart(document: StoreDocument, token: string): CartRecord {
  const existing = findCart(document, token);
  if (existing) {
    return existing;
  }
  const created: CartRecord = { token, lines: [] };
  document.carts.push(created);
  return created;
}

function requireCartLine(document: StoreDocument, token: string, productId: string): CartRecord {
  const cart = findCart(document, token);
  if (!cart || !cart.lines.some((line) => line.productId === productId)) {
    throw new StoreError("unknown_cart_line", `Cart holds no line for product "${productId}"`);
  }
  return cart;
}

function requireAvailableProduct(document: StoreDocument, productId: string): ProductRecord {
  const product = document.products.find((candidate) => candidate.id === productId);
  if (!product) {
    throw new StoreError("unknown_product", `No product with id "${productId}"`);
  }
  if (!product.available) {
    throw new StoreError("product_unavailable", `Product "${productId}" is not available`);
  }
  return product;
}

function assertWholeQuantity(quantity: number, minimum: number): void {
  if (!Number.isSafeInteger(quantity) || quantity < minimum) {
    throw new StoreError(
      "invalid_quantity",
      `Quantity must be a whole number of ${minimum} or more, received ${quantity}`,
    );
  }
}
