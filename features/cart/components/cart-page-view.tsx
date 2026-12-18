"use client";

import Link from "next/link";
import { productImageUrl } from "@/features/products/api";
import { useCart } from "../cart-context";
import { formatPhpFromCentavos, lineSubtotalCentavos } from "../money";

export function CartPageView() {
  const { lines, ready, error, setQuantity, removeItem } = useCart();

  if (!ready) {
    return <p className="text-sm text-zinc-600">Loading cart…</p>;
  }

  if (error) {
    return (
      <p className="text-sm text-zinc-600">
        Couldn’t refresh cart from the menu. Your saved items may be out of date.
      </p>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="text-center">
        <p className="text-sm text-zinc-600">Your cart is empty</p>
        <Link
          href="/"
          className="mt-4 inline-block text-sm font-semibold text-orange-600"
        >
          Back to menu
        </Link>
      </div>
    );
  }

  const totalCentavos = lines.reduce(
    (sum, line) =>
      sum + lineSubtotalCentavos(line.product.currentPrice, line.quantity),
    0,
  );

  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <ul className="flex flex-col gap-3">
        {lines.map((line) => {
          const imageUrl = productImageUrl(line.product.imagePath);
          const oos = line.product.isOutOfStock;
          const subtotal = formatPhpFromCentavos(
            lineSubtotalCentavos(line.product.currentPrice, line.quantity),
          );

          return (
            <li
              key={line.product.id}
              className="flex gap-3 rounded-xl bg-white p-3 shadow-sm"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center bg-zinc-50">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={line.product.displayName}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="text-xs text-zinc-400">No image</span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-zinc-800">
                  {line.product.displayName}
                </p>
                {oos ? (
                  <p className="mt-0.5 text-xs font-bold text-red-600">
                    OUT OF STOCK
                  </p>
                ) : null}
                <p className="mt-1 text-sm font-bold text-orange-500">
                  {subtotal}
                </p>

                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    className="rounded border border-zinc-300 px-2 py-0.5 text-sm"
                    onClick={() =>
                      setQuantity(line.product.id, line.quantity - 1)
                    }
                  >
                    −
                  </button>
                  <span className="text-sm font-bold">{line.quantity}</span>
                  <button
                    type="button"
                    disabled={oos}
                    className="rounded border border-zinc-300 px-2 py-0.5 text-sm disabled:opacity-40"
                    onClick={() =>
                      setQuantity(line.product.id, line.quantity + 1)
                    }
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="ml-auto text-xs font-semibold text-red-600"
                    onClick={() => removeItem(line.product.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex items-center justify-between border-t border-zinc-200 pt-4">
        <span className="text-sm font-semibold text-zinc-700">Total</span>
        <span className="text-lg font-bold text-orange-500">
          {formatPhpFromCentavos(totalCentavos)}
        </span>
      </div>

      <Link
        href="/checkout"
        className="rounded-lg bg-orange-500 px-4 py-2 text-center text-sm font-semibold text-white"
      >
        Continue to checkout
      </Link>

      <Link
        href="/"
        className="text-center text-sm font-semibold text-orange-600"
      >
        Continue shopping
      </Link>
    </div>
  );
}