import { describe, expect, it } from "vitest";
import { allLinesAvailable, availabilityStatusMessage } from "./messages";
import type { AvailabilityLine } from "./types";

describe("availabilityStatusMessage", () => {
  it("returns null when the line is available", () => {
    expect(availabilityStatusMessage("available")).toBeNull();
  });

  it("returns customer copy for problem statuses", () => {
    expect(availabilityStatusMessage("insufficient_stock")).toBe(
      "Not enough stock",
    );
    expect(availabilityStatusMessage("out_of_stock")).toBe("Out of stock");
    expect(availabilityStatusMessage("product_unavailable")).toBe(
      "Unavailable",
    );
  });
});

describe("allLinesAvailable", () => {
  const available: AvailabilityLine = {
    productId: 1,
    requestedQuantity: 1,
    status: "available",
  };

  it("is false for an empty list", () => {
    expect(allLinesAvailable([])).toBe(false);
  });

  it("is true only when every line is available", () => {
    expect(allLinesAvailable([available])).toBe(true);
    expect(
      allLinesAvailable([
        available,
        { productId: 2, requestedQuantity: 3, status: "insufficient_stock" },
      ]),
    ).toBe(false);
  });
});
