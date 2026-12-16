import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProductList } from "./product-list";
import type { StoreProduct } from "../types";

const addItemMock = vi.fn();

vi.mock("@/features/cart/cart-context", () => ({
  useCart: () => ({
    lines: [],
    ready: true,
    error: null,
    totalItems: 0,
    addItem: addItemMock,
    setQuantity: vi.fn(),
    removeItem: vi.fn(),
  }),
}));

vi.mock("../api", () => ({
  getStoreProducts: vi.fn(),
  productImageUrl: vi.fn((imagePath: string | null) =>
    imagePath ? `http://localhost:8001/${imagePath}` : null,
  ),
}));

import { getStoreProducts } from "../api";

const getStoreProductsMock = vi.mocked(getStoreProducts);

const inStockProduct: StoreProduct = {
  id: 1,
  displayName: "Lucky Me - Pancit Canton - 80g (Chilimansi)",
  variant: "Chilimansi",
  category: "noodles",
  brand: "Lucky Me",
  tags: ["instant"],
  netWeight: 80,
  metricUnit: "g",
  currentPrice: "15.00",
  note: null,
  imagePath: "static/images/products/1.webp",
  isOutOfStock: false,
};

const outOfStockProduct: StoreProduct = {
  ...inStockProduct,
  id: 2,
  displayName: "Coke 1.5L",
  currentPrice: "55.00",
  imagePath: null,
  isOutOfStock: true,
};

describe("ProductList", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders product name and price", async () => {
    getStoreProductsMock.mockResolvedValue([inStockProduct]);

    render(<ProductList />);

    expect(
      await screen.findByText("Lucky Me - Pancit Canton - 80g (Chilimansi)"),
    ).toBeInTheDocument();
    expect(screen.getByText("₱15.00")).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: "Lucky Me - Pancit Canton - 80g (Chilimansi)",
      }),
    ).toHaveAttribute(
      "src",
      "http://localhost:8001/static/images/products/1.webp",
    );
    expect(screen.getByRole("button", { name: "Add" })).toBeEnabled();
  });

  it("shows OUT OF STOCK and disables add when isOutOfStock is true", async () => {
    getStoreProductsMock.mockResolvedValue([outOfStockProduct]);

    render(<ProductList />);

    expect(await screen.findByText("Coke 1.5L")).toBeInTheDocument();
    expect(screen.getByText("OUT OF STOCK")).toBeInTheDocument();
    expect(screen.getByText("No image")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Unavailable" })).toBeDisabled();
  });

  it("shows an error message when the first load fails", async () => {
    getStoreProductsMock.mockRejectedValue(new Error("network down"));

    render(<ProductList />);

    expect(
      await screen.findByText("Couldn’t load products"),
    ).toBeInTheDocument();
  });

  it("shows loading while the first load is in flight", () => {
    getStoreProductsMock.mockImplementation(
      () => new Promise(() => undefined),
    );

    render(<ProductList />);

    expect(screen.getByText("Loading products…")).toBeInTheDocument();
  });

  it("shows an empty message when the catalog is empty", async () => {
    getStoreProductsMock.mockResolvedValue([]);

    render(<ProductList />);

    expect(
      await screen.findByText("No products right now."),
    ).toBeInTheDocument();
  });
});
