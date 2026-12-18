import { getApiBaseUrl } from "@/lib/config/env";
import type {
  AvailabilityLine,
  AvailabilityRequestItem,
  AvailabilityStatus,
} from "./types";

const AVAILABILITY_STATUSES: ReadonlySet<string> = new Set([
  "available",
  "insufficient_stock",
  "out_of_stock",
  "product_unavailable",
]);

/** Raw JSON shape from peekastore_api (snake_case). */
type AvailabilityLineApiJson = {
  product_id: number;
  requested_quantity: number;
  status: AvailabilityStatus;
};

type AvailabilityResponseApiJson = {
  items: AvailabilityLineApiJson[];
};

function mapAvailabilityLine(json: AvailabilityLineApiJson): AvailabilityLine {
  return {
    productId: json.product_id,
    requestedQuantity: json.requested_quantity,
    status: json.status,
  };
}

function isAvailabilityStatus(value: unknown): value is AvailabilityStatus {
  return typeof value === "string" && AVAILABILITY_STATUSES.has(value);
}

function isAvailabilityLineApiJson(
  value: unknown,
): value is AvailabilityLineApiJson {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.product_id === "number" &&
    typeof v.requested_quantity === "number" &&
    isAvailabilityStatus(v.status)
  );
}

function isAvailabilityResponseApiJson(
  value: unknown,
): value is AvailabilityResponseApiJson {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return Array.isArray(v.items) && v.items.every(isAvailabilityLineApiJson);
}

/**
 * Public: POST /store/availability
 * No auth. Read-only stock check. HTTP 200 can still include non-available lines.
 */
export async function checkAvailability(
  items: AvailabilityRequestItem[],
): Promise<AvailabilityLine[]> {
  const url = `${getApiBaseUrl()}/store/availability`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    cache: "no-store",
    body: JSON.stringify({
      items: items.map((item) => ({
        product_id: item.productId,
        quantity: item.quantity,
      })),
    }),
  });

  if (!response.ok) {
    throw new Error(`Store availability request failed (${response.status})`);
  }

  const data: unknown = await response.json();

  if (!isAvailabilityResponseApiJson(data)) {
    throw new Error("Store availability response had an unexpected shape");
  }

  return data.items.map(mapAvailabilityLine);
}