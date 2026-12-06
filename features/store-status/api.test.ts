import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getStoreStatus } from "./api";

describe("getStoreStatus", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://localhost:8001";
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("maps snake_case API JSON to domain StoreStatus", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 1,
        is_open: true,
        next_open_at: null,
        message: "Welcome!",
        updated_at: "2026-11-12T00:00:00.000000+00:00",
      }),
    });

    const status = await getStoreStatus();

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8001/store/status",
      expect.objectContaining({
        method: "GET",
        cache: "no-store",
      }),
    );
    expect(status).toEqual({
      id: 1,
      isOpen: true,
      nextOpenAt: null,
      message: "Welcome!",
      updatedAt: "2026-11-12T00:00:00.000000+00:00",
    });
  });

  it("strips a trailing slash from the base URL", async () => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "http://localhost:8001/";
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        id: 1,
        is_open: false,
        next_open_at: null,
        message: null,
        updated_at: "2026-11-12T00:00:00.000000+00:00",
      }),
    });

    await getStoreStatus();

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8001/store/status",
      expect.any(Object),
    );
  });

  it("throws when the response is not ok", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: async () => ({}),
    });

    await expect(getStoreStatus()).rejects.toThrow(
      "Store status request failed (500)",
    );
  });

  it("throws when the JSON shape is unexpected", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ id: "nope" }),
    });

    await expect(getStoreStatus()).rejects.toThrow(
      "Store status response had an unexpected shape",
    );
  });
});
