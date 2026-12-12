/**
 * Domain type for one public menu item.
 * Mapped from GET /store/products JSON in the Data layer (api.ts).
 */
export type StoreProduct = {
    id: number;
    displayName: string;
    variant: string | null;
    category: string | null;
    brand: string | null;
    tags: string[];
    netWeight: number | null;
    metricUnit: string | null;
    currentPrice: string;
    note: string | null;
    imagePath: string | null;
    isOutOfStock: boolean;
  };