import { getApiBaseUrl } from "@/lib/config/env";
import type { StoreStatus } from "./types";

/** Raw JSON shape from peekastore_api (snake_case). */
type StoreStatusApiJson = {
  id: number;
  is_open: boolean;
  next_open_at: string | null;
  message: string | null;
  updated_at: string;
};

function mapStoreStatus(json: StoreStatusApiJson): StoreStatus {
  return {
    id: json.id,
    isOpen: json.is_open,
    nextOpenAt: json.next_open_at,
    message: json.message,
    updatedAt: json.updated_at,
  };
}

function isStoreStatusApiJson(value: unknown): value is StoreStatusApiJson {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "number" &&
    typeof v.is_open === "boolean" &&
    (typeof v.next_open_at === "string" || v.next_open_at === null) &&
    (typeof v.message === "string" || v.message === null) &&
    typeof v.updated_at === "string"
  );
}

/**
 * Public: GET /store/status
 * No auth. Returns domain StoreStatus.
 */
export async function getStoreStatus(): Promise<StoreStatus> {
  const url = `${getApiBaseUrl()}/store/status`;

  const response = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    // Status changes often — avoid a stale cached response while polling later
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Store status request failed (${response.status})`);
  }

  const data: unknown = await response.json();

  if (!isStoreStatusApiJson(data)) {
    throw new Error("Store status response had an unexpected shape");
  }

  return mapStoreStatus(data);
}