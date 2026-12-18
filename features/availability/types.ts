/**
 * Domain types for public stock check.
 * Mapped from POST /store/availability JSON in the Data layer (api.ts).
 */

export type AvailabilityStatus =
  | "available"
  | "insufficient_stock"
  | "out_of_stock"
  | "product_unavailable";

/** One cart line sent to the check. */
export type AvailabilityRequestItem = {
  productId: number;
  quantity: number;
};

/** One line returned from the check (same order as the request). */
export type AvailabilityLine = {
  productId: number;
  requestedQuantity: number;
  status: AvailabilityStatus;
};