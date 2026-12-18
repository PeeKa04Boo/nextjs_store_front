"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { checkAvailability } from "@/features/availability/api";
import {
  allLinesAvailable,
  availabilityStatusMessage,
} from "@/features/availability/messages";
import type { AvailabilityLine } from "@/features/availability/types";
import { useCart } from "@/features/cart/cart-context";
import {
  formatPhpFromCentavos,
  lineSubtotalCentavos,
} from "@/features/cart/money";
import { getStoreStatus } from "@/features/store-status/api";

export function CheckoutPageView() {
  const { lines, ready, error, removeItem } = useCart();

  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [availability, setAvailability] = useState<AvailabilityLine[] | null>(
    null,
  );
  const [storeOpen, setStoreOpen] = useState<boolean | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [placeMessage, setPlaceMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || error) return;

    if (lines.length === 0) {
      setAvailability([]);
      setCheckError(null);
      setStoreOpen(null);
      setChecking(false);
      return;
    }

    let cancelled = false;

    async function runCheck() {
      setChecking(true);
      setCheckError(null);
      setPlaceMessage(null);

      try {
        const [nextAvailability, status] = await Promise.all([
          checkAvailability(
            lines.map((line) => ({
              productId: line.product.id,
              quantity: line.quantity,
            })),
          ),
          getStoreStatus(),
        ]);
        if (cancelled) return;
        setAvailability(nextAvailability);
        setStoreOpen(status.isOpen);
      } catch (e) {
        if (!cancelled) {
          setAvailability(null);
          setStoreOpen(null);
          setCheckError(
            e instanceof Error ? e.message : "Failed to check availability",
          );
        }
      } finally {
        if (!cancelled) setChecking(false);
      }
    }

    void runCheck();

    return () => {
      cancelled = true;
    };
    // lines is read inside; quantity/id changes still retrigger via this dep
  }, [ready, error, lines, retryCount]);

  async function onPlaceOrder(): Promise<void> {
    if (lines.length === 0) return;

    setChecking(true);
    setCheckError(null);
    setPlaceMessage(null);

    try {
      const [nextAvailability, status] = await Promise.all([
        checkAvailability(
          lines.map((line) => ({
            productId: line.product.id,
            quantity: line.quantity,
          })),
        ),
        getStoreStatus(),
      ]);
      setAvailability(nextAvailability);
      setStoreOpen(status.isOpen);

      if (!status.isOpen) {
        setPlaceMessage("Store is closed.");
        return;
      }
      if (!allLinesAvailable(nextAvailability)) {
        setPlaceMessage("Fix the items above before placing an order.");
        return;
      }
      setPlaceMessage("Checkout coming soon");
    } catch (e) {
      setAvailability(null);
      setStoreOpen(null);
      setCheckError(
        e instanceof Error ? e.message : "Failed to check availability",
      );
    } finally {
      setChecking(false);
    }
  }

  if (!ready) {
    return <p className="text-sm text-zinc-600">Loading checkout…</p>;
  }

  if (error) {
    return (
      <p className="text-sm text-zinc-600">
        Couldn’t refresh cart from the menu. Go back and try again.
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

  const availabilityByProductId = new Map(
    (availability ?? []).map((line) => [line.productId, line]),
  );

  const canPlaceOrder =
    !checking &&
    !checkError &&
    storeOpen === true &&
    availability !== null &&
    allLinesAvailable(availability);

  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      {checking ? (
        <p className="text-sm text-zinc-600">Checking stock…</p>
      ) : null}

      {checkError ? (
        <div className="rounded-xl bg-white p-3 shadow-sm">
          <p className="text-sm text-zinc-700">
            Couldn’t check stock right now. Try again.
          </p>
          <button
            type="button"
            className="mt-2 text-sm font-semibold text-orange-600"
            onClick={() => setRetryCount((n) => n + 1)}
          >
            Retry
          </button>
        </div>
      ) : null}

      <ul className="flex flex-col gap-3">
        {lines.map((line) => {
          const result = availabilityByProductId.get(line.product.id);
          const message = result
            ? availabilityStatusMessage(result.status)
            : null;
          const subtotal = formatPhpFromCentavos(
            lineSubtotalCentavos(line.product.currentPrice, line.quantity),
          );

          return (
            <li
              key={line.product.id}
              className="rounded-xl bg-white p-3 shadow-sm"
            >
              <p className="text-sm font-semibold text-zinc-800">
                {line.product.displayName}
              </p>
              <p className="mt-1 text-sm text-zinc-600">
                Qty {line.quantity} · {subtotal}
              </p>
              {message ? (
                <p className="mt-1 text-xs font-bold text-red-600">{message}</p>
              ) : null}
              {result?.status === "product_unavailable" ? (
                <button
                  type="button"
                  className="mt-2 text-xs font-semibold text-red-600"
                  onClick={() => removeItem(line.product.id)}
                >
                  Remove
                </button>
              ) : null}
              {result?.status === "insufficient_stock" ||
              result?.status === "out_of_stock" ? (
                <Link
                  href="/cart"
                  className="mt-2 inline-block text-xs font-semibold text-orange-600"
                >
                  Adjust quantity in cart
                </Link>
              ) : null}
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

      {storeOpen === false ? (
        <p className="text-center text-sm text-zinc-600">
          Store is closed. Ordering is unavailable.
        </p>
      ) : null}

      <button
        type="button"
        disabled={!canPlaceOrder}
        className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
        onClick={() => void onPlaceOrder()}
      >
        Place order
      </button>

      {placeMessage ? (
        <p className="text-center text-xs text-zinc-500">{placeMessage}</p>
      ) : null}

      <Link
        href="/cart"
        className="text-center text-sm font-semibold text-orange-600"
      >
        Back to cart
      </Link>
    </div>
  );
}