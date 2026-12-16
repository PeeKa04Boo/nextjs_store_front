import type { StoredCartItem } from "./types";

export const CART_STORAGE_KEY = "peekastore_cart";

function isStoredCartItem(value: unknown): value is StoredCartItem {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.productId === "number" &&
    typeof v.quantity === "number" &&
    Number.isInteger(v.quantity) &&
    v.quantity > 0
  );
}

/** Read persisted cart. Bad / missing data → []. Safe when `window` is missing (SSR). */
export function readStoredCart(): StoredCartItem[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];

    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data) || !data.every(isStoredCartItem)) return [];

    return data;
  } catch {
    return [];
  }
}

/** Write persisted cart (ids + qty only). No-op when `window` is missing. */
export function writeStoredCart(items: StoredCartItem[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}