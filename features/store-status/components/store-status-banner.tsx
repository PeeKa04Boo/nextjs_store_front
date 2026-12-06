"use client";

import { useEffect, useState } from "react";
import { getStoreStatus } from "../api";
import type { StoreStatus } from "../types";

const POLL_MS = 30_000;

export function StoreStatusBanner() {
  const [status, setStatus] = useState<StoreStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const next = await getStoreStatus();
        if (!cancelled) {
          setStatus(next);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load store status");
        }
      }
    }

    void load();
    const id = window.setInterval(() => {
      void load();
    }, POLL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  if (error && !status) {
    return (
      <div className="w-full bg-zinc-700 px-4 py-2 text-center text-sm text-white">
        Couldn’t load store status
      </div>
    );
  }

  if (!status) {
    return null; // first load — keep quiet like the Flutter banner
  }

  const open = status.isOpen;

  return (
    <div
      className={`w-full px-4 py-2 text-center text-white ${
        open ? "bg-green-600" : "bg-red-600"
      }`}
    >
      <p className="text-base font-bold tracking-wide">{open ? "OPEN" : "CLOSED"}</p>
      {status.message ? (
        <p className="mt-0.5 text-sm text-white/90">{status.message}</p>
      ) : null}
    </div>
  );
}