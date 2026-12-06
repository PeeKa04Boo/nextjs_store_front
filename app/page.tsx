import { StoreStatusBanner } from "@/features/store-status/components/store-status-banner";

export default function Home() {
  return (
    <div className="flex min-h-full flex-col">
      <StoreStatusBanner />
      <main className="flex flex-1 flex-col items-center justify-center p-8">
        <h1 className="text-2xl font-semibold">PeeKaShop</h1>
        <p className="mt-2 text-zinc-600">Store status banner is live above.</p>
      </main>
    </div>
  );
}