"use client";

import Link from "next/link";
import { useCart } from "../cart-context";

export function CartLink() {
  const { totalItems } = useCart();

  return (
    <Link
      href="/cart"
      className="relative rounded-lg px-3 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100"
    >
      Cart
      {totalItems > 0 ? (
        <span className="ml-1 rounded-full bg-red-600 px-1.5 py-0.5 text-xs text-white">
          {totalItems}
        </span>
      ) : null}
    </Link>
  );
}