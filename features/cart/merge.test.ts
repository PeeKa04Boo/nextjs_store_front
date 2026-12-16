import { describe, expect, it } from "vitest";
import type { StoreProduct } from "@/features/products/types";
import { mergeCartWithProducts, toStoredCartItems } from "./merge";
import type { CartLine } from "./types";

const productA: StoreProduct = {
  id: 1,
  displayName: "Lucky Me Chilimansi",
  variant: "Chilimansi",
  category: "noodles",
  brand: "Lucky Me",
  tags: [],
  netWeight: 80,
  metricUnit: "g",
  currentPrice: "15.00",
  note: null,
  imagePath: null,
  isOutOfStock: false,
};

const productB: StoreProduct = {
  ...productA,
  id: 2,
  displayName: "Coke 1.5L",
  currentPrice: "55.00",
  isOutOfStock: true,
};

describe("mergeCartWithProducts", () => {
  it("joins stored ids with live products", () => {
    const lines = mergeCartWithProducts(
      [
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 1 },
      ],
      [productA, productB],
    );

    expect(lines).toEqual([
      { product: productA, quantity: 2 },
      { product: productB, quantity: 1 },
    ]);
  });

  it("drops stored ids that are missing from the menu", () => {
    const lines = mergeCartWithProducts(
      [
        { productId: 1, quantity: 1 },
        { productId: 99, quantity: 3 },
      ],
      [productA],
    );

    expect(lines).toEqual([{ product: productA, quantity: 1 }]);
  });

  it("returns an empty list when stored cart is empty", () => {
    expect(mergeCartWithProducts([], [productA])).toEqual([]);
  });
});

describe("toStoredCartItems", () => {
  it("maps lines back to productId and quantity only", () => {
    const lines: CartLine[] = [
      { product: productA, quantity: 2 },
      { product: productB, quantity: 1 },
    ];

    expect(toStoredCartItems(lines)).toEqual([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
    ]);
  });
});
