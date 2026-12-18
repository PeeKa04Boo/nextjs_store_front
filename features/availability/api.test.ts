import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkAvailability } from "./api";

const requestItems = [
  { productId: 1, quantity: 2 },
  { productId: 7, quantity: 5 },
];

const responseJson = {
  items: [
    { product_id: 1, requested_quantity: 2, status: "available" },
    { product_id: 7, requested_quantity: 5, status: "insufficient_stock" },
  ],
};

describe("checkAvailability", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://localhost:8001";
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("POSTs snake_case items and maps the response to domain lines", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => responseJson,
    });

    const lines = await checkAvailability(requestItems);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8001/store/availability",
      expect.objectContaining({
        method: "POST",
        cache: "no-store",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: [
            { product_id: 1, quantity: 2 },
            { product_id: 7, quantity: 5 },
          ],
        }),
      }),
    );
    expect(lines).toEqual([
      { productId: 1, requestedQuantity: 2, status: "available" },
      { productId: 7, requestedQuantity: 5, status: "insufficient_stock" },
    ]);
  });

  it("returns problem statuses on HTTP 200", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [
          { product_id: 1, requested_quantity: 1, status: "out_of_stock" },
          { product_id: 2, requested_quantity: 1, status: "product_unavailable" },
        ],
      }),
    });

    await expect(
      checkAvailability([
        { productId: 1, quantity: 1 },
        { productId: 2, quantity: 1 },
      ]),
    ).resolves.toEqual([
      { productId: 1, requestedQuantity: 1, status: "out_of_stock" },
      { productId: 2, requestedQuantity: 1, status: "product_unavailable" },
    ]);
  });

  it("throws when the response is not ok", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 422,
      json: async () => ({}),
    });

    await expect(checkAvailability(requestItems)).rejects.toThrow(
      "Store availability request failed (422)",
    );
  });

  it("throws when the JSON shape is unexpected", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        items: [{ product_id: 1, requested_quantity: 2, status: "maybe" }],
      }),
    });

    await expect(checkAvailability(requestItems)).rejects.toThrow(
      "Store availability response had an unexpected shape",
    );
  });

  it("strips a trailing slash from the base URL", async () => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://localhost:8001/";
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => responseJson,
    });

    await checkAvailability(requestItems);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8001/store/availability",
      expect.any(Object),
    );
  });
});
