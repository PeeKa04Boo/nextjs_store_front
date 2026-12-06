/**
 * Domain type for public store open/closed status.
 * Mapped from GET /store/status JSON in the Data layer (api.ts).
 */
export type StoreStatus = {
    id: number;
    isOpen: boolean;
    nextOpenAt: string | null;
    message: string | null;
    updatedAt: string;
  };