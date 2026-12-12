import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getStoreProducts } from "./api";

const sampleJson = {
  id: 1,
  display_name: "Lucky Me - Pancit Canton - 80g (Chilimansi)",
  variant: "Chilimansi",
  category: "noodles",
  brand: "Lucky Me",
  tags: ["instant", "savory"],
  net_weight: 80,
  metric_unit: "g",
  current_price: "15.00",
  note: "Contains MSG",
  image_path: "static/images/products/1.webp",
  is_out_of_stock: false,
};

describe("getStoreProducts", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://localhost:8001";
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("maps snake_case API JSON to domain StoreProduct", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => [sampleJson],
    });

    const products = await getStoreProducts();

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8001/store/products",
      expect.objectContaining({
        method: "GET",
        cache: "no-store",
      }),
    );
    expect(products).toEqual([
      {
        id: 1,
        displayName: "Lucky Me - Pancit Canton - 80g (Chilimansi)",
        variant: "Chilimansi",
        category: "noodles",
        brand: "Lucky Me",
        tags: ["instant", "savory"],
        netWeight: 80,
        metricUnit: "g",
        currentPrice: "15.00",
        note: "Contains MSG",
        imagePath: "static/images/products/1.webp",
        isOutOfStock: false,
      },
    ]);
  });

  it("returns an empty list when the catalog is empty", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => [],
    });

    await expect(getStoreProducts()).resolves.toEqual([]);
  });

  it("throws when the response is not ok", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({}),
    });

    await expect(getStoreProducts()).rejects.toThrow(
      "Store products request failed (500)",
    );
  });

  it("throws when the JSON shape is unexpected", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ id: 1 }),
    });

    await expect(getStoreProducts()).rejects.toThrow(
      "Store products response had an unexpected shape",
    );
  });
});
