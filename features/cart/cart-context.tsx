"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { getStoreProducts } from "@/features/products/api";
import type { StoreProduct } from "@/features/products/types";
import { mergeCartWithProducts, toStoredCartItems } from "./merge";
import { readStoredCart, writeStoredCart } from "./storage";
import type { CartLine } from "./types";

type CartContextValue = {
  lines: CartLine[];
  ready: boolean;
  error: string | null;
  totalItems: number;
  addItem: (product: StoreProduct) => void;
  setQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function persist(lines: CartLine[]): void {
  writeStoredCart(toStoredCartItems(lines));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      try {
        const stored = readStoredCart();
        const products = await getStoreProducts();
        if (cancelled) return;

        const next = mergeCartWithProducts(stored, products);
        setLines(next);
        // Drop ids that are no longer on the menu
        persist(next);
        setError(null);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load cart");
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    }

    void hydrate();

    return () => {
      cancelled = true;
    };
  }, []);

  function addItem(product: StoreProduct): void {
    if (product.isOutOfStock) return;

    setLines((prev) => {
      const index = prev.findIndex((line) => line.product.id === product.id);
      const next =
        index === -1
          ? [...prev, { product, quantity: 1 }]
          : prev.map((line, i) =>
              i === index
                ? { ...line, product, quantity: line.quantity + 1 }
                : line,
            );
      persist(next);
      return next;
    });
  }

  function setQuantity(productId: number, quantity: number): void {
    setLines((prev) => {
      let next: CartLine[];

      if (quantity < 1) {
        next = prev.filter((line) => line.product.id !== productId);
      } else {
        next = prev.map((line) => {
          if (line.product.id !== productId) return line;
          // Do not allow increasing qty when OOS
          if (line.product.isOutOfStock && quantity > line.quantity) {
            return line;
          }
          return { ...line, quantity };
        });
      }

      persist(next);
      return next;
    });
  }

  function removeItem(productId: number): void {
    setLines((prev) => {
      const next = prev.filter((line) => line.product.id !== productId);
      persist(next);
      return next;
    });
  }

  const totalItems = lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        lines,
        ready,
        error,
        totalItems,
        addItem,
        setQuantity,
        removeItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}