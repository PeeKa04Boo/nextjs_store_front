import type { AvailabilityLine, AvailabilityStatus } from "./types";

/** Customer-facing copy for a problem status. Null when the line is available. */
export function availabilityStatusMessage(
  status: AvailabilityStatus,
): string | null {
  switch (status) {
    case "available":
      return null;
    case "insufficient_stock":
      return "Not enough stock";
    case "out_of_stock":
      return "Out of stock";
    case "product_unavailable":
      return "Unavailable";
  }
}

/** True only when every returned line is available. Empty list is not OK. */
export function allLinesAvailable(lines: AvailabilityLine[]): boolean {
  return (
    lines.length > 0 && lines.every((line) => line.status === "available")
  );
}