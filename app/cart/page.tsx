import { CartLink } from "@/features/cart/components/cart-link";
import { CartPageView } from "@/features/cart/components/cart-page-view";
import { StoreStatusBanner } from "@/features/store-status/components/store-status-banner";

export default function CartPage() {
  return (
    <div className="flex min-h-full flex-col">
      <StoreStatusBanner />
      <header className="flex items-center justify-between px-4 py-3">
        <h1 className="text-xl font-semibold">Cart</h1>
        <CartLink />
      </header>
      <main className="flex flex-1 flex-col items-center p-4">
        <CartPageView />
      </main>
    </div>
  );
}