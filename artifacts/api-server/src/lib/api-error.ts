import type { Response } from "express";

import { StoreError, type StoreErrorCode } from "@workspace/store";

/** How a rejected store operation surfaces over HTTP. */
const STATUS_BY_STORE_CODE: Record<StoreErrorCode, number> = {
  invalid_quantity: 400,
  unknown_product: 404,
  unknown_cart_line: 404,
  product_unavailable: 409,
  empty_cart: 409,
};

export function sendError(res: Response, status: number, code: string, message: string): void {
  res.status(status).json({ code, message });
}

/**
 * Sends a store rejection as its mapped status, or reports that the error was
 * something else and should propagate to the error handler.
 */
export function sendStoreError(res: Response, error: unknown): boolean {
  if (error instanceof StoreError) {
    sendError(res, STATUS_BY_STORE_CODE[error.code], error.code, error.message);
    return true;
  }
  return false;
}
