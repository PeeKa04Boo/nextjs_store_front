import type { StoreProduct } from "@/features/products/types";
import type { CartLine, StoredCartItem } from "./types";

/**
 * Join saved ids+qty with the live menu.
 * Drops lines whose product is no longer in the catalog.
 */
export function mergeCartWithProducts(
  stored: StoredCartItem[],
  products: StoreProduct[],
): CartLine[] {
  const byId = new Map(products.map((p) => [p.id, p]));

  const lines: CartLine[] = [];
  for (const item of stored) {
    const product = byId.get(item.productId);
    if (!product) continue;
    lines.push({ product, quantity: item.quantity });
  }
  return lines;
}

/** Persistable shape from in-memory lines. */
export function toStoredCartItems(lines: CartLine[]): StoredCartItem[] {
  return lines.map((line) => ({
    productId: line.product.id,
    quantity: line.quantity,
  }));
}