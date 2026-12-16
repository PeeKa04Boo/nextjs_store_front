"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/features/cart/cart-context";
import { getStoreProducts, productImageUrl } from "../api";
import type { StoreProduct } from "../types";

export function ProductList() {
  const { addItem } = useCart();
  const [products, setProducts] = useState<StoreProduct[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const next = await getStoreProducts();
        if (!cancelled) {
          setProducts(next);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load products");
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  if (error && !products) {
    return <p className="mt-6 text-sm text-zinc-600">Couldn’t load products</p>;
  }

  if (!products) {
    return <p className="mt-6 text-sm text-zinc-600">Loading products…</p>;
  }

  if (products.length === 0) {
    return <p className="mt-6 text-sm text-zinc-600">No products right now.</p>;
  }

  return (
    <ul className="mt-8 grid w-full max-w-5xl grid-cols-2 gap-4 sm:grid-cols-3">
      {products.map((product) => {
        const imageUrl = productImageUrl(product.imagePath);
        const canAdd = !product.isOutOfStock;

        return (
          <li
            key={product.id}
            className="overflow-hidden rounded-xl bg-white shadow-sm"
          >
            <div className="relative flex h-36 items-center justify-center bg-white">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={product.displayName}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="text-sm text-zinc-400">No image</span>
              )}
              {product.isOutOfStock ? (
                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                  <span className="rounded bg-red-600 px-2 py-1 text-xs font-bold text-white">
                    OUT OF STOCK
                  </span>
                </div>
              ) : null}
            </div>
            <div className="bg-zinc-50 p-3">
              <p className="line-clamp-2 text-sm font-medium text-zinc-800">
                {product.displayName}
              </p>
              <p className="mt-1 text-base font-bold text-orange-500">
                ₱{product.currentPrice}
              </p>
              <button
                type="button"
                disabled={!canAdd}
                onClick={() => addItem(product)}
                className="mt-2 w-full rounded-lg border border-green-600 bg-white px-2 py-2 text-sm font-semibold text-green-700 disabled:cursor-not-allowed disabled:border-zinc-300 disabled:text-zinc-400"
              >
                {canAdd ? "Add" : "Unavailable"}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}