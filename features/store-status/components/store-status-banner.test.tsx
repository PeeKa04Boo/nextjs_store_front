import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StoreStatusBanner } from "./store-status-banner";

vi.mock("../api", () => ({
  getStoreStatus: vi.fn(),
}));

import { getStoreStatus } from "../api";

const getStoreStatusMock = vi.mocked(getStoreStatus);

describe("StoreStatusBanner", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("renders OPEN when the store is open", async () => {
    getStoreStatusMock.mockResolvedValue({
      id: 1,
      isOpen: true,
      nextOpenAt: null,
      message: "Come in!",
      updatedAt: "2026-11-12T00:00:00.000000+00:00",
    });

    render(<StoreStatusBanner />);

    expect(await screen.findByText("OPEN")).toBeInTheDocument();
    expect(screen.getByText("Come in!")).toBeInTheDocument();
  });

  it("renders CLOSED when the store is closed", async () => {
    getStoreStatusMock.mockResolvedValue({
      id: 1,
      isOpen: false,
      nextOpenAt: null,
      message: "Store is currently closed.",
      updatedAt: "2026-11-12T00:00:00.000000+00:00",
    });

    render(<StoreStatusBanner />);

    expect(await screen.findByText("CLOSED")).toBeInTheDocument();
    expect(screen.getByText("Store is currently closed.")).toBeInTheDocument();
  });

  it("shows an error message when the first load fails", async () => {
    getStoreStatusMock.mockRejectedValue(new Error("network down"));

    render(<StoreStatusBanner />);

    expect(
      await screen.findByText("Couldn’t load store status"),
    ).toBeInTheDocument();
  });

  it("renders nothing while the first load is in flight", () => {
    getStoreStatusMock.mockImplementation(
      () => new Promise(() => undefined),
    );

    const { container } = render(<StoreStatusBanner />);

    expect(container).toBeEmptyDOMElement();
  });

  it("clears the poll interval on unmount", async () => {
    const clearIntervalSpy = vi.spyOn(window, "clearInterval");
    getStoreStatusMock.mockResolvedValue({
      id: 1,
      isOpen: true,
      nextOpenAt: null,
      message: null,
      updatedAt: "2026-11-12T00:00:00.000000+00:00",
    });

    const { unmount } = render(<StoreStatusBanner />);
    await waitFor(() => expect(getStoreStatusMock).toHaveBeenCalled());

    unmount();

    expect(clearIntervalSpy).toHaveBeenCalled();
    clearIntervalSpy.mockRestore();
  });
});
