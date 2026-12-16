import type { StoreProduct } from "@/features/products/types";

/** What we persist in localStorage (approach B). */
export type StoredCartItem = {
  productId: number;
  quantity: number;
};

/** In-memory cart line after merging with the live menu. */
export type CartLine = {
  product: StoreProduct;
  quantity: number;
};