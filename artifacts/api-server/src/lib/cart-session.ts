import type { Request, Response } from "express";

import { newCartToken } from "@workspace/store";

export const CART_COOKIE = "quickcart_cart";

const THIRTY_DAYS_IN_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Reads the caller's cart token, if they have one.
 *
 * Absent is not an error: a shopper who has never added anything simply has
 * no cart, and reads of it come back empty.
 */
export function readCartToken(req: Request): string | undefined {
  const cookies = req.cookies as Record<string, unknown> | undefined;
  const value = cookies?.[CART_COOKIE];
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

/**
 * Returns the caller's cart token, issuing one if they have none.
 *
 * Only called on add-to-cart, so merely browsing never sets a cookie. The
 * token is an opaque UUID -- unguessable, so one guest cannot address
 * another's cart -- and httpOnly, so no script on the page can read it.
 */
export function ensureCartToken(req: Request, res: Response): string {
  const existing = readCartToken(req);
  if (existing) {
    return existing;
  }

  const token = newCartToken();
  res.cookie(CART_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env["NODE_ENV"] === "production",
    path: "/",
    maxAge: THIRTY_DAYS_IN_MS,
  });
  return token;
}
