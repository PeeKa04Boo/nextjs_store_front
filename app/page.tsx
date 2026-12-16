import { CartLink } from "@/features/cart/components/cart-link";
import { ProductList } from "@/features/products/components/product-list";
import { StoreStatusBanner } from "@/features/store-status/components/store-status-banner";

export default function Home() {
  return (
    <div className="flex min-h-full flex-col">
      <StoreStatusBanner />
      <header className="flex items-center justify-between px-4 py-3">
        <h1 className="text-2xl font-semibold">PeeKaShop</h1>
        <CartLink />
      </header>
      <main className="flex flex-1 flex-col items-center p-8">
        <ProductList />
      </main>
    </div>
  );
}