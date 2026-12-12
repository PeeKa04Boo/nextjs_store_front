import { getApiBaseUrl } from "@/lib/config/env";
import type { StoreProduct } from "./types";

/** Raw JSON shape from peekastore_api (snake_case). */
type StoreProductApiJson = {
  id: number;
  display_name: string;
  variant: string | null;
  category: string | null;
  brand: string | null;
  tags: string[];
  net_weight: number | null;
  metric_unit: string | null;
  current_price: string;
  note: string | null;
  image_path: string | null;
  is_out_of_stock: boolean;
};

function mapStoreProduct(json: StoreProductApiJson): StoreProduct {
  return {
    id: json.id,
    displayName: json.display_name,
    variant: json.variant,
    category: json.category,
    brand: json.brand,
    tags: json.tags,
    netWeight: json.net_weight,
    metricUnit: json.metric_unit,
    currentPrice: json.current_price,
    note: json.note,
    imagePath: json.image_path,
    isOutOfStock: json.is_out_of_stock,
  };
}

function isStoreProductApiJson(value: unknown): value is StoreProductApiJson {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "number" &&
    typeof v.display_name === "string" &&
    (typeof v.variant === "string" || v.variant === null) &&
    (typeof v.category === "string" || v.category === null) &&
    (typeof v.brand === "string" || v.brand === null) &&
    Array.isArray(v.tags) &&
    v.tags.every((tag) => typeof tag === "string") &&
    (typeof v.net_weight === "number" || v.net_weight === null) &&
    (typeof v.metric_unit === "string" || v.metric_unit === null) &&
    typeof v.current_price === "string" &&
    (typeof v.note === "string" || v.note === null) &&
    (typeof v.image_path === "string" || v.image_path === null) &&
    typeof v.is_out_of_stock === "boolean"
  );
}

/**
 * Public: GET /store/products
 * No auth. Returns domain StoreProduct list. Empty catalog is [].
 */
export async function getStoreProducts(): Promise<StoreProduct[]> {
  const url = `${getApiBaseUrl()}/store/products`;

  const response = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Store products request failed (${response.status})`);
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data) || !data.every(isStoreProductApiJson)) {
    throw new Error("Store products response had an unexpected shape");
  }

  return data.map(mapStoreProduct);
}

/** Full image URL for a public menu item. Null when the product has no image. */
export function productImageUrl(imagePath: string | null): string | null {
    if (!imagePath) return null;
    const path = imagePath.replace(/^\/+/, "");
    return `${getApiBaseUrl()}/${path}`;
  }